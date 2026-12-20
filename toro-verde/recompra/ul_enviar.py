# «Últimas unidades 2026»: envío por API a los leads clasificados (ul_leads.json), como el sábado de Black Friday.
# Ronald 20-12: «ojo, que realmente no tengan pedido… gente que tiene pedidos en curso y luego cancela… hacer las cosas bien hechas».
# Justo antes de CADA envío vuelve a revisar al contacto y se lo salta si: tiene cualquier etiqueta o campo de compra o de pedido,
# aparece en el embudo de pedidos o en Dropi, dijo NO, tiene reclamo/garantía, está con asesora, recibió el casino,
# escribió hace menos de 24 h, o en su chat (últimos 60 días) habla de un pedido, de que ya compró o ya recibió, o se queja.
# Uso: python3 -I ul_enviar.py --flujo N [--grupos A,B,C] [--max 300] [--parte i/n] [--enviar]     (sin --enviar es prueba y no manda nada)
import json, os, re, sys, time, datetime, urllib.request, urllib.error
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x', 'Content-Type': 'application/json'}
arg = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
ENVIAR = '--enviar' in sys.argv; FLUJO = arg('--flujo'); GRUPOS = arg('--grupos', 'A,B').split(','); MAX = int(arg('--max', '300'))
PARTE, DE = [int(x) for x in arg('--parte', '0/1').split('/')]
CLIENTES = '--clientes' in sys.argv   # Ronald 20-12: también a clientes que ya recibieron hace 30 días o más (nunca con pedido en tránsito)
T_OFERTA = '518478'   # OFERTA ULTIMAS UNIDADES 2026
def call(p, post=False):
    for t in range(6):
        try:
            r = urllib.request.Request(API + p, headers=H, data=b'{}' if post else None, method='POST' if post else 'GET')
            return json.loads(urllib.request.urlopen(r, timeout=60).read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(5 * (t + 1)); continue
            return {'_err': e.code}
        except Exception: time.sleep(3)
    return {'_err': 'red'}
NO = {'GARANTIA ABIERTA', 'NO ENVIAR PEDIDO RECIENTE', 'OPT_OUT', 'NO CASINO', 'Cliente no interesado', 'EVENTO_ADVERSO', 'RESCATE', 'ALTO_RIESGO_DEVOLUCION', 'Novedad', 'SUBDOSIS', 'NO ENVIAR BF LEADS',
      'CASINO ENVIADO', 'OFERTA ULTIMAS UNIDADES 2026', 'VENTAS NAVIDAD', 'PENDIENTE ENVIAR ENERO',
      # cualquier señal de compra o de pedido, pasado o en curso
      'Entrega realizada', 'Compra Realizada Lucid Sales', 'Pedido subido LucidSales', 'CLIENTE_TORO', 'Shopify', 'VENTA BLACK FRIDAY', 'Devolucion realizada',
      'Guia generada', 'Reparto', 'Oficina', 'PEDIDO_EN_CURSO', 'Pedido por subir', 'Subido a Google Sheet', 'CLIENTE CONFIRMO', 'Agregado a Pedidos',
      'Confirmacion landing', 'Proceso de subida landing', 'Subida landing', 'Fallo mensaje de confirmacion landing', 'FALLO CONFIRMACION LANDIGN',
      'Fallo al subir pedido LucidSales', 'Pedido Devuelto', 'Devuelto', 'Pendiente UpSell', 'Pedido modificado LucidSales'}
CAMPOS_PEDIDO = ('Id_lucidsales', 'dropi_order_id', 'Id_pedido', 'Estado_pedido', 'guia_transportadora', 'Cantidad de entregas', 'ID_Pedido_LucidBot', 'json_lucid_sales', 'Metodos de pago')
# Señales de pedido: lo que dice el BOT cuando hay pedido de verdad, y lo que dice el CLIENTE cuando ya pidió, compró o recibió.
PEDIDO_BOT = re.compile(r'resumen de tu pedido|resumen del pedido|total pedido|gracias por confirmar|pedido confirmado|tu pedido (ha sido|fue|qued|est[aá]|ya)|'
                        r'n[uú]mero de gu[ií]a|gu[ií]a (generada|de env[ií]o)|comprobante|ya est[aá] en camino|fue despachad', re.I)
PEDIDO_CLI = re.compile(r'ya (lo |la |les |le )?(ped[ií]|compr[eé]|recib[ií]|tengo|hab[ií]a comprado)|ya hice (el|un) pedido|mi pedido|cu[aá]ndo (me )?llega|ya me lleg[oó]|me lleg[oó]|'
                        r'lo estoy esperando|\bgu[ií]a\b|ya pagu[eé]|ya consign|ya transfer|yo (les |le )?compr[eé]|compr[eé] (un|el|dos|2|1)', re.I)
RABIA = re.compile(r'ladr[oó]n|ladrones|estaf|robo|robaron|fraude|enga[ñn]|mentiros|embuste|denunci|demand|abogado|superintendencia|\bsic\b|nunca (me )?lleg|no (me )?lleg[oó]|no sirv|no (me )?funcion|'
                   r'no hizo nada|no mat[oó]|reclamo|garant[ií]a|devolu|devu[eé]lv|reembolso|plata de vuelta|p[eé]sim|basura|no vuelvo a comprar|no compro m[aá]s|'
                   r'no (me )?(interesa|mand|escrib|molest)|no m[aá]s mensajes|\bstop\b|\bsalir\b|spam|bloque|no gracias', re.I)
leer = lambda f: {re.sub(r'\D', '', l.split('|')[0])[-10:] for l in open(f) if l.strip()} if os.path.exists(f) else set()
dropi = leer('dropi_ordenes_recientes.txt') | leer('dropi_pendientes.txt') | leer('dropi_no_clasifican.txt') | leer('shopify_recientes.txt')
gar = set(json.load(open('bf_garantias.json'))) if os.path.exists('bf_garantias.json') else set()
ya = {l.split('|')[0] for l in open('ul_enviados.txt')} if os.path.exists('ul_enviados.txt') else set()
embudo = set(); embudo_rec = set(); o = 0
while True:
    d = call(f'/pipelines/705299/opportunities?limit=100&offset={o}'); d = d.get('data', d) if isinstance(d, dict) else d
    if not isinstance(d, list) or not d: break
    embudo |= {str(r.get('contact_id')) for r in d}
    embudo_rec |= {str(r.get('contact_id')) for r in d if (r.get('created_at') or '') >= '2026-11-15'}
    if len(d) < 100: break
    o += 100
ahora = lambda: datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
hora = lambda: (ahora() - datetime.timedelta(hours=5)).hour
if ENVIAR and not FLUJO: sys.exit('Falta --flujo N (id del flujo «Oferta Ultimas Unidades 2026»).')
if ENVIAR and not 7 <= hora() < 18: sys.exit('Fuera de horario (7 a. m. a 6 p. m.).')
if ENVIAR and not os.path.exists('dropi_cruce_ok'): sys.exit('Falta el cruce completo con Dropi (archivo dropi_cruce_ok): no se envía sin ese cruce.')
def motivo(c):
    i = call(f'/contacts/{c}'); i = i.get('data', i) if isinstance(i, dict) else {}
    if i.get('_err') or not i.get('id'): return 'no se pudo leer el contacto'
    if str(i.get('live_chat')) in ('True', '1', 'true') or str(i.get('blocked')) in ('True', '1', 'true') or str(i.get('subscribed')) == '0': return 'con asesora o dado de baja'
    li = int(i['last_interaction']) / 1000 if str(i.get('last_interaction') or '').isdigit() else 0
    if li and time.time() - li < 24 * 3600: return 'escribió hace menos de 24 h'
    # Ya le salió un mensaje nuestro HOY sin que él hubiera escrito: es la plantilla de la difusión del panel (o este mismo envío). No repetir.
    ls = int(i['last_sent']) / 1000 if str(i.get('last_sent') or '').isdigit() else 0
    medianoche = datetime.datetime.combine((ahora() - datetime.timedelta(hours=5)).date(), datetime.time()).replace(tzinfo=datetime.timezone.utc).timestamp() + 5 * 3600
    if ls >= medianoche: return 'ya recibió un mensaje nuestro hoy'
    tg = call(f'/contacts/{c}/tags'); tags = {t.get('name') for t in tg if isinstance(t, dict)} if isinstance(tg, list) else None
    if tags is None: return 'no se pudieron leer las etiquetas'
    if CLIENTES:
        EN_CURSO = {'PEDIDO_EN_CURSO', 'Guia generada', 'Reparto', 'Oficina', 'Novedad', 'Pedido por subir', 'Subido a Google Sheet', 'Devolucion realizada', 'Pedido Devuelto', 'Devuelto',
                    'Pendiente UpSell', 'Fallo al subir pedido LucidSales', 'Confirmacion landing', 'Proceso de subida landing', 'CLIENTE CONFIRMO', 'VENTA BLACK FRIDAY',
                    'GARANTIA ABIERTA', 'NO ENVIAR PEDIDO RECIENTE', 'OPT_OUT', 'NO CASINO', 'Cliente no interesado', 'EVENTO_ADVERSO', 'RESCATE', 'ALTO_RIESGO_DEVOLUCION', 'SUBDOSIS',
                    'CASINO ENVIADO', 'OFERTA ULTIMAS UNIDADES 2026', 'VENTAS NAVIDAD', 'PENDIENTE ENVIAR ENERO', 'GARANTIA'}
        if 'Entrega realizada' not in tags: return 'cliente sin entrega confirmada'
        if tags & EN_CURSO: return 'etiqueta: ' + sorted(tags & EN_CURSO)[0]
        if not li or time.time() - li < 30 * 86400: return 'cliente con actividad en los últimos 30 días'
        f = call(f'/contacts/{c}/custom_fields'); f = f.get('data', f) if isinstance(f, dict) else f
        if not isinstance(f, list): return 'no se pudieron leer los campos'
        f = {x.get('name'): x.get('value') for x in f if isinstance(x, dict)}
        if (f.get('Estado_pedido') or 'ENTREGADO').upper() not in ('ENTREGADO',): return 'pedido no entregado: ' + str(f.get('Estado_pedido'))[:20]
        if c in embudo_rec: return 'pedido en el embudo desde el 15-11'
        if c[-10:] in dropi: return 'pedido en Dropi/Shopify'
    else:
        if tags & NO: return 'etiqueta: ' + sorted(tags & NO)[0]
        f = call(f'/contacts/{c}/custom_fields'); f = f.get('data', f) if isinstance(f, dict) else f
        if not isinstance(f, list): return 'no se pudieron leer los campos'
        f = {x.get('name'): x.get('value') for x in f if isinstance(x, dict)}
        if any(f.get(k) not in (None, '') for k in CAMPOS_PEDIDO): return 'campo de pedido'
        if c in embudo: return 'en el embudo de pedidos'
        if c[-10:] in dropi: return 'pedido en Dropi/Shopify'
    if c in gar: return 'garantía'
    d = call(f'/contacts/{c}/messages?limit=40'); d = d.get('data', d) if isinstance(d, dict) else d
    if isinstance(d, dict) and d.get('_err'): return 'chat no se pudo leer'
    t = d if isinstance(d, str) else json.dumps(d, ensure_ascii=False)
    partes = re.split(r'\n(?=(?:Yo|Usuario) \()', t)
    hoy = (ahora() - datetime.timedelta(hours=5)).strftime('%Y-%m-%d')
    if any(l.startswith('Yo (' + hoy) and 'Complex Message' in l for l in partes): return 'ya recibió una plantilla hoy'   # la difusión del panel ya le llegó: no repetir
    if any(RABIA.search(l) for l in partes if l.startswith('Usuario')): return 'reclamo o NO en el chat'
    lim = (ahora() - datetime.timedelta(days=60)).strftime('%Y-%m-%d')
    rec = [l for l in partes if (m := re.match(r'(?:Yo|Usuario) \((\d{4}-\d{1,2}-\d{1,2})', l)) and '-'.join(x.zfill(2) for x in m.group(1).split('-')) >= lim]
    if any((PEDIDO_BOT if l.startswith('Yo') else PEDIDO_CLI).search(l) for l in rec): return 'pedido o compra mencionados en el chat'
    return ''
L = json.load(open('ul_clientes.json' if CLIENTES else 'ul_leads.json')); ok = sal = err = 0; por = {}
for g in GRUPOS:
    for r in L.get(g, []):
        c = r['c']
        if ok >= MAX: break
        if c in ya or int(c) % DE != PARTE: continue
        m = motivo(c)
        if m:
            sal += 1; por[m.split(':')[0]] = por.get(m.split(':')[0], 0) + 1; open('ul_saltados.txt', 'a').write(f'{c}|{m}\n'); continue
        if ENVIAR:
            x = call(f'/contacts/{c}/send/{FLUJO}', post=True)
            if isinstance(x, dict) and x.get('_err'): err += 1; continue
            open('ul_enviados.txt', 'a').write(f"{c}|{ahora().isoformat(timespec='seconds')}|{g}\n"); ya.add(c)
            call(f'/contacts/{c}/tags/{T_OFERTA}', post=True)
            if hora() >= 18: break
        ok += 1; time.sleep(0.05)
print('UL_ENVIAR', 'REAL' if ENVIAR else 'PRUEBA', 'grupos', GRUPOS, 'enviados' if ENVIAR else 'aptos', ok, '| saltados', sal, por, '| errores', err, '| teléfonos Dropi cargados:', len(dropi))
