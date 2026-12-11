# INNOVACIÓN 11-12 (Ronald: «necesito dos innovaciones… algo poderoso»): RESCATE DE CHATS QUE NO CERRARON.
# Clientes que recibieron el resumen del pedido en Lucid (embudo 705299, etapa «Pendiente por confirmar») y nunca dijeron «sí».
# El robot lee el chat completo, entiende por qué se frenó (duda, dato a medias, se le olvidó) y le escribe UNA vez como humano.
# Reglas: 6am–8pm; nunca a quien ya tiene pedido en Dropi; nunca a un chat que atiende una persona (live_chat);
# sin descuentos ni precios nuevos (solo el total que ya vio); sin hablar de stock; palabras prohibidas fuera; dosis si habla de uso.
# Ventana de 24 h abierta → texto pensado por la IA. Cerrada (24–96 h) → plantilla aprobada «aclarar_dato_pedido_tv».
# PRUEBA=1 → solo muestra lo que enviaría.
import json, os, re, sys, time, datetime, urllib.request, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import cerebro_comun as cer
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
K = (open('lucidbot.key').read() if os.path.exists('lucidbot.key') else open('/tmp/robot/lucidbot.key').read()).strip()
API = 'https://panel.lucidbot.co/api'
PRUEBA = os.environ.get('PRUEBA') == '1'
FLUJO_ACLARAR, CAMPO_DATO2 = '1795794788926', '608743'
REG = '/tmp/dropi/rescate.json'; reg = json.load(open(REG)) if os.path.exists(REG) else {}
ahora = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=5)
if not 6 <= ahora.hour < 20 and not PRUEBA: print('RESCATE fuera de horario'); raise SystemExit
PROHIBIDO = re.compile(r'org[aá]nic|ecol[oó]gic|\bnatural|sin veneno|no t[oó]xic|\bICA\b|descuent|%|promo|stock|inventario|agotad', re.I)

def get(p): return json.loads(urllib.request.urlopen(urllib.request.Request(API + p, headers={'X-ACCESS-TOKEN': K}), timeout=40).read())
def post(p, body=None):
    return urllib.request.urlopen(urllib.request.Request(API + p, data=json.dumps(body or {}).encode(), headers={'X-ACCESS-TOKEN': K, 'Content-Type': 'application/json'}, method='POST'), timeout=40).read().decode()

def fecha(s):
    try: return datetime.datetime.strptime(s.replace('am', 'AM').replace('pm', 'PM'), '%Y-%m-%d %I:%M%p')
    except Exception: return None

# 1. Quién ya compró: teléfonos con pedido en Dropi (hoy + últimos días + detalle)
compro = set()
for f in ['/tmp/dropi/hoy.json', '/tmp/dropi/hoy10.json', '/tmp/dropi/detalle.json']:
    try:
        for d in json.load(open(f)):
            t = re.sub(r'\D', '', str(d.get('phone') or d.get('telefono') or ''))[-10:]
            if t: compro.add(t)
    except Exception: pass

# 2. Chats con resumen enviado y sin «sí»
opps, off = [], 0
while off < 3000:
    x = get(f'/pipelines/705299/opportunities?limit=100&offset={off}').get('data') or []
    opps += x; off += 100
    if len(x) < 100: break
pend = [o for o in opps if o['stage']['name'] == 'Pendiente por confirmar' and o['status'] == 'open']

SIS = cer.system_prompt('confirmador') + """
Eres asesor(a) de Toro Verde por WhatsApp. Este cliente recibió el resumen de su pedido de herbicida pero NO lo confirmó.
Lee el chat y decide:
- NO si el cliente dijo que no quiere, que ya no, que compra después en una fecha, que ya compró por otro lado, o si su último mensaje está sin responder por una persona del equipo y es un reclamo.
- ESCRIBIR si se frenó por olvido, por una duda, o porque mandó datos sueltos (cédula, teléfono, dirección) sin decir «sí».
Si ESCRIBIR: escribe UN solo mensaje corto (máximo 4 líneas), cálido y humano, tuteando como el chat, que:
  1) si dejó una duda de envío, pago o pedido, la responda primero en una línea. Si la duda es técnica (si sirve o quema un
     cultivo, una planta o un árbol, mezclas, tiempos), NO la respondas tú: decide NO con por_que «duda técnica» para que la vea el equipo;
  2) le recuerde su pedido en pocas palabras (producto y ciudad, el total solo si ya aparece en el chat);
  3) le pregunte si se lo despachamos hoy, para que responda «Sí».
Prohibido: descuentos, promociones, precios distintos a los del chat, hablar de stock o de que se acaba, presionar, inventar datos,
y las palabras orgánico, ecológico, natural, sin veneno, no tóxico, ICA.
No hables de cómo se usa salvo que el cliente lo haya preguntado; si lo preguntó: «mínimo 130 ml por bomba de 20 litros» y «agite el envase».
Responde SOLO JSON {"decision":"ESCRIBIR|NO","por_que":"una línea","mensaje":"..."}"""

