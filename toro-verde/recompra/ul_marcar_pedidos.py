# Ronald 20-12: «nada de clientes que tienen pedidos en tránsito tampoco».
# Pone la etiqueta «NO ENVIAR PEDIDO RECIENTE» a todo contacto con pedido en el embudo 705299 desde el 15-11-2026 (cualquier etapa)
# y a todo teléfono con pedido en Dropi (dropi_ordenes_recientes.txt, dropi_pendientes.txt), para que las difusiones del panel los excluyan.
import json, os, re, time, urllib.request, urllib.parse, urllib.error
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x'}
def req(p, form=None, post=False):
    h = dict(H); data = None
    if form is not None: h['Content-Type'] = 'application/x-www-form-urlencoded'; data = urllib.parse.urlencode(form).encode()
    elif post: h['Content-Type'] = 'application/json'; data = b'{}'
    for t in range(6):
        try: return json.loads(urllib.request.urlopen(urllib.request.Request(API + p, headers=h, data=data, method='POST' if data is not None else 'GET'), timeout=60).read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(6); continue
            return {'_err': e.code}
        except Exception: time.sleep(3)
    return {'_err': 'red'}
t = req('/accounts/tags'); t = t.get('data', t) if isinstance(t, dict) else t
ex = {x['name']: str(x['id']) for x in t}
tid = ex.get('NO ENVIAR PEDIDO RECIENTE') or str(req('/accounts/tags', form={'name': 'NO ENVIAR PEDIDO RECIENTE'}).get('id'))
ids = set(); o = 0
while True:
    d = req(f'/pipelines/705299/opportunities?limit=100&offset={o}'); d = d.get('data', d) if isinstance(d, dict) else d
    if not isinstance(d, list) or not d: break
    ids |= {str(r.get('contact_id')) for r in d if (r.get('created_at') or '') >= '2026-11-15'}
    if len(d) < 100: break
    o += 100
n_embudo = len(ids)
for f in ('dropi_ordenes_recientes.txt', 'dropi_pendientes.txt'):
    if os.path.exists(f): ids |= {'57' + re.sub(r'\D', '', l.split('|')[0])[-10:] for l in open(f) if l.strip()}
hechos = set(open('ul_marcados.txt').read().split()) if os.path.exists('ul_marcados.txt') else set()
import concurrent.futures as cf, threading
cand = sorted(ids - hechos); lock = threading.Lock(); ok = 0
def marca(c):
    global ok
    r = req(f'/contacts/{c}/tags/{tid}', post=True)
    if not (isinstance(r, dict) and r.get('_err')):
        with lock: ok += 1; open('ul_marcados.txt', 'a').write(c + '\n')
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(marca, cand))
print('etiqueta NO ENVIAR PEDIDO RECIENTE', tid, '| del embudo desde 15-11:', n_embudo, '| total con Dropi:', len(ids), '| marcados ahora:', ok)
