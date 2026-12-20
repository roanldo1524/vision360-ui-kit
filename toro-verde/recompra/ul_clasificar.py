# «Últimas unidades 2026» (Ronald 20-12: «clasifícalos súper bien como la última vez»).
# Junta leads por la búsqueda de campos de Lucid (100 por valor, los de interacción más reciente), y los clasifica SIN escribirle a nadie:
# solo quien NUNCA ha comprado, sin pedido en curso, sin reclamo ni «no», sin CASINO ENVIADO, y con última interacción entre 24 h y 75 días.
# Puntaje: llegó a resumen de pedido (+3), calificación Caliente (+3) / Tibio (+2), dio municipio (+2), 8 o más interacciones (+1), escribió hace ≤14 días (+2) o ≤30 (+1).
# Salida: ul_leads.json {A: [...], B: [...], C: [...]} (no va a git: tiene teléfonos).
import json, os, re, time, datetime, collections, urllib.request, urllib.parse, urllib.error, concurrent.futures as cf
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x'}
def get(p):
    for t in range(6):
        try: return json.loads(urllib.request.urlopen(urllib.request.Request(API + p, headers=H), timeout=60).read() or b'[]')
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(5 * (t + 1)); continue
            return []
        except Exception: time.sleep(3)
    return []
def buscar(fid, val):
    d = get(f'/contacts/find_by_custom_field?field_id={fid}&value={urllib.parse.quote(str(val))}'); d = d.get('data', d) if isinstance(d, dict) else d
    return d if isinstance(d, list) else []
consultas = [('999148', n) for n in range(1, 151)] + [('743912', v) for v in ('Caliente', 'Tibio', 'Frio')] \
          + [('117867', v) for v in (99000, 149900, 169000, 239900, 269000, 899900, 995000, 94050, 198000, 297000)] + [('116501', 'Herbicidas Toro Verde'), ('116501', 'Herbicida  Regenerativo Toro Verde')]
pool = {}
def junta(q):
    for x in buscar(*q): pool[str(x.get('id'))] = x
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(junta, consultas))
# segunda vuelta: por cada anuncio visto, sus 100 más recientes
campo = lambda x, n: (x.get('custom_fields') or {}).get(n) if isinstance(x.get('custom_fields'), dict) else None
_t = get('/accounts/tags'); _t = _t.get('data', _t) if isinstance(_t, dict) else _t
NOMBRE = {str(t.get('id')): t.get('name') for t in _t}
ads = {campo(x, 'Anuncio Facebook') for x in pool.values()} - {None, '', 'organico'}
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(junta, [('728462', a) for a in ads]))
COMPRO = {'Confirmacion landing', 'Proceso de subida landing', 'Subida landing', 'Fallo mensaje de confirmacion landing', 'FALLO CONFIRMACION LANDIGN', 'Pedido Devuelto', 'Devuelto', 'Pendiente UpSell', 'Pedido modificado LucidSales', 'Entrega realizada', 'Compra Realizada Lucid Sales', 'Pedido subido LucidSales', 'CLIENTE_TORO', 'Shopify', 'VENTA BLACK FRIDAY', 'Devolucion realizada',
          'Guia generada', 'Reparto', 'Oficina', 'PEDIDO_EN_CURSO', 'Pedido por subir', 'Subido a Google Sheet', 'CLIENTE CONFIRMO', 'Agregado a Pedidos', 'VENTAS NAVIDAD'}
NO = {'GARANTIA ABIERTA', 'NO ENVIAR PEDIDO RECIENTE', 'OPT_OUT', 'Cliente no interesado', 'NO CASINO', 'NO ENVIAR BF LEADS', 'EVENTO_ADVERSO', 'RESCATE', 'ALTO_RIESGO_DEVOLUCION', 'Novedad', 'SUBDOSIS',
      'CASINO ENVIADO', 'OFERTA ULTIMAS UNIDADES 2026', 'Fallo al subir pedido LucidSales'}
gar = set(json.load(open('bf_garantias.json'))) if os.path.exists('bf_garantias.json') else set()
# Ronald 20-12: «ojo, que realmente no tengan pedido; los que ya compraron o recibieron estos días se enojan».
# (1) cualquier contacto que aparezca en el embudo de pedidos 705299, en cualquier etapa;
embudo = set(); o = 0
while True:
    d = get(f'/pipelines/705299/opportunities?limit=100&offset={o}'); d = d.get('data', d) if isinstance(d, dict) else d
    if not isinstance(d, list) or not d: break
    embudo |= {str(r.get('contact_id')) for r in d}
    if len(d) < 100: break
    o += 100
