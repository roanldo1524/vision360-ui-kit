# Black Friday 28-30 nov (Ronald): a todo el que reciba el mensaje masivo y luego haga un pedido, se le pone la
# etiqueta «VENTA BLACK FRIDAY» (751912) en Lucid (la «OFERTA BLACK FRIDAY» 575954 se pone al enviar), para que el equipo y el robot de despacho sepan que va con precio BF.
# Cómo sabe quién compró: cada pedido cae en el embudo 705299; si el contacto está en bf_enviados.txt y el pedido se
# creó DESPUÉS de su envío, se etiqueta. Corre cada 15 min mientras dure la campaña (hasta lun 1-12 12 m.: los pedidos
# del domingo en la noche también cuentan).
# Uso: python3 -I bf_etiquetar.py           (prueba: solo muestra a quién etiquetaría)
#      python3 -I bf_etiquetar.py --poner   (pone la etiqueta)
import json, os, sys, urllib.request, datetime
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; K = 'x'   # el proxy pone la clave real
TAG = '751912'                                    # VENTA BLACK FRIDAY (quien recibió el masivo y pidió)
PONER = '--poner' in sys.argv
FIN = '2026-12-01T17:00:00'                       # UTC = lun 1-12 12 m. Bogotá
ENV = 'bf_enviados.txt'                           # una línea por envío: contacto|fecha UTC ISO
HECHOS = 'bf_etiquetados.txt'

def get(p): return json.loads(urllib.request.urlopen(urllib.request.Request(API + p, headers={'X-ACCESS-TOKEN': K}), timeout=60).read())
def post(p): return urllib.request.urlopen(urllib.request.Request(API + p, data=b'{}', headers={'X-ACCESS-TOKEN': K, 'Content-Type': 'application/json'}, method='POST'), timeout=30).read().decode()

if datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None).isoformat() > FIN: print('BF_ETIQUETAR campaña terminada'); sys.exit()
enviado = {}
if os.path.exists(ENV):
    for l in open(ENV):
        if '|' in l: c, f = l.strip().split('|', 1); enviado[c] = min(enviado.get(c, f), f)
hechos = set(open(HECHOS).read().split()) if os.path.exists(HECHOS) else set()
nuevos = []; o = 0
while o < 40000:
    d = get(f'/pipelines/705299/opportunities?limit=100&offset={o}'); d = d.get('data', d) if isinstance(d, dict) else d
    if not isinstance(d, list): break
    for r in d:
        c = str(r.get('contact_id')); f = (r.get('created_at') or '').replace(' ', 'T')
        if c in enviado and c not in hechos and f >= enviado[c][:19]: nuevos.append((c, f, r.get('value')))
    if len(d) < 100: break
    o += 100
puestos = 0
for c, f, v in sorted(set(nuevos)):
    if PONER:
        try: post(f'/contacts/{c}/tags/{TAG}'); open(HECHOS, 'a').write(c + '\n'); hechos.add(c); puestos += 1
        except Exception as e: print('ERROR', c, str(e)[:80]); continue
    print('BF_PEDIDO', c, f, v)
print('BF_ETIQUETAR', 'REAL' if PONER else 'PRUEBA', 'enviados', len(enviado), 'pedidos nuevos', len(set(nuevos)), 'etiquetados', puestos)
