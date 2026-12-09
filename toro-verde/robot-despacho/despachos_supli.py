# Ronald 8-12: «si miras que hay pedidos quietos en PENDIENTE mucho tiempo sin guía (pedidos de semana, lunes a viernes) o en PREPARADO
# PARA TRANSPORTADORA, debe mandar al grupo de despachos de Supli: "Hola, buenas, estamos haciendo seguimiento..." Esto cuenta después de
# que está en PENDIENTE: desde ahí la bodega es responsable de despachar a tiempo. Hacerlo a las 4:30 p. m.: enviar un reporte por el grupo
# RONALDO ESCOBAR - SUPLI, se presenta y manda el listado de guías y el estado, un mensaje formal, y menciona a Oscar (@CAROSUPPLI).
# Debe hablar como un humano, profesional y amigable, nada de hablar ni actuar como IA».
# Lunes a viernes. Cuenta horas HÁBILES (lun-vie) desde que el pedido se creó; quieto = más de 24 h hábiles en PENDIENTE o en PREPARADO.
# Uso: python3 -I despachos_supli.py [--enviar]
import json, os, re, sys, time, datetime
ENVIAR = '--enviar' in sys.argv
D = '/tmp/dropi'; W = '/tmp/wa'
_CF = f'{W}/supli.json' if os.path.exists(f'{W}/supli.json') else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datos', 'supli.json')
CONF = json.load(open(_CF)) if os.path.exists(_CF) else {}   # datos/supli.json: copia que sobrevive a reinicios del servidor
GRUPO = CONF.get('grupo', 'SUPP?LI'); OSCAR = re.sub(r'\D', '', CONF.get('oscar', ''))   # número de Oscar (57...) cuando se sepa
ahora = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None) - datetime.timedelta(hours=5)
if ahora.weekday() >= 5 and '--forzar' not in sys.argv: print('DESPACHOS_SUPLI fin de semana: no se envía'); sys.exit()
# Festivos de Colombia (la bodega no despacha): diciembre 2026 y primer semestre 2027.
FESTIVOS = {'2026-12-08', '2026-12-25', '2027-01-01', '2027-01-11', '2027-03-22', '2027-03-25', '2027-03-26', '2027-05-01', '2027-05-17', '2027-06-07', '2027-06-14', '2027-07-05'}
if ahora.strftime('%Y-%m-%d') in FESTIVOS and '--forzar' not in sys.argv: print('DESPACHOS_SUPLI festivo: no se envía'); sys.exit()
def horas_habiles(desde, hasta):
    h, t = 0.0, desde
    while t < hasta:
        paso = min(hasta, (t + datetime.timedelta(hours=1)).replace(minute=0, second=0, microsecond=0))
        if t.weekday() < 5 and t.strftime('%Y-%m-%d') not in FESTIVOS: h += (paso - t).total_seconds() / 3600
        t = paso
    return h
peds = {}
for f in ('hoy30.json', 'hoy10.json', 'hoy.json'):
    try:
        for o in json.load(open(f'{D}/{f}')): peds[str(o['id'])] = o
    except Exception: pass
quietos = []
for o in peds.values():
    st = o.get('status') or ''
    if st not in ('PENDIENTE', 'PREPARADO PARA TRANSPORTADORA'): continue
    try: c = datetime.datetime.fromisoformat((o.get('created') or '')[:19])
    except Exception: continue
    hh = horas_habiles(c, ahora)
    if hh > 24: quietos.append((hh, o))
quietos.sort(key=lambda x: -x[0])
if not quietos: print('DESPACHOS_SUPLI sin pedidos quietos'); sys.exit()
def fila(hh, o):
    dias = int(hh // 24) or 1
    est = 'Pendiente (sin guía)' if o['status'] == 'PENDIENTE' else 'Preparado para transportadora'
    return f"• Pedido {o['id']} · {(o.get('name') or '').split(' ')[0].title()} · {(o.get('city') or '').title()} · {est} · {dias} día{'s' if dias > 1 else ''} hábil{'es' if dias > 1 else ''}"
pend = sum(1 for _, o in quietos if o['status'] == 'PENDIENTE'); prep = len(quietos) - pend
saludo = 'Buenas tardes' if ahora.hour >= 12 else 'Buenos días'
texto = (f"¡{saludo}, equipo Supli! 👋 Les habla el Robot de Despachos de CDR 🤖📦, el que le hace seguimiento a cada pedido de Toro Verde. "
         f"Hoy en mi revisión veo {len(quietos)} pedidos que llevan más de un día hábil sin salir de bodega"
         f" ({pend} en Pendiente, sin guía, y {prep} en Preparado para transportadora):\n\n"
         + '\n'.join(fila(h, o) for h, o in quietos[:40])
         + (f"\n… y {len(quietos) - 40} más." if len(quietos) > 40 else '')
         + "\n\n¿Me ayudan a revisarlos y me cuentan cuándo quedan despachados? Si alguno tiene una novedad (stock, dirección o transportadora), "
         "me dicen por aquí y lo resolvemos de una. ¡Mil gracias por el apoyo, equipo! 💪")
if OSCAR: texto += f"\n\nOscar, quedo atento a tu confirmación 🙌 Y si me responden este mensaje, les contesto por aquí mismo."
print(texto)
grupos = json.load(open(f'{W}/grupos.json')) if os.path.exists(f'{W}/grupos.json') else []
if not any(re.search(GRUPO, g.get('nombre', ''), re.I) for g in grupos):
    print('DESPACHOS_SUPLI SIN_GRUPO: el WhatsApp del robot (310 846 7560) no está en el grupo', GRUPO); sys.exit()
if ENVIAR:
    os.makedirs(f'{W}/salida', exist_ok=True)
    json.dump({'grupo': GRUPO, 'texto': texto, 'mencionar': [OSCAR] if OSCAR else []}, open(f'{W}/salida/{int(time.time()*1000)}_supli.json', 'w'), ensure_ascii=False)
    print('DESPACHOS_SUPLI enviado', len(quietos))
