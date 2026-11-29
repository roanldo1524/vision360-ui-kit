# Black Friday masivo por WhatsApp (Ronald 28-11: «organiza el ecosistema y hagámoslo»).
# Envía la plantilla aprobada por Meta (vía flujo de Lucid) por grupos, en este orden:
#   1) CLIENTES (último pedido hasta el 25-oct)  → flujo de black_friday_clientes
#   2) LEADS A (alta) → 3) LEADS B (media) → 4) LEADS C (baja)  → flujo de black_friday_toroverde
# Justo antes de cada envío vuelve a revisar al contacto: si dijo NO, tiene novedad/garantía, está con una asesora,
# tiene pedido en camino o escribió hace menos de 6 h (está comprando o lo atiende el casino), se lo salta.
# Cada envío queda en bf_enviados.txt (contacto|fecha) para que bf_etiquetar.py ponga «OFERTA BLACK FRIDAY» a quien compre.
# Uso:  python3 -I bf_enviar.py --flujo-clientes N --flujo-leads M [--grupos CLIENTES,A,B] [--max 300] [--enviar]
# Sin --enviar es prueba: dice a cuántos les mandaría y no envía nada.
import json, os, re, sys, time, datetime, urllib.request, urllib.error
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; K = 'x'   # el proxy pone la clave real
arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
ENVIAR = '--enviar' in sys.argv
FC, FL = arg('--flujo-clientes'), arg('--flujo-leads')
if arg('--flujo'): FC = FL = arg('--flujo')   # Ronald 28-11: una sola plantilla para todos (black_friday_toroverde)
GRUPOS = arg('--grupos', 'CLIENTES,A,B').split(',')
MAX = int(arg('--max', '300'))
PARTE, DE = [int(x) for x in arg('--parte', '0/1').split('/')]   # varios envíos al tiempo sin repetir contacto
CIERRE = datetime.datetime(2026, 11, 30, 23, 0)   # UTC = dom 30-11 6 p. m. Bogotá (2 h antes del fin de la promo)
LISTAS = json.load(open('bf_grupos.json'))      # {grupo: [contactos]} sale de clasificar.py
NO = {'OPT_OUT', 'NO CASINO', 'Cliente no interesado', 'EVENTO_ADVERSO', 'RESCATE', 'ALTO_RIESGO_DEVOLUCION', 'Novedad',
      'PEDIDO_EN_CURSO', 'Reparto', 'Oficina', 'Pedido por subir', 'OFERTA BLACK FRIDAY', 'Devuelto', 'Pedido Devuelto',
      'Proceso de subida landing', 'Fallo al subir pedido LucidSales', 'Fallo mensaje de confirmacion landing',
      'FALLO CONFIRMACION LANDIGN', 'Confirmacion landing', 'Guia generada', 'Pendiente UpSell'}
# Ronald 28-11: «excluyendo pedidos en tránsito o pendientes… hay clientes que recompraron hoy y no se han subido a Sales o Dropi».
# (1) Teléfonos con pedido en Dropi sin entregar ni cancelar (lista del robot de despacho).
DROPI_PEND = {'57' + l.strip()[-10:] for l in open('dropi_pendientes.txt') if l.strip()} if os.path.exists('dropi_pendientes.txt') else set()
# (2) Cualquier pedido en el embudo 705299 de Lucid creado después del 25-oct.
# (3) Señal de pedido en el chat aunque no se haya subido a ningún lado.
PEDIDO_CHAT = re.compile(r'resumen de tu pedido|resumen del pedido|total pedido|total a pagar|confirmar pedido|pedido confirmado|'
                         r'tu pedido (ha sido|fue|qued)|n[uú]mero de gu[ií]a|\bgu[ií]a\b|ya (ped[ií]|compr[eé]|hice el pedido)|'
                         r'mi pedido|cu[aá]ndo (me )?llega|ya lo ped|lo estoy esperando', re.I)
ya = {l.split('|')[0] for l in open('bf_enviados.txt')} if os.path.exists('bf_enviados.txt') else set()
# Ronald 28-11: nunca a quien tenga garantía ni a quien haya escrito con rabia o reclamo («ladrones», «estafa»…).
import re
RABIA = re.compile(r'ladr[oó]n|ladrones|estaf|robo|robaron|fraude|enga[ñn]|mentiros|denunci|demand|abogado|superintendencia|\bsic\b|'
                   r'nunca (me )?lleg|no (me )?lleg[oó]|no sirve|no funcion|no hizo nada|quem[oó]|mat[oó] (el|mi|los)|reclamo|'
                   r'garant[ií]a|devolu|devu[eé]lv|reembolso|plata de vuelta|p[eé]sim|basura|no vuelvo a comprar|no compro m[aá]s|'
                   r'no (me )?(interesa|mand|escrib|molest)|no m[aá]s mensajes|\bstop\b|\bsalir\b|spam|bloque', re.I)
