# Corte de la campaña Black Friday (29-11): cuenta los pedidos de hoy en el embudo 705299, separa los de la campaña
# (contacto con etiqueta OFERTA BLACK FRIDAY o que está en bf_enviados.txt), les pone VENTA BLACK FRIDAY (751912)
# y, entre 7 a. m. y 6 p. m., le escribe UNA vez al cliente cuyo pedido quedó con precio de catálogo.
# Uso: python3 -I bf_corte.py [--corregir]
import json, os, sys, time, datetime, collections, urllib.request, urllib.error
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x', 'Content-Type': 'application/json'}
def call(p, body=None):
    for t in range(6):
        try:
            r = urllib.request.Request(API + p, headers=H, data=json.dumps(body).encode() if body is not None else None, method='POST' if body is not None else 'GET')
            return json.loads(urllib.request.urlopen(r, timeout=60).read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(5 * (t + 1)); continue
            return {}
        except Exception: time.sleep(3)
    return {}
leer = lambda f: set(open(f).read().split()) if os.path.exists(f) else set()
env = {l.split('|')[0] for l in open('bf_enviados.txt')} if os.path.exists('bf_enviados.txt') else set()
corregidos, vendidos = leer('bf_corregidos.txt'), leer('bf_etiquetados.txt')
ahora = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None) - datetime.timedelta(hours=5)
INICIO = '2026-11-29 05:00'   # UTC = medianoche de Bogotá
v = []; o = 0
while True:
    d = call(f'/pipelines/705299/opportunities?limit=100&offset={o}'); d = d.get('data', d) if isinstance(d, dict) else d
    if not isinstance(d, list): break
    v += [r for r in d if (r.get('created_at') or '') >= INICIO]
    if len(d) < 100: break
    o += 100
FIX = {269000: ('galón', '$239.900'), 169000: ('2 litros', '$149.900'), 995000: ('poma', '$899.900')}
v = list({str(r.get('id')): r for r in v}.values())   # la paginación repite filas cuando entran pedidos nuevos
camp = []; mal = []; nuevos_fix = 0
for r in v:
    c = str(r['contact_id']); val = int(float(r.get('value') or 0))
    tg = {t.get('name') for t in (call(f'/contacts/{c}/tags') or []) if isinstance(t, dict)}
    if 'OFERTA BLACK FRIDAY' not in tg and c not in env: continue
    camp.append(val)
    if c not in vendidos: call(f'/contacts/{c}/tags/751912', {}); open('bf_etiquetados.txt', 'a').write(c + '\n'); vendidos.add(c)
    if val in FIX:
        mal.append((c[-4:], val))
        if '--corregir' in sys.argv and c not in corregidos and 7 <= ahora.hour < 18:
            pres, pre = FIX[val]
            txt = (f"Buenas noticias 🙌 Su pedido de {pres} queda con el precio BLACK FRIDAY Toro Verde: {pre}. "
                   f"Se lo corregimos antes de despachar, así que al recibir paga {pre}. Lleva la semilla de maíz criollo de regalo 🌽")
            call(f'/contacts/{c}/send_content', {'messages': [{'message': {'text': txt}}]})
            open('bf_corregidos.txt', 'a').write(c + '\n'); corregidos.add(c); nuevos_fix += 1; time.sleep(0.4)
print('CORTE', ahora.strftime('%d-%m %H:%M'), '| embudo hoy:', len(v), 'pedidos $', int(sum(float(r.get('value') or 0) for r in v)),
      '| campaña BF hoy:', len(camp), 'pedidos $', sum(camp))
print('valores campaña:', dict(collections.Counter(camp)))
print('precio de catálogo en campaña:', mal, '| corregidos ahora:', nuevos_fix)
