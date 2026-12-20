# Campaña «ÚLTIMAS UNIDADES 2026» (Ronald 20-12: agotar el último lote del año).
# Cuenta los pedidos confirmados desde INICIO en el embudo 705299, lleva el stock que queda por presentación y:
#   - a quien compró viniendo de la campaña (etiqueta OFERTA ULTIMAS UNIDADES 2026) le pone VENTA ULTIMAS UNIDADES 2026;
#   - si un pedido entra cuando ya no hay stock de esa presentación, le pone PENDIENTE STOCK 2026 y le avisa UNA vez por chat
#     que su pedido queda separado, que en enero llega producto y que se le conserva el precio (solo con --avisar y entre 7 a. m. y 8 p. m.);
#     además lo deja agendado con sus datos en ul_agenda_enero.json (no va a git) para pasarlo a la hoja de Drive.
# El stock de partida está en ul_stock.json (editable): {"inicio": "AAAA-MM-DD HH:MM" en UTC, "LITRO": n, "GALON": n, "POMA": n}.
# Uso: python3 -I ul_vigilar.py [--etiquetar] [--avisar]
import json, os, re, sys, time, ast, datetime, collections, urllib.request, urllib.error
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x', 'Content-Type': 'application/json'}
T_OFERTA = 'OFERTA ULTIMAS UNIDADES 2026'
T_VENTA = ('960174', '820720')      # VENTAS NAVIDAD (Ronald 20-12) + VENTA ULTIMAS UNIDADES 2026
T_PEND = ('115753', '808919')       # PENDIENTE ENVIAR ENERO + PENDIENTE STOCK 2026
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
S = json.load(open('ul_stock.json')); INICIO = S['inicio']
leer = lambda f: set(open(f).read().split()) if os.path.exists(f) else set()
vendidos, avisados = leer('ul_vendidos.txt'), leer('ul_pendientes_stock.txt')
corregidos = leer('ul_corregidos.txt')
FIX = {169000: ('2 litros', '$149.900'), 269000: ('galón', '$239.900'), 995000: ('poma', '$899.900')}   # precio de catálogo → precio de la campaña
mal = []; nuevos_fix = 0
agenda = json.load(open('ul_agenda_enero.json')) if os.path.exists('ul_agenda_enero.json') else {}
etapa = lambda r: (r['stage']['name'] if isinstance(r['stage'], dict) else ast.literal_eval(r['stage'])['name'])
def pres(r):
    val = int(float(r.get('value') or 0)); t = (r.get('title') or '').upper()
    if 'POMA' in t or val >= 850000: return 'POMA', max(1, round(val / 899900))
    if 'GAL' in t or val in (269000, 239900, 255550): return 'GALON', max(1, round(val / 239900))
    if val in (169000, 149900, 152100): return 'LITRO', 2
    return 'LITRO', (max(1, round(val / 99000)) if val else 1)
v = {}; o = 0
while True:
    d = call(f'/pipelines/705299/opportunities?limit=100&offset={o}'); d = d.get('data', d) if isinstance(d, dict) else d
    if not isinstance(d, list) or not d: break
    for r in d:
        if (r.get('created_at') or '') >= INICIO and etapa(r) in ('Pedidos Subidos', 'Corregido - Por Subir'): v[str(r['id'])] = r
    if len(d) < 100: break
    o += 100