GARANTIA = set(json.load(open('bf_garantias.json'))) if os.path.exists('bf_garantias.json') else set()
def chat_con_rabia(c):
    # Devuelve el motivo para saltar (rabia o pedido pendiente en el chat), o '' si se puede enviar. Si no se puede leer, se salta.
    d = call(f'/contacts/{c}/messages?limit=30'); d = d.get('data', d) if isinstance(d, dict) else d
    if isinstance(d, dict) and d.get('_err'): return 'chat no se pudo leer'
    t = d if isinstance(d, str) else json.dumps(d, ensure_ascii=False)
    partes = re.split(r'\n(?=(?:Yo|Usuario) \()', t)
    if any(RABIA.search(l) for l in partes if l.startswith('Usuario')): return 'reclamo o NO en el chat'
    # Solo cuentan los mensajes de los últimos 35 días: el «Resumen de tu pedido» de la compra vieja del cliente no es un pedido pendiente.
    limite = (ahora() - datetime.timedelta(days=35)).strftime('%Y-%m-%d')
    recientes = [l for l in partes if (m := re.match(r'(?:Yo|Usuario) \((\d{4}-\d{2}-\d{2})', l)) and m.group(1) >= limite]
    if any(PEDIDO_CHAT.search(l) for l in recientes): return 'pedido pendiente en el chat'
    return ''
def call(p, post=False):
    for t in range(6):
        try:
            r = urllib.request.Request(API + p, headers={'X-ACCESS-TOKEN': K, 'Content-Type': 'application/json'},
                                       data=b'{}' if post else None, method='POST' if post else 'GET')
            return json.loads(urllib.request.urlopen(r, timeout=60).read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(5 * (t + 1)); continue
            return {'_err': e.code}
        except Exception: time.sleep(3)
    return {'_err': 'red'}

pedidos_recientes = set(); o = 0
while o < 40000:
    d = call(f'/pipelines/705299/opportunities?limit=100&offset={o}'); d = d.get('data', d) if isinstance(d, dict) else d
    if not isinstance(d, list): break
    pedidos_recientes |= {str(r.get('contact_id')) for r in d if (r.get('created_at') or '') >= '2026-10-26'}
    if len(d) < 100: break
    o += 100

ahora = lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
if ENVIAR and not (FC and FL): sys.exit('Falta el número de flujo (--flujo N).')
if ahora() > CIERRE: sys.exit('Promo cerrada: no se envía.')
hora_bog = (ahora() - datetime.timedelta(hours=5)).hour
if ENVIAR and not 7 <= hora_bog < 18: sys.exit('Fuera de horario (7 a. m. a 6 p. m.; Ronald 28-11: después de las 6 es tarde para el campesino).')
mapa = {'CLIENTES': [k for k in LISTAS if k.startswith('CLIENTES')], 'A': [k for k in LISTAS if k.startswith('LEADS A')],
        'B': [k for k in LISTAS if k.startswith('LEADS B')], 'C': [k for k in LISTAS if k.startswith('LEADS C')],
        'S1': [k for k in LISTAS if k.startswith('S1')], 'S2': [k for k in LISTAS if k.startswith('S2')]}   # segundo envío del 29-11
enviados = saltos = errores = 0
for g in GRUPOS:
    flujo = FC if g == 'CLIENTES' else FL
    for clave in mapa.get(g, []):
        for c in LISTAS[clave]:
            if enviados >= MAX: break
            if c in ya or int(c) % DE != PARTE: continue
            i = call(f'/contacts/{c}'); i = i.get('data', i)
            tags = {t.get('name') for t in (call(f'/contacts/{c}/tags') or []) if isinstance(t, dict)}
            li = float(i.get('last_interaction') or 0) / 1000 if str(i.get('last_interaction') or '').isdigit() else 0
            if i.get('_err') or i.get('live_chat') or i.get('blocked') or str(i.get('subscribed')) == '0' \
               or tags & NO or (li and time.time() - li < 6 * 3600):
                saltos += 1; continue
            # Cliente que escribió en las últimas 48 h: puede estar pidiendo ahora mismo; no se toca.
            if g == 'CLIENTES' and li and time.time() - li < 48 * 3600:
                saltos += 1; continue
            motivo = ('garantía' if c in GARANTIA else 'pedido pendiente en Dropi' if c in DROPI_PEND
                      else 'pedido en Lucid después del 25-oct' if c in pedidos_recientes else chat_con_rabia(c))
            if motivo:
                saltos += 1; open('bf_saltados.txt', 'a').write(f'{c}|{motivo}\n'); continue
            if ENVIAR:
                r = call(f'/contacts/{c}/send/{flujo}', post=True)
                if isinstance(r, dict) and r.get('_err'): errores += 1; continue
                open('bf_enviados.txt', 'a').write(f"{c}|{ahora().isoformat(timespec='seconds')}\n"); ya.add(c)
                call(f'/contacts/{c}/tags/575954', post=True)   # Ronald 28-11: etiqueta OFERTA BLACK FRIDAY al enviar
            enviados += 1
            if ENVIAR and (ahora() - datetime.timedelta(hours=5)).hour >= 18: break
            time.sleep(0.05)
print('BF_ENVIAR', 'REAL' if ENVIAR else 'PRUEBA', 'grupos', GRUPOS, 'enviados' if ENVIAR else 'aptos', enviados,
      'saltados', saltos, 'errores', errores)
