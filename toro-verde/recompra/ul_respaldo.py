# Ronald 20-12, 9:03 a. m.: «si no sale en 20 minutos lanza tú la campaña».
# Respaldo: desde las 9:10 a. m. y hasta las 5 p. m. revisa cada 3 min. Si ya existe el flujo «Ultimas Unidades» en Lucid y una muestra de
# leads NO ha recibido la plantilla hoy (la difusión del panel no salió), envía por API a los leads clasificados (A, B y C) con ul_enviar.py,
# que revisa cada contacto y se salta a quien ya recibió una plantilla hoy. Si la muestra ya la recibió, la difusión salió y no hace nada.
import json, os, re, subprocess, sys, time, datetime, urllib.request
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x'}
def get(p):
    try: return json.loads(urllib.request.urlopen(urllib.request.Request(API + p, headers=H), timeout=60).read() or b'{}')
    except Exception as e: return {'_err': str(e)[:80]}
bog = lambda: datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=5)
log = lambda *a: print(bog().strftime('%H:%M'), *a, flush=True)
while (bog().hour, bog().minute) < (7, 0): time.sleep(30)
L = json.load(open('ul_leads.json')); muestra = [r['c'] for r in (L['A'] + L['B'])[:400:20]]
while 7 <= bog().hour < 17:
    f = get('/accounts/flows'); f = f.get('data', f) if isinstance(f, dict) else f
    flujo = next((str(x.get('id')) for x in (f if isinstance(f, list) else []) if re.search(r'[uú]ltimas?\s+unidades', x.get('name', ''), re.I)), None)
    if not flujo: log('no existe el flujo «Ultimas Unidades»: no puedo enviar todavía'); time.sleep(180); continue
    hoy0 = datetime.datetime.combine(bog().date(), datetime.time()).replace(tzinfo=datetime.timezone.utc).timestamp() + 5 * 3600; recibieron = 0
    enviados_yo = {l.split('|')[0] for l in open('ul_enviados.txt')} if os.path.exists('ul_enviados.txt') else set()
    for c in muestra:
        if c in enviados_yo: continue
        x = get(f'/contacts/{c}'); x = x.get('data', x) if isinstance(x, dict) else {}
        if str(x.get('last_sent') or '').isdigit() and int(x['last_sent']) / 1000 >= hoy0: recibieron += 1
    log('flujo', flujo, '| de', len(muestra), 'leads de muestra,', recibieron, 'ya recibieron plantilla hoy')
    if recibieron >= 3: log('la difusión del panel ya salió: no envío por API'); break
    # prueba con uno; si la plantilla sale, sigo con todos
    antes = len(open('ul_enviados.txt').read().split()) if os.path.exists('ul_enviados.txt') else 0
    r = subprocess.run([sys.executable, '-I', 'ul_enviar.py', '--flujo', flujo, '--grupos', 'A,B', '--max', '1', '--enviar'], capture_output=True, text=True); log('prueba:', (r.stdout.strip() or r.stderr.strip())[-200:])
    lineas = open('ul_enviados.txt').read().split() if os.path.exists('ul_enviados.txt') else []
    if len(lineas) <= antes: time.sleep(300); continue
    c = lineas[-1].split('|')[0]; t0 = time.time(); time.sleep(40)
    x = get(f'/contacts/{c}'); x = x.get('data', x) if isinstance(x, dict) else {}
    entregado = str(x.get('last_delivered') or '').isdigit() and int(x['last_delivered']) / 1000 >= t0 - 120
    if not entregado: log('la prueba no quedó entregada (¿plantilla pendiente?); reintento en 10 min'); time.sleep(600); continue
    log('la plantilla SÍ sale: envío a los leads clasificados')
    for g in ('A,B', 'C'):
        r = subprocess.run([sys.executable, '-I', 'ul_enviar.py', '--flujo', flujo, '--grupos', g, '--max', '5000', '--enviar'], capture_output=True, text=True); log('envío', g, ':', (r.stdout.strip() or r.stderr.strip())[-400:])
    break
log('fin del respaldo')