# un pedido por cliente (el más reciente), en orden de llegada
por = {}
for r in sorted(v.values(), key=lambda r: r['created_at']): por[str(r['contact_id'])] = r
queda = {k: int(S[k]) for k in ('LITRO', 'GALON', 'POMA')}
camp = collections.Counter(); plata = 0; sin_stock = []; nuevos_av = 0
ahora = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None) - datetime.timedelta(hours=5)
for c, r in sorted(por.items(), key=lambda x: x[1]['created_at']):
    p, q = pres(r); falta = queda[p] < q; queda[p] -= q
    tags = {t.get('name') for t in (call(f'/contacts/{c}/tags') or []) if isinstance(t, dict)}
    es_camp = T_OFERTA in tags
    if es_camp:
        camp[p] += q; plata += float(r.get('value') or 0)
        val = int(float(r.get('value') or 0))
        if val in FIX:   # el bot le cotizó precio normal a alguien que recibió la oferta: se le corrige UNA vez por chat (como en Black Friday)
            mal.append((c[-4:], val))
            if '--avisar' in sys.argv and c not in corregidos and 7 <= ahora.hour < 20:
                pres_, pre_ = FIX[val]
                call(f'/contacts/{c}/send_content', {'messages': [{'message': {'text': f"Buenas noticias 🙌 Su pedido de {pres_} queda con el precio ÚLTIMAS UNIDADES 2026: {pre_}. Se lo corregimos antes de despachar, así que al recibir paga {pre_}. Lleva la semilla de maíz criollo de regalo 🌽"}}]})
                open('ul_corregidos.txt', 'a').write(c + '\n'); corregidos.add(c); nuevos_fix += 1; time.sleep(0.4)
        if '--etiquetar' in sys.argv and c not in vendidos:
            for t in T_VENTA: call(f'/contacts/{c}/tags/{t}', {})
            open('ul_vendidos.txt', 'a').write(c + '\n'); vendidos.add(c)
    if falta:
        sin_stock.append((c[-4:], p, q, 'campaña' if es_camp else 'pauta'))
        if '--etiquetar' in sys.argv:
            for t in T_PEND: call(f'/contacts/{c}/tags/{t}', {})
        if c not in agenda:   # Ronald 20-12: los que pidan sin stock quedan agendados con sus datos para enviar en enero
            f = call(f'/contacts/{c}/custom_fields'); f = f.get('data', f) if isinstance(f, dict) else f
            f = {x.get('name'): x.get('value') for x in (f if isinstance(f, list) else []) if isinstance(x, dict)}
            i = call(f'/contacts/{c}'); i = i.get('data', i) if isinstance(i, dict) else {}
            agenda[c] = {'fecha': r['created_at'], 'nombre': i.get('full_name') or '', 'telefono': '+' + c, 'presentacion': p, 'cantidad': q,
                         'valor': int(float(r.get('value') or 0)), 'producto': (f.get('Producto_Ordenados') or '')[:120], 'ciudad': f.get('Ciudad') or '',
                         'departamento': f.get('Provincia') or '', 'direccion': f.get('Direccion_1') or '', 'pago': f.get('Metodos de pago') or '',
                         'origen': 'campaña' if es_camp else 'pauta', 'pedido_sales': f.get('Id_lucidsales') or '', 'avisado': c in avisados}
            json.dump(agenda, open('ul_agenda_enero.json', 'w'), ensure_ascii=False, indent=1)
        if '--avisar' in sys.argv and c not in avisados and 7 <= ahora.hour < 20:
            nom = {'LITRO': 'litro', 'GALON': 'galón', 'POMA': 'poma'}[p]
            txt = (f"Una novedad sobre su pedido 🙏 El último lote del año se agotó más rápido de lo esperado. Su {nom} queda SEPARADO a su nombre "
                   "y le conservamos el mismo precio de hoy. En enero nos llega producto nuevo: apenas llegue se lo despachamos y le avisamos por este chat con la guía. "
                   "No paga nada antes: paga cuando lo reciba. Si prefiere no esperar, dígamelo y se lo cancelamos sin problema.")
            call(f'/contacts/{c}/send_content', {'messages': [{'message': {'text': txt}}]})
            open('ul_pendientes_stock.txt', 'a').write(c + '\n'); avisados.add(c); nuevos_av += 1; time.sleep(0.4)
            if c in agenda: agenda[c]['avisado'] = True; json.dump(agenda, open('ul_agenda_enero.json', 'w'), ensure_ascii=False, indent=1)
print('ULTIMAS UNIDADES', ahora.strftime('%d-%m %H:%M'), '| pedidos confirmados desde el inicio:', len(por))
print('stock que queda:', queda)
print('ventas de la campaña (unidades):', dict(camp), '| valor $', int(plata), '| clientes:', len(vendidos) if '--etiquetar' in sys.argv else sum(1 for _ in camp.elements()))
print('pedidos sin stock:', sin_stock, '| avisados ahora:', nuevos_av)
print('con precio de catálogo en la campaña:', mal, '| corregidos por chat ahora:', nuevos_fix)
