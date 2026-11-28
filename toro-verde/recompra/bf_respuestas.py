# Lee las respuestas de quienes recibieron el masivo BF y avisa si el bot dio precio de catálogo.
# Uso: python3 -I bf_respuestas.py [minutos]   (por defecto mira quién escribió en los últimos 30 min)
import json, os, re, sys, time, urllib.request
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; MIN = int(sys.argv[1]) if len(sys.argv) > 1 else 30
def get(p):
    for t in range(5):
        try: return json.loads(urllib.request.urlopen(urllib.request.Request(API + p, headers={'X-ACCESS-TOKEN': 'x'}), timeout=40).read())
        except Exception: time.sleep(4)
    return {}
env = dict(l.strip().split('|', 1) for l in open('bf_enviados.txt') if '|' in l)
FULL = re.compile(r'\$\s?(269\.000|169\.000|995\.000|99\.000)'); BF = re.compile(r'\$\s?(239\.900|149\.900|899\.900|89\.100)')
resp = mal = bien = pedidos = 0
for c, f in env.items():
    i = get(f'/contacts/{c}'); i = i.get('data', i); li = i.get('last_interaction')
    if not (str(li).isdigit() and time.time() - int(li) / 1000 < MIN * 60): time.sleep(0.12); continue
    resp += 1
    d = get(f'/contacts/{c}/messages?limit=12'); d = d.get('data', d); t = d if isinstance(d, str) else json.dumps(d, ensure_ascii=False)
    partes = re.split(r'\n(?=(?:Yo|Usuario) \()', t)
    # solo lo que el bot dijo después del último mensaje de plantilla
    k = max([n for n, p in enumerate(partes) if 'Complex Message' in p] or [0]); nuestros = ' '.join(p for p in partes[k + 1:] if p.startswith('Yo'))
    if 'Resumen de tu pedido' in nuestros: pedidos += 1
    if FULL.search(nuestros): mal += 1; print('PRECIO_FULL', c[-4:], '|', FULL.search(nuestros).group(0), '|', re.sub(r'\s+', ' ', nuestros)[:160])
    elif BF.search(nuestros): bien += 1
print('BF_RESPUESTAS enviados', len(env), 'respondieron', resp, 'precio BF', bien, 'precio full', mal, 'con resumen de pedido', pedidos)
