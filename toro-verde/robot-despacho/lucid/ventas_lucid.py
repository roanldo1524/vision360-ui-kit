#!/usr/bin/env python3
"""Ventas del día SOLO con Lucid (Santiago 28-12).

Problema: desde el 25-12 Dropi bloquea el login del robot y el reporte de las 9 p. m.
no sale: nadie sabe cuántas ventas entraron. Lucid sí responde.
Este script lee el embudo 705299 de Lucid y dice, por día de Colombia:
cuántos pedidos entraron, cuánta plata y en qué etapa están.
También deja la lista del día para Karen (nombre, celular, valor, etapa),
para que confirme a mano en Dropi sin buscar uno por uno.

Uso:  python3 -I ventas_lucid.py [DIAS]       (por defecto 3 días)
Lee la llave de /tmp/robot/lucidbot.key (el proxy pone la real). No escribe nada en Lucid.
Salida: resumen en pantalla y /tmp/dropi/ventas_lucid.md
"""
import json, sys, datetime as dt, urllib.request, collections, os

DIAS = int(sys.argv[1]) if len(sys.argv) > 1 else 3
KEY = open('/tmp/robot/lucidbot.key').read().strip()
URL = 'https://panel.lucidbot.co/api/pipelines/705299/opportunities?limit=100&offset=%d'


def pagina(off):
    r = urllib.request.Request(URL % off, headers={'X-ACCESS-TOKEN': KEY})
    return json.load(urllib.request.urlopen(r, timeout=60)).get('data', [])


ops = {}
for off in range(0, 20000, 100):
    d = pagina(off)
    for x in d:
        ops[x['id']] = x
    if len(d) < 100:
        break

hoy = (dt.datetime.utcnow() - dt.timedelta(hours=5)).date()
desde = hoy - dt.timedelta(days=DIAS - 1)
por_dia = collections.defaultdict(list)
for x in ops.values():
    t = dt.datetime.strptime(x['created_at'], '%Y-%m-%d %H:%M:%S') - dt.timedelta(hours=5)
    if t.date() >= desde:
        por_dia[t.date()].append((t, x))

lineas = ['# Ventas que entraron por Lucid (embudo 705299)', '',
          'Sacado solo de Lucid, sin Dropi. «Pedidos Subidos» = ya está en Dropi; '
          '«Error al subir» o «Corregido - Por Subir» = todavía no está en Dropi.', '']
for d in sorted(por_dia, reverse=True):
    filas = sorted(por_dia[d], key=lambda p: p[0])
    total = sum(float(x.get('value') or 0) for _, x in filas)
    etapas = collections.Counter(x['stage']['name'] for _, x in filas)
    res = f"{d.strftime('%d-%m')}: {len(filas)} pedidos, ${total:,.0f}".replace(',', '.')
    res += ' | ' + ', '.join(f'{k} {v}' for k, v in etapas.most_common())
    print(res)
    lineas += [f'## {res}', '', '| Hora | Cliente | Celular | Valor | Etapa |', '|---|---|---|---|---|']
    for t, x in filas:
        v = f"${float(x.get('value') or 0):,.0f}".replace(',', '.')
        lineas.append(f"| {t.strftime('%H:%M')} | {x.get('title','')} | {x['contact_id']} | {v} | {x['stage']['name']} |")
    lineas.append('')
if not por_dia:
    print('SIN_PEDIDOS', desde, hoy)
os.makedirs('/tmp/dropi', exist_ok=True)
open('/tmp/dropi/ventas_lucid.md', 'w').write('\n'.join(lineas))
