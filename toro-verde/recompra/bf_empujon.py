# Último empujón del Black Friday (Ronald 29-11: «vamos a reventarla»), solo para los 1.583 de bf_enviados.txt (envío del 28-11).
#   --modo plantilla : a quien NO respondió nada (nos dejó en visto) se le reenvía el flujo con la plantilla aprobada (cuesta ~$55).
#   --modo texto     : a quien SÍ respondió (ventana de 24 h abierta) y no ha pedido, un texto de cierre (gratis).
# Nunca a quien ya pidió, dijo NO, tiene novedad/garantía, está con asesora o tiene pedido pendiente. Una sola vez por persona y modo.
# Uso: python3 -I bf_empujon.py --modo plantilla|texto [--parte i/n] [--enviar]
import json, os, re, sys, time, datetime, urllib.request, urllib.error
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x', 'Content-Type': 'application/json'}
arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
MODO = arg('--modo'); ENVIAR = '--enviar' in sys.argv; PARTE, DE = [int(x) for x in arg('--parte', '0/1').split('/')]
FLUJO = '1795900646222'
TEXTO = ("{n}una cosa antes de que se cierre ⏰\n\n"
         "Hoy a las 8 de la noche se acaba el precio BLACK FRIDAY Toro Verde. Mañana el galón vuelve a $269.000.\n\n"
         "Hoy todavía lo tiene así:\n"
         "✅ 2 litros: $149.900\n"
         "✅ Galón de 4 litros: $239.900 (se ahorra $29.100)\n"
         "✅ Poma de 20 litros: $899.900 (se ahorra $95.100)\n\n"
         "🌽 Lleva la semilla de maíz criollo de regalo y no paga nada hasta tenerlo en sus manos.\n\n"
         "Imagine el lote limpio antes de que termine el año, sin pagar jornales de guadaña. "
         "Hoy ya separaron el suyo más de 100 agricultores.\n\n"
         "¿Se lo dejo separado? Solo dígame: galón, 2 litros o poma, y su municipio.")
NO = {'OPT_OUT', 'NO CASINO', 'Cliente no interesado', 'EVENTO_ADVERSO', 'RESCATE', 'ALTO_RIESGO_DEVOLUCION', 'Novedad',
      'PEDIDO_EN_CURSO', 'Reparto', 'Oficina', 'Pedido por subir', 'VENTA BLACK FRIDAY', 'Devuelto', 'Pedido Devuelto'}
NO_RE = re.compile(r'\bno\b.{0,15}(interesa|gracias|quiero|mand|escrib|molest)|no m[aá]s|\bstop\b|\bsalir\b|estaf|ladr|denunci|no sirve|no funcion', re.I)
def call(p, body=None):
    for t in range(6):
        try:
            r = urllib.request.Request(API + p, headers=H, data=json.dumps(body).encode() if body is not None else None, method='POST' if body is not None else 'GET')
            return json.loads(urllib.request.urlopen(r, timeout=60).read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(5 * (t + 1)); continue
            return {'_err': e.code}
        except Exception: time.sleep(3)
    return {'_err': 'red'}
ahora = lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
if MODO not in ('plantilla', 'texto'): sys.exit('Falta --modo plantilla|texto')
if ENVIAR and not 7 <= (ahora() - datetime.timedelta(hours=5)).hour < 18: sys.exit('Fuera de horario (7 a. m. a 6 p. m.).')
env = dict(l.strip().split('|', 1) for l in open('bf_enviados.txt') if '|' in l)
REG = f'bf_empujon_{MODO}.txt'; hechos = set(open(REG).read().split()) if os.path.exists(REG) else set()
compraron = set(open('bf_etiquetados.txt').read().split()) if os.path.exists('bf_etiquetados.txt') else set()
pend = {'57' + l.strip()[-10:] for f in ('dropi_pendientes.txt', 'dropi_no_clasifican.txt') if os.path.exists(f) for l in open(f) if l.strip()}
gar = set(json.load(open('bf_garantias.json'))) if os.path.exists('bf_garantias.json') else set()
con_pedido = set(); o = 0
while True:
    d = call(f'/pipelines/705299/opportunities?limit=100&offset={o}'); d = d.get('data', d) if isinstance(d, dict) else d
    if not isinstance(d, list): break
    con_pedido |= {str(r.get('contact_id')) for r in d if (r.get('created_at') or '') >= '2026-10-26'}
    if len(d) < 100: break
    o += 100
ok = salto = 0
for c, f in env.items():
    if int(c) % DE != PARTE or c in hechos or c in compraron or c in pend or c in gar or c in con_pedido: continue
    i = call(f'/contacts/{c}'); i = i.get('data', i)
    if i.get('_err') or not i.get('id') or i.get('live_chat') or i.get('blocked') or str(i.get('subscribed')) == '0': salto += 1; continue
    tags = {t.get('name') for t in (call(f'/contacts/{c}/tags') or []) if isinstance(t, dict)}
    if tags & NO: salto += 1; continue
    envio = datetime.datetime.fromisoformat(f[:19]).replace(tzinfo=datetime.timezone.utc).timestamp()
    li = int(i['last_interaction']) / 1000 if str(i.get('last_interaction') or '').isdigit() else 0
    respondio = li > envio
    if MODO == 'plantilla' and respondio: continue          # ese recibe el texto, no otra plantilla
    if MODO == 'texto':
        if not respondio or time.time() - li > 23 * 3600 or time.time() - li < 2 * 3600: continue   # ventana abierta y no está chateando ahora
        d = call(f'/contacts/{c}/messages?limit=10'); d = d.get('data', d) if isinstance(d, dict) else d
        t = d if isinstance(d, str) else json.dumps(d, ensure_ascii=False)
        ult = [p for p in re.split(r'\n(?=(?:Yo|Usuario) \()', t) if p.startswith('Usuario')][-3:]
        if any(NO_RE.search(p) or re.fullmatch(r'Usuario \([^)]*\):\s*no\.?\s*', p.strip(), re.I) for p in ult) or 'Resumen de tu pedido' in t: salto += 1; continue
    if ENVIAR:
        if MODO == 'plantilla': r = call(f'/contacts/{c}/send/{FLUJO}', {})
        else:
            n = re.sub(r'[^A-Za-zÁÉÍÓÚáéíóúÑñ ]', '', i.get('first_name') or '').strip().split(' ')[0].capitalize()
            r = call(f'/contacts/{c}/send_content', {'messages': [{'message': {'text': TEXTO.format(n=(n + ', ') if n else '').replace('una cosa', 'una cosa' if n else 'Una cosa', 1)}}]})
        if isinstance(r, dict) and r.get('_err'): salto += 1; continue
        open(REG, 'a').write(c + '\n'); hechos.add(c)
    ok += 1; time.sleep(0.05)
print('BF_EMPUJON', MODO, 'REAL' if ENVIAR else 'PRUEBA', 'enviados' if ENVIAR else 'aptos', ok, 'saltados', salto)
