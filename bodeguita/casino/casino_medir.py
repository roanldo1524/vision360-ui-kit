# Ventas del casino La Bodeguita: pedidos del embudo 705299 creados DESPUÉS de que el cliente recibió el casino.
# Uso: python3 -I casino_medir.py      (lee enviados.json; no envía nada)
import json, os, re, sys, datetime, urllib.request

os.chdir(os.path.dirname(os.path.abspath(__file__)))
reg = json.load(open('enviados.json')) if os.path.exists('enviados.json') else {}
var = json.load(open('variantes.json')) if os.path.exists('variantes.json') else {}  # prueba A/B desde 1-dic


def get(path):
    req = urllib.request.Request('https://panel.lucidbot.co/api' + path, headers={'X-ACCESS-TOKEN': 'proxy-injected'})
    return json.loads(urllib.request.urlopen(req, timeout=40).read().decode())


if 'bodeguita' not in str(get('/accounts/me').get('name', '')).lower():
    sys.exit('PARADO: la clave no es de La Bodeguita')

ops, o = [], 0
while o < 50000:
    d = get(f'/pipelines/705299/opportunities?limit=100&offset={o}'); d = d.get('data', d)
    ops += d
    if len(d) < 100:
        break
    o += 100

BOG = datetime.timezone(datetime.timedelta(hours=-5))


def plata(t):
    m = re.search(r'Total pedido:\*?[^\d]*([\d\.\,]+)', t or '')
    return int(re.sub(r'\D', '', m.group(1))) if m else 0


ventas = []
vpd = {}
for x in ops:
    c = str(x.get('contact_id'))
    if c not in reg:
        continue
    env = datetime.datetime.fromisoformat(reg[c])
    cre = datetime.datetime.strptime(x['created_at'], '%Y-%m-%d %H:%M:%S').replace(tzinfo=datetime.timezone.utc)
    # Lucid da created_at en UTC (verificado con el pedido de prueba); si llegara en hora de Bogotá, igual sirve: solo cuenta lo posterior
    if cre >= env and (cre - env).days < 3:
        casino = 'BODEGUITA10' in (x.get('title') or '').upper() or 'CASINO' in (x.get('title') or '').upper()
        if not casino:  # el título del pedido no trae la nota: se mira el chat
            try:
                chat = get(f'/contacts/{c}/messages?limit=40'); chat = chat.get('data', chat)
                # solo lo que escribió el CLIENTE (nuestro mensaje también dice «QUIERO MI PREMIO»)
                del_cliente = ' '.join(bl for bl in re.split(r'\n\n(?=(?:Usuario|Yo) \()', str(chat)) if bl.startswith('Usuario'))
                casino = bool(re.search(r'(?i)quiero mi premio|BODEGUITA10|gan[eé] en el casino|ped[ií] mi deseo|fuente de la bodeguita', del_cliente))
            except Exception:
                pass
        # Etiquetas en Lucid: «CASINO COMPRO» (877488) a todo el que compró después de recibir el casino,
        # y además «CASINO BODEGUITA10» (507846) si compró CON el premio.
        for tag in ([877488, 507846] if casino else [877488]):
            try:
                urllib.request.urlopen(urllib.request.Request(f'https://panel.lucidbot.co/api/contacts/{c}/tags/{tag}', data=b'', method='POST',
                    headers={'X-ACCESS-TOKEN': 'proxy-injected', 'Content-Type': 'application/x-www-form-urlencoded'}), timeout=40)
            except Exception:
                pass
        ventas.append((env.astimezone(BOG).date().isoformat(), c, plata(x.get('title')), casino))
        vpd.setdefault(var.get(c, ''), [0, 0])[0] += 1; vpd[var.get(c, '')][1] += casino

por_dia = {}
for c, f in reg.items():
    d = datetime.datetime.fromisoformat(f).astimezone(BOG).date().isoformat()
    por_dia.setdefault(d, [0, 0, 0, 0])[0] += 1
for d, c, p, cas in ventas:
    por_dia.setdefault(d, [0, 0, 0, 0])
    por_dia[d][1] += 1; por_dia[d][2] += p; por_dia[d][3] += cas
print('DÍA DEL ENVÍO | RECIBIERON | PIDIERON | % | PLATA | CON CÓDIGO')
for d in sorted(por_dia):
    r, v, p, k = por_dia[d]
    print(f'{d} | {r} | {v} | {100 * v / r if r else 0:.1f}% | ${p:,.0f} | {k}'.replace(',', '.'))
tot = sum(v[2] for v in por_dia.values())
print(f'TOTAL: {len(reg)} recibieron, {len(ventas)} pidieron, ${tot:,.0f}'.replace(',', '.'))

if var:
    print('PRUEBA A/B (desde 1-dic) | RECIBIERON | PIDIERON | CON PREMIO')
    for k in ('casino', 'fuente'):
        n = sum(1 for c in var if var[c] == k)
        v, p = vpd.get(k, [0, 0])
        print(f'{k} | {n} | {v} ({100 * v / n if n else 0:.1f}%) | {p}')