hechos = []
for o in pend:
    c = o['contact_id']; tel = c[-10:]
    r = reg.get(c, {})
    if tel in compro: continue
    if r.get('texto') and r.get('plantilla'): continue
    try:
        info = get(f'/contacts/{c}'); info = info.get('data', info)
        if info.get('live_chat'): continue
        chat = get(f'/contacts/{c}/messages?limit=40'); chat = chat.get('data', chat)
        chat = chat if isinstance(chat, str) else json.dumps(chat, ensure_ascii=False)
    except Exception: continue
    us = [fecha(m) for m in re.findall(r'Usuario \((\d{4}-\d\d-\d\d \d{1,2}:\d\d[ap]m)\)', chat)]
    yo = [fecha(m) for m in re.findall(r'Yo \((\d{4}-\d\d-\d\d \d{1,2}:\d\d[ap]m)\)', chat)]
    ult_us = max([u for u in us if u] or [None]) if any(us) else None
    ult_yo = max([u for u in yo if u] or [None]) if any(yo) else None
    if not ult_us: continue
    h_us = (ahora.replace(tzinfo=None) - ult_us).total_seconds() / 3600
    h_yo = (ahora.replace(tzinfo=None) - ult_yo).total_seconds() / 3600 if ult_yo else 99
    if ult_yo and ult_us > ult_yo: continue  # el cliente habló de último: le toca responder al bot de Lucid, no al rescate
    if h_yo < 3: continue  # le escribimos hace poco: no insistir
    if h_us < 23 and not r.get('texto'):
        j = cer._json(cer.fable(SIS, 'CHAT:\n' + chat[-6000:])) or cer._json(cer._gpt(SIS, 'CHAT:\n' + chat[-6000:], json_mode=True)) or {}
        msg = cer.filtrar(j.get('mensaje') or '')
        if j.get('decision') != 'ESCRIBIR' or not msg or PROHIBIDO.search(msg):
            reg.setdefault(c, {})['descartado'] = j.get('por_que') or 'mensaje no seguro'; reg[c]['texto'] = 'no'
            hechos.append((c, 'NO', j.get('por_que'), msg)); continue
        if not PRUEBA:
            res = post(f'/contacts/{c}/send_content', {'messages': [{'message': {'text': msg}}]})
            if not ('true' in res or 'success' in res): continue
            reg.setdefault(c, {}).update({'texto': time.time(), 'msg': msg, 'opp': o['id']})
        hechos.append((c, 'TEXTO', j.get('por_que'), msg))
    elif 23 <= h_us < 96 and not r.get('plantilla'):
        m = re.search(r'\d+ x Herbicida[^—\n]*— Presentación (\w+)', chat); ciu = re.search(r'\*Ciudad:\*\D*?([A-ZÁÉÍÓÚÑa-záéíóúñ .]+)\n', chat)
        tot = re.findall(r'\*Total pedido:\*\D*\$([\d.]+)', chat)
        dato = (f"si te despachamos hoy tu herbicida Toro Verde ({m.group(1).lower() if m else 'tu pedido'})"
                + (f" a {ciu.group(1).strip()}" if ciu else '') + (f" por ${tot[-1]}" if tot else '') + ". Respóndenos SÍ y sale de una")
        if not PRUEBA:
            urllib.request.urlopen(urllib.request.Request(f'{API}/contacts/{c}/custom_fields/{CAMPO_DATO2}', data=urllib.parse.urlencode({'value': dato[:300]}).encode(), headers={'X-ACCESS-TOKEN': K, 'Content-Type': 'application/x-www-form-urlencoded'}, method='POST'), timeout=40).read()
            res = post(f'/contacts/{c}/send/{FLUJO_ACLARAR}')
            if not ('true' in res or 'success' in res): continue
            reg.setdefault(c, {}).update({'plantilla': time.time(), 'opp': o['id']})
        hechos.append((c, 'PLANTILLA', f'{h_us:.0f} h sin hablar', dato))

if not PRUEBA: json.dump(reg, open(REG, 'w'), ensure_ascii=False)
for h in hechos: print(*h, sep=' | ')
print('RESCATE pendientes', len(pend), 'enviados', sum(1 for h in hechos if h[1] != 'NO'), '(prueba)' if PRUEBA else '')
