# Ronald 29-11: «personas que nos escribieron, les hablamos y nos dejaron en visto: a esos sí, sin plantilla».
# Texto gratis (ventana de 24 h abierta) a quien respondió HOY a la oferta, el último mensaje del chat es nuestro,
# lleva 90 min o más callado y no ha hecho pedido. Una sola vez por persona. Solo 7 a. m. - 6 p. m.
# Fuente de contactos: /tmp/claude-0/bf/por_ciudad.json (búsqueda por municipio) + bf_enviados.txt.
# Uso: python3 -I bf_visto.py [--enviar]
import json, os, re, sys, time, datetime, urllib.request, urllib.error
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x', 'Content-Type': 'application/json'}; ENVIAR = '--enviar' in sys.argv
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
TEXTO = ("{n}quedó pendiente su pedido de Toro Verde 🌱\n\n"
         "Se lo recuerdo porque el precio BLACK FRIDAY Toro Verde se acaba hoy a las 8 de la noche y mañana vuelve al precio normal:\n"
         "✅ 2 litros: $149.900\n✅ Galón de 4 litros: $239.900\n✅ Poma de 20 litros: $899.900\n\n"
         "🌽 Con semilla de maíz criollo de regalo. No paga nada hasta tenerlo en sus manos.\n\n"
         "Para dejárselo separado solo necesito dos cosas: cuál quiere y su municipio. ¿Se lo aparto?")
NO = {'OPT_OUT', 'NO CASINO', 'Cliente no interesado', 'EVENTO_ADVERSO', 'RESCATE', 'Novedad', 'VENTA BLACK FRIDAY', 'PEDIDO_EN_CURSO', 'Pedido por subir'}
MAL = re.compile(r'\bno\b.{0,15}(interesa|gracias|quiero|mand|escrib|molest)|no m[aá]s|\bstop\b|\bsalir\b|estaf|ladr|robo|robar|fraude|enga[ñn]|mentir|denunci|demand|'
                 r'no sirv|no funcion|no (me )?(mat[oó]|sec[oó]|hizo|sirvi[oó]|funcion[oó])|no hace nada|\bmalo\b|\bmala\b|mal[ií]simo|p[eé]sim|basura|porquer|'
                 r'garant|reclamo|devol|devu[eé]lv|reembols|plata de vuelta|no (me )?lleg|nunca (me )?lleg|quem[oó]|da[ñn][oó]', re.I)
GAR = set(json.load(open('bf_garantias.json'))) if os.path.exists('bf_garantias.json') else set()
hechos = set(open('bf_visto.txt').read().split()) if os.path.exists('bf_visto.txt') else set()
previos = set(open('bf_empujon_texto.txt').read().split()) if os.path.exists('bf_empujon_texto.txt') else set()
pend = {'57' + l.strip()[-10:] for f in ('dropi_pendientes.txt', 'dropi_no_clasifican.txt') if os.path.exists(f) for l in open(f) if l.strip()}
cand = set()
if os.path.exists('/tmp/claude-0/bf/por_ciudad.json'):
    cand |= {o['c'] for o in json.load(open('/tmp/claude-0/bf/por_ciudad.json')) if '575954' in o['tags'] and '751912' not in o['tags'] and not o['hum']}
cand |= {l.split('|')[0] for l in open('bf_enviados.txt')}
ahora = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None) - datetime.timedelta(hours=5)
if ENVIAR and not 7 <= ahora.hour < 18: sys.exit('Fuera de horario')
hoy0 = datetime.datetime(2026, 11, 29, 5, 0, tzinfo=datetime.timezone.utc).timestamp()
ok = salto = 0
for c in sorted(cand - hechos - previos - pend - GAR):
    i = call(f'/contacts/{c}'); i = i.get('data', i) if isinstance(i, dict) else {}
    li = int(i['last_interaction']) / 1000 if str(i.get('last_interaction') or '').isdigit() else 0
    if not i.get('id') or i.get('live_chat') or i.get('blocked') or li < hoy0 or time.time() - li < 90 * 60: continue   # no escribió hoy, o está chateando
    tags = {t.get('name') for t in (call(f'/contacts/{c}/tags') or []) if isinstance(t, dict)}
    if tags & NO: salto += 1; continue
    d = call(f'/contacts/{c}/messages?limit=30'); d = d.get('data', d) if isinstance(d, dict) else d
    t = d if isinstance(d, str) else json.dumps(d, ensure_ascii=False)
    p = [x for x in re.split(r'\n(?=(?:Yo|Usuario) \()', t) if '2026-11-29' in x[:40]]
    if not p or not p[-1].startswith('Yo'): salto += 1; continue                       # el último mensaje es del cliente: no está «en visto»
    if 'Resumen de tu pedido' in ' '.join(p) or 'Gracias por confirmar' in ' '.join(p): salto += 1; continue   # ya está pidiendo o pidió
    todo = re.split(r'\n(?=(?:Yo|Usuario) \()', t)
    if any(MAL.search(x) for x in todo if x.startswith('Usuario')) or re.search(r'garant[ií]a|posventa|asesor de servicio', ' '.join(x for x in todo if x.startswith('Yo')), re.I): salto += 1; continue
    if not any(x.startswith('Usuario') for x in p): continue
    if ENVIAR:
        n = re.sub(r'[^A-Za-zÁÉÍÓÚáéíóúÑñ ]', '', i.get('first_name') or '').strip().split(' ')[0].capitalize()
        txt = TEXTO.format(n=(n + ', ') if n else ''); txt = txt[0].upper() + txt[1:]
        r = call(f'/contacts/{c}/send_content', {'messages': [{'message': {'text': txt}}]})
        if isinstance(r, dict) and r.get('_err'): salto += 1; continue
        open('bf_visto.txt', 'a').write(c + '\n')
    ok += 1; time.sleep(0.1)
print('BF_VISTO', 'REAL' if ENVIAR else 'PRUEBA', 'candidatos', len(cand), 'enviados' if ENVIAR else 'aptos', ok, 'saltados', salto)
