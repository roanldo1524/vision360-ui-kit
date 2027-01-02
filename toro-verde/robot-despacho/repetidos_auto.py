# Ronald 3-12: «pedido repetido sí lo puedes cancelar, a menos de que el cliente haya dicho, por ejemplo, "pido 1 litro y luego no, mejor
# envíeme un galón": debes interpretarlo y dejar el pedido que sí es; el resto sí puedes eliminarlo y colocar la etiqueta pedido repetido».
# Solo pedidos del MISMO celular, en curso (no entregados ni devueltos) y de los últimos 5 días. Nunca toca un pedido con guía.
#   · mismo valor  → es el mismo pedido subido dos veces: queda el más viejo, se cancela el otro.
#   · valor distinto → se mira el ÚLTIMO resumen que aceptó en Lucid (campo 880500): queda el que coincide con ese valor y se cancela el otro.
#     Si ninguno coincide, no se toca (revisión humana).
# Cancela con cancelar_repetidos.js (etiqueta 44411 «CAN/PEDIDO REPETIDO»). Uso: python3 -I repetidos_auto.py [--enviar]
import sys as _s
# APAGADO 21-12 por Ronald: cancelaba la orden NUEVA que Dropi crea al editar un pedido («Esta orden reemplaza a la orden X»). No cancelar nada hasta tener la regla nueva.
print('REPETIDOS_AUTO APAGADO'); _s.exit(0)
import json, os, re, sys, subprocess, datetime, urllib.request
ENVIAR = '--enviar' in sys.argv
K = (open('/tmp/robot/lucidbot.key').read().strip() if os.path.exists('/tmp/robot/lucidbot.key') else 'x') or 'x'
FIN = re.compile(r'CANCELADO|ENTREGADO|DEVOLUCION|DEVUELTO|ANULAD|RECHAZ|INDEMNIZ|REEMPLAZADA')
SIN_GUIA = ('PENDIENTE CONFIRMACION', 'PENDIENTE')
REG = '/tmp/dropi/repetidos_auto.json'; reg = json.load(open(REG)) if os.path.exists(REG) else {}
hace5 = (datetime.datetime.utcnow() - datetime.timedelta(hours=5) - datetime.timedelta(days=5)).strftime('%Y-%m-%dT%H:%M')

def valor_resumen(c):
    try:
        r = json.loads(urllib.request.urlopen(urllib.request.Request(f'https://panel.lucidbot.co/api/contacts/{c}/custom_fields/880500', headers={'X-ACCESS-TOKEN': K}), timeout=30).read())
        v = (r.get('data', r) or {}).get('value') or ''
        m = re.search(r'Valor total:\s*([\d.]+)', v)
        return float(m.group(1)) if m else None
    except Exception: return None

cancelar, dudas = [], []
for d in json.load(open('/tmp/dropi/detalle.json')):
    if d.get('status') != 'PENDIENTE CONFIRMACION' or str(d['id']) in reg: continue
    abiertos = [o for o in d.get('otros') or [] if not FIN.search(o.get('status') or '') and (o.get('created') or '') >= hace5]
    if not abiertos: continue
    for o in abiertos:
        if float(o.get('total') or 0) == float(d.get('total') or 0):
            # mismo pedido dos veces: queda el más viejo (id menor); se cancela el nuevo si no tiene guía
            viejo, nuevo = (o, d) if int(o['id']) < int(d['id']) else (d, o)
            if nuevo.get('status') in SIN_GUIA: cancelar.append({'cancelar': int(nuevo['id']), 'queda': int(viejo['id']), 'tel': d.get('phone'), 'total': d.get('total'), 'motivo': 'mismo pedido subido dos veces'})
            else: dudas.append((d['id'], o['id'], 'mismo valor pero el nuevo ya tiene guía'))
        else:
            vr = valor_resumen(d.get('chat') or '57' + str(d.get('phone') or ''))
            if vr == float(d.get('total') or 0) and o.get('status') in SIN_GUIA:
                cancelar.append({'cancelar': int(o['id']), 'queda': int(d['id']), 'tel': d.get('phone'), 'total': o.get('total'), 'motivo': f'el cliente cambió el pedido: el último resumen aceptado es ${vr:,.0f}'.replace(',', '.')})
            elif vr == float(o.get('total') or 0):
                cancelar.append({'cancelar': int(d['id']), 'queda': int(o['id']), 'tel': d.get('phone'), 'total': d.get('total'), 'motivo': f'el último resumen aceptado es ${vr:,.0f} (el del otro pedido)'.replace(',', '.')})
            else: dudas.append((d['id'], o['id'], f'valores distintos y el resumen dice {vr}'))
# un pedido se cancela una sola vez aunque salga en dos parejas
vistos, final = set(), []
for c in cancelar:
    if c['cancelar'] in vistos or c['queda'] in {x['cancelar'] for x in final}: continue
    vistos.add(c['cancelar']); final.append(c)
for c in final: print('REPETIDO', c['cancelar'], '→ queda', c['queda'], c['tel'], c['motivo'])
for x in dudas: print('DUDA_REPETIDO', *x)
if ENVIAR and final:
    json.dump(final, open('/tmp/dropi/dup_cancelar.json', 'w'))
    out = subprocess.run(['node', 'cancelar_repetidos.js'], cwd='/tmp/dropi', env={**os.environ, 'TAMBIEN_PENDIENTE': '1'}, capture_output=True, text=True, timeout=600).stdout
    print(out.strip().splitlines()[-1] if out.strip() else 'sin salida')
    for c in final: reg[str(c['cancelar'])] = c
    json.dump(reg, open(REG, 'w'))
print('REPETIDOS_AUTO', 'cancelar', len(final), '| dudas', len(dudas), '|', 'ENVIADO' if ENVIAR else 'PRUEBA')