# (2) teléfonos con pedido en Dropi (cualquier estado) y listas viejas de Dropi/Shopify;
dropi = set()
for f in ('dropi_ordenes_recientes.txt', 'dropi_pendientes.txt', 'dropi_no_clasifican.txt', 'shopify_recientes.txt'):
    if os.path.exists(f): dropi |= {re.sub(r'\D', '', l.split('|')[0])[-10:] for l in open(f) if l.strip()}
# (3) cualquier campo que solo existe si hubo pedido.
CAMPOS_PEDIDO = ('Id_lucidsales', 'dropi_order_id', 'Id_pedido', 'Estado_pedido', 'guia_transportadora', 'Cantidad de entregas', 'ID_Pedido_LucidBot', 'json_lucid_sales', 'Metodos de pago')
ya_enviados = {l.split('|')[0] for l in open('bf_enviados.txt')} if os.path.exists('bf_enviados.txt') else set()
ahora = datetime.datetime.now(datetime.timezone.utc)
motivos = collections.Counter(); grupos = {'A': [], 'B': [], 'C': []}
for c, x in pool.items():
    tags = {NOMBRE.get(str(t.get('id'))) or t.get('name') for t in (x.get('tags') or []) if isinstance(t, dict)}
    try: dias = (ahora - datetime.datetime.fromisoformat(str(x.get('last_interaction')))).total_seconds() / 86400
    except Exception: dias = 999
    if not c.startswith('57') or len(c) != 12: motivos['no es WhatsApp de Colombia'] += 1; continue
    if tags & COMPRO or any(campo(x, k) for k in CAMPOS_PEDIDO): motivos['ya compró o tiene pedido (etiqueta o campo)'] += 1; continue
    if c in embudo: motivos['aparece en el embudo de pedidos'] += 1; continue
    if c[-10:] in dropi: motivos['tiene pedido en Dropi/Shopify'] += 1; continue
    if tags & NO or c in gar: motivos['no molestar / casino / reclamo'] += 1; continue
    if x.get('live_chat') in (True, 'True', '1', 1) or str(x.get('subscribed')) == '0' or x.get('blocked') in (True, 'True'): motivos['con asesora o dado de baja'] += 1; continue
    if dias < 1: motivos['escribió en las últimas 24 h'] += 1; continue
    if dias > 75: motivos['más de 75 días sin escribir'] += 1; continue
    cal = campo(x, 'Calificacion_LucidSales') or ''; inter = int(campo(x, 'Interacciones') or 0) if str(campo(x, 'Interacciones') or '').isdigit() else 0
    p = (3 if campo(x, 'Resumen del pedido') or campo(x, 'Total a pagar') or 'Resumen de tu pedido' in str(campo(x, 'Respuesta Texto') or '') else 0) + {'Caliente': 3, 'Tibio': 2}.get(cal, 0) + (2 if campo(x, 'Ciudad') else 0) \
        + (1 if inter >= 8 else 0) + (2 if dias <= 14 else 1 if dias <= 30 else 0)
    if cal in ('Perdido',): motivos['calificado como perdido'] += 1; continue
    g = 'A' if p >= 7 else 'B' if p >= 4 else 'C'
    grupos[g].append({'c': c, 'n': (x.get('first_name') or '')[:20], 'p': p, 'dias': round(dias, 1), 'cal': cal, 'ciudad': campo(x, 'Ciudad') or '', 'resumen': bool(campo(x, 'Resumen del pedido') or campo(x, 'Total a pagar') or 'Resumen de tu pedido' in str(campo(x, 'Respuesta Texto') or ''))})
for g in grupos: grupos[g].sort(key=lambda r: (-r['p'], r['dias']))
json.dump(grupos, open('ul_leads.json', 'w'), ensure_ascii=False)
print('contactos reunidos:', len(pool), '| anuncios vistos:', len(ads), '| embudo:', len(embudo), '| teléfonos Dropi/Shopify:', len(dropi))
print('descartados:', dict(motivos))
for g, v in grupos.items(): print('GRUPO', g, len(v), '| con resumen de pedido:', sum(r['resumen'] for r in v), '| calientes:', sum(r['cal'] == 'Caliente' for r in v), '| ≤14 días:', sum(r['dias'] <= 14 for r in v))
