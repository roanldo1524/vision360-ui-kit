# Ronald 20-12: «cuando clasifiques y la plantilla pase de pendiente a aprobada, sin preguntar nada, sale».
# Vigila hasta las 6 p. m.: cuando (1) el cruce con Dropi está completo (dropi_cruce_ok), (2) existe en Lucid un flujo cuyo nombre
# contiene «ultimas unidades» y (3) una prueba a UN lead confirma que la plantilla sí sale (aparece el mensaje en su chat),
# lanza el envío a los grupos A, B y C con ul_enviar.py. Si la prueba no sale (plantilla aún pendiente), espera 10 min y prueba con otro lead (máx. 6).
import json, os, re, subprocess, sys, time, datetime, urllib.request
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x', 'Content-Type': 'application/json'}
def call(p, post=False):
    try: return json.loads(urllib.request.urlopen(urllib.request.Request(API + p, headers=H, data=b'{}' if post else None, method='POST' if post else 'GET'), timeout=60).read() or b'{}')
    except Exception as e: return {'_err': str(e)[:80]}
hora = lambda: (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=5))
log = lambda *a: (print(hora().strftime('%H:%M'), *a, flush=True))
pruebas = 0
while 7 <= hora().hour < 18:
    f = call('/accounts/flows'); f = f.get('data', f) if isinstance(f, dict) else f
    flujo = next((str(x.get('id')) for x in (f if isinstance(f, list) else []) if re.search(r'[uú]ltimas?\s+unidades', x.get('name', ''), re.I)), None)
    if not os.path.exists('dropi_cruce_ok'): log('esperando el cruce con Dropi'); time.sleep(180); continue
    if not flujo: log('aún no existe el flujo «Ultimas Unidades» en Lucid'); time.sleep(180); continue
    if pruebas >= 6: log('6 pruebas sin salir: me detengo; revisar la plantilla en Meta'); break
    # prueba con un solo lead (el siguiente apto del grupo A/B)
    antes = len(open('ul_enviados.txt').read().split()) if os.path.exists('ul_enviados.txt') else 0
    r = subprocess.run([sys.executable, '-I', 'ul_enviar.py', '--flujo', flujo, '--grupos', 'A,B', '--max', '1', '--enviar'], capture_output=True, text=True); log('prueba:', r.stdout.strip()[-200:] or r.stderr.strip()[-200:])
    lineas = open('ul_enviados.txt').read().split() if os.path.exists('ul_enviados.txt') else []
    if len(lineas) <= antes: log('la prueba no envió'); time.sleep(300); continue
    pruebas += 1; c = lineas[-1].split('|')[0]; time.sleep(45)
    d = call(f'/contacts/{c}/messages?limit=4'); d = d.get('data', d) if isinstance(d, dict) else d
    t = d if isinstance(d, str) else json.dumps(d, ensure_ascii=False)
    hoy = hora().strftime('%Y-%m-%d').replace('-0', '-')
    ultimo = [x for x in re.split(r'\n(?=(?:Yo|Usuario) \()', t) if x.startswith('Yo')][-1:] or ['']
    if ('Complex Message' in ultimo[0] or 'LTIMAS UNIDADES' in ultimo[0].upper()) and (hoy in ultimo[0] or hora().strftime('%Y-%m-%d') in ultimo[0]):
        log('la plantilla SÍ salió; lanzo el envío completo')
        for g in ('A,B', 'C'):
            r = subprocess.run([sys.executable, '-I', 'ul_enviar.py', '--flujo', flujo, '--grupos', g, '--max', '5000', '--enviar'], capture_output=True, text=True); log('envío', g, ':', r.stdout.strip()[-400:] or r.stderr.strip()[-200:])
        break
    log('la plantilla todavía no sale (pendiente en Meta); reintento en 10 min'); time.sleep(600)
log('fin de la vigilancia')
