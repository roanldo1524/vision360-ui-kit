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
GRUPO = CONF.get('grupo', 'SUPPLI'); OSCAR = re.sub(r'\D', '', CONF.get('oscar', ''))   # número de Oscar (57...) cuando se sepa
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
    # Ronald 9-12: «revisar bien Dropi con filtros; si hay errores de despacho, informarlo por el grupo». GUIA_GENERADA = guía hecha pero la bodega no la entregó a la transportadora.
    if st not in ('PENDIENTE', 'PREPARADO PARA TRANSPORTADORA', 'GUIA_GENERADA'): continue
    try: c = datetime.datetime.fromisoformat((o.get('created') or '')[:19])
    except Exception: continue
    hh = horas_habiles(c, ahora)
    if hh > 24: quietos.append((hh, o))
quietos.sort(key=lambda x: -x[0])
if not quietos: print('DESPACHOS_SUPLI sin pedidos quietos'); sys.exit()
# Ronald 8-12: «debe enviar el reporte del estado y cada uno de los números de pedido o números de guía; es más fácil y cómodo en listado».
# Guía y estado al momento del reporte, leídos de Dropi (guias.js). Si un pedido ya salió, no se lista.
import subprocess
guia = {}
try:
    out = subprocess.run(['node', 'guias.js', *[str(o['id']) for _, o in quietos[:60]]], cwd=D, capture_output=True, text=True, timeout=300).stdout
    for l in out.splitlines():
        try: x = json.loads(l); guia[x['id']] = x
        except Exception: pass
except Exception: pass
grupos_est = {'PENDIENTE': [], 'PREPARADO PARA TRANSPORTADORA': [], 'GUIA_GENERADA': []}
for hh, o in quietos:
    g = guia.get(str(o['id']), {}); st = g.get('status') or o['status']
    if st not in grupos_est: continue        # ya cambió de estado (salió de bodega): no se reporta
    grupos_est[st].append((hh, o, g.get('guia', ''), g.get('dc', '')))
quietos = [(h, o) for v in grupos_est.values() for h, o, _, _ in v]
if not quietos: print('DESPACHOS_SUPLI todo despachado'); sys.exit()
def lista(items, con_guia):
    return '\n'.join(f"{n}. {o['id']}" + (f" · guía {gu}" if con_guia and gu else '') + (f" ({dc.title()})" if con_guia and dc else '') + f" · {int(hh // 24) or 1} d" + (" ⚠️" if hh >= 72 else '')
                      for n, (hh, o, gu, dc) in enumerate(items[:40], 1))
saludo = 'Buenas tardes' if ahora.hour >= 12 else 'Buenos días'
# Ronald 9-12: «preséntate UNA sola vez, no en todo mensaje, y habla con ellos como humano». La presentación sale solo la primera vez.
PRES = f'{W}/supli_presentado'
presentado = os.path.exists(PRES) or os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datos', 'supli_presentado'))
import random
if presentado:
    intro = random.choice([f"{saludo}, equipo 👋 Les paso cómo vamos con los despachos de hoy, quedan {len(quietos)} pedidos quietos en bodega:",
                           f"{saludo}, ¿cómo van? Les comparto los {len(quietos)} pedidos que siguen en bodega:",
                           f"{saludo}, equipo. Estos son los {len(quietos)} pedidos que todavía no han salido:"])
else:
    intro = (f"¡{saludo}, equipo Supli! 👋 Les habla el Robot de Despachos de CDR 🤖📦, el que le hace seguimiento a cada pedido de Toro Verde. "
             f"Hoy tengo {len(quietos)} pedidos con más de un día hábil en bodega:")
partes = [intro]
if grupos_est['PENDIENTE']:
    partes.append(f"\n*PENDIENTES, sin guía ({len(grupos_est['PENDIENTE'])}):*\n" + lista(grupos_est['PENDIENTE'], False))
if grupos_est['PREPARADO PARA TRANSPORTADORA']:
    partes.append(f"\n*PREPARADOS PARA TRANSPORTADORA ({len(grupos_est['PREPARADO PARA TRANSPORTADORA'])}):*\n" + lista(grupos_est['PREPARADO PARA TRANSPORTADORA'], True))
if grupos_est['GUIA_GENERADA']:
    partes.append(f"\n*GUÍA GENERADA, sin entregar a la transportadora ({len(grupos_est['GUIA_GENERADA'])}):*\n" + lista(grupos_est['GUIA_GENERADA'], True))
viejo = max(quietos, key=lambda x: x[0])
if viejo[0] >= 72: partes.append(f"\nOjo con el {viejo[1]['id']}: ya lleva {int(viejo[0] // 24)} días hábiles quieto, ese es el más urgente 🙏")
partes.append("\n(d = días hábiles en bodega · ⚠️ = 3 días o más)\n" + random.choice(["¿Me ayudan a revisarlos y me cuentan cuándo salen? Si alguno tiene novedad, me dicen y lo resolvemos. ¡Gracias! 💪",
              "Si alguno tiene novedad (stock, dirección o transportadora) me avisan por aquí. Mil gracias 🙌",
              "Me cuentan cuándo quedan despachados, porfa. ¡Gracias, equipo!"]))
texto = '\n'.join(partes)
if OSCAR: texto += "\n\nOscar, quedo atento 🙌" + ("" if presentado else " Y si me responden este mensaje, les contesto por aquí mismo.")
print(texto)
grupos = json.load(open(f'{W}/grupos.json')) if os.path.exists(f'{W}/grupos.json') else []
if not any(re.search(GRUPO, g.get('nombre', ''), re.I) for g in grupos):
    print('DESPACHOS_SUPLI SIN_GRUPO: el WhatsApp del robot (310 846 7560) no está en el grupo', GRUPO); sys.exit()
if ENVIAR:
    os.makedirs(f'{W}/salida', exist_ok=True)
    json.dump({'grupo': GRUPO, 'texto': texto, 'mencionar': [OSCAR] if OSCAR else []}, open(f'{W}/salida/{int(time.time()*1000)}_supli.json', 'w'), ensure_ascii=False)
    open(PRES, 'w').write(time.strftime('%F'))
    print('DESPACHOS_SUPLI enviado', len(quietos))
