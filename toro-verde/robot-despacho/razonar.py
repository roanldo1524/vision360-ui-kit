import os
# Paso 2: decide pedido por pedido como lo haría una persona. Reglas NO NEGOCIABLES de Ronald (21-11):
#  1) Solo se confirma si el cliente recibe MÁS del 50 % (historial Dropi, todas las tiendas). Sin historial = se confirma.
#  2) Transportadora: la que mejor recibe ese cliente (oficina = siempre Interrapidísimo).
#  3) Precio: el que se negoció en el chat (si Dropi tiene otro, se edita al del chat).
#  4) Chat: intención de compra confirmada, sin arrepentimiento, sin pago por adelantado sin validar.
#  5) Producto, presentación y cantidad: los que pidió el cliente.
#  6) Flete mayor al tope (1 L $25.000, 2 L $29.000, galón $35.000, lo demás $30.000; Ronald 22-11): no se confirma, revisión humana.
import json, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import oficinas as _ofi
TR = {int(k): v for k, v in json.load(open('/tmp/dropi/transportadoras.json')).items()}
UI = {'INTERRAPIDISIMO': 'Interrapidisimo', 'ENVIA': 'Envia', 'COORDINADORA': 'Coordinadora', 'SERVIENTREGA': 'Servientrega', 'TCC': 'Tcc', 'DOMINA': 'Domina', 'VELOCES': 'Veloces'}
PRECIOS = {99000, 169000, 269000, 89100, 152100, 242100, 995000, 895500}
# Ronald 27-11: BLACK FRIDAY solo para quien nunca compró (2 L $149.900 · galón $239.900 · poma $899.900).
# Ronald 28-11 (chat del agente de recompra): cierre movido al domingo 30-11 a las 8:00 p. m. (= 01:00 UTC del 1-12), y EXCEPCIÓN solo para esta
# campaña: también clientes que ya compraron, si en Lucid tienen la etiqueta «OFERTA BLACK FRIDAY» (id 575954). Sin etiqueta: precio normal.
import datetime as _dt
# Ronald 28-11 ~10 p. m. (chat LUCID BOT, respondió «precio black friday»): precio BF PARA TODOS (ya compró o no) hasta el domingo 30-11 8 p. m.
# 2 L $149.900 · galón $239.900 · poma $899.900 · 2 galones $479.800. Ronald 29-11: el litro NO lleva BF ($99.000).
# Ronald 29-11 7:40 a. m.: BF solo por WhatsApp hasta HOY domingo 29 a las 8 p. m. (01:00 UTC del 30) para todos; el lunes 30 hasta las 8 p. m.
# solo para quien recibió la plantilla BF (etiqueta OFERTA BLACK FRIDAY 575954 o VENTA BLACK FRIDAY 751912). «Que suba con el PRECIO REAL DE VENTA».
_AHORA = _dt.datetime.utcnow()
# Ronald 30-11: los represados BF (lista REPRESADOS) se confirman con precio BF hasta el 10-12; nadie más.
BLACK = {149900, 239900, 899900, 479800} if _AHORA < _dt.datetime(2026, 12, 10, 1, 0) else set()
BF_SOLO_ETIQUETA = _dt.datetime(2026, 11, 30, 1, 0) <= _AHORA < _dt.datetime(2026, 12, 10, 1, 0)
BF_ERRATAS = {149000: 149900, 239000: 239900}   # Lucid Sales a veces trae el BF sin los 900
LITRO_BF_OK = ('2438', '2306', '9551', '2939')  # los únicos con litro a $89.100 (Ronald 29-11)
BF_SET = {149900, 239900, 899900, 479800}
BLACK_GLOBAL, PRECIOS_BASE = set(BLACK), set(PRECIOS)
# Ronald 29-11: se agotó el stock; los pedidos BF represados en Lucid Sales se suben martes/miércoles y se confirman CON su precio BF
# aunque ya haya pasado el cierre (lista: datos/represados_sin_stock_29-11.json). Vale hasta el 10-12.
try: REPRESADOS = {str(x.get('contacto') or '')[-10:] for x in json.load(open('/home/user/vision360-ui-kit/toro-verde/robot-despacho/datos/represados_sin_stock_29-11.json'))} if _AHORA < _dt.datetime(2026, 12, 10) else set()
except Exception: REPRESADOS = set()
# Ronald 30-11: el stock se agotó el sábado 28-11 ~11 a. m.; todo pedido aceptado en Lucid hasta el domingo 29-11 a medianoche lleva su precio BF
try: REPRESADOS |= {str(x.get('contacto') or '')[-10:] for x in json.load(open('/home/user/vision360-ui-kit/toro-verde/robot-despacho/datos/bf_sabado_domingo.json'))} if _AHORA < _dt.datetime(2026, 12, 10) else set()
except Exception: pass
# Ronald 30-11: BF solo sábado 28-11 desde las 4 p. m. hasta el domingo a medianoche; Shopify y lo de antes de las 4 p. m. van a precio normal
try: REPRESADOS -= set(json.load(open('/home/user/vision360-ui-kit/toro-verde/robot-despacho/datos/bf_excluir.json')))
except Exception: pass
# El resumen de Lucid de estos clientes trae el precio de catálogo, pero se les prometió BF: para comparar, el precio del chat se lee como BF
A_BF = {169000: 149900, 269000: 239900, 995000: 899900, 538000: 479800}
PRECIOS |= BLACK
LITROS = {'LITRO': 1, 'GALON': 4, 'POMA': 20, '2 LITROS': 2}
FLETE_MAX = 30000  # Ronald 21-11: más de $30.000 de envío → revisión humana
FLETE_MAX_GALON = 35000  # Ronald 22-11: si el pedido es de galón, acepta hasta $35.000
# Ronald 22-11: tope de envío según lo que lleva el pedido: 1 litro $25.000 · 2 litros $29.000 · galón $35.000 · lo demás $30.000
def tope_flete(d):
    pres = [(i['pres'] or '').upper().replace('Ó', 'O') for i in d['items']]
    if any('POMA' in x for x in pres): return FLETE_MAX
    if any('GALON' in x for x in pres): return FLETE_MAX_GALON
    lit = sum(i['q'] * next((v for k, v in LITROS.items() if k in (i['pres'] or '').upper()), 0) for i in d['items'])
    return {1: 25000, 2: 29000}.get(lit, FLETE_MAX)
det = json.load(open('/tmp/dropi/detalle.json'))
try: EXCEPCION = {int(k) for k in json.load(open('/tmp/dropi/excepcion_audio.json'))}
except Exception: EXCEPCION = set()
luc = {f['contacto']: f for f in json.load(open('robot/decision.json'))}

def litros_chat(txt):
    tot = 0
    for q, pres in re.findall(r'\((\d+)\s*x[^)]*?(?:Presentacion|Presentación)\s*:?\s*([A-ZÁÉÍÓÚ0-9 ]+)', txt or '', re.I):
        p = pres.strip().upper().replace('Ó', 'O')
        # 5-12: «2 LITROS» contiene «LITRO»: se mira primero la clave más larga (antes contaba 1 litro y dejaba pasar 1 x LITRO a $169.000)
        # 16-12: «Presentacion 4 litros» = 1 galón (4 L): si trae número delante de LITROS se usa ese número
        m = re.search(r'(\d+)\s*LITROS?', p)
        tot += int(q) * (int(m.group(1)) if m else next((LITROS[k] for k in sorted(LITROS, key=len, reverse=True) if k in p), 0))
    return tot

import unicodedata as _ud
def _clave(nombre, ciudad):
    f = lambda t: re.sub(r'\s+', ' ', re.sub(r'[^A-Z ]', '', _ud.normalize('NFKD', (t or '').upper()).encode('ascii', 'ignore').decode())).strip()
    p = f(nombre).split()
    return (' '.join(p[:2]), f(ciudad)) if len(p) >= 2 and f(ciudad) else None
VIVOS = {}
for _f in ('/tmp/dropi/hoy4.json', '/tmp/dropi/hoy.json', '/tmp/dropi/hoy3.json'):
    try:
        for _o in json.load(open(_f)):
            if _o.get('status') in ('CANCELADO', 'REEMPLAZADA', 'ENTREGADO', 'DEVOLUCION') or (_o.get('created') or '') < (_dt.datetime.utcnow() - _dt.timedelta(days=4)).strftime('%Y-%m-%d'): continue
            _k = _clave(_o.get('name'), _o.get('city'))
            if _k and all(x['id'] != _o['id'] for x in VIVOS.get(_k, [])): VIVOS.setdefault(_k, []).append(_o)
    except Exception: pass
acc = []
RURAL = {}  # id → oficina para direcciones rurales (Ronald 26-11)
for d in det:
    if not d.get('id') or 'dir' not in d: continue   # pedido que Dropi no devolvió completo: se revisa en la próxima vuelta
    # 1-12: un pedido con la cantidad vacía (q=None) trababa todo el robot. Se manda a revisión y se sigue con los demás.
    # Ronald 1-12: «los pedidos SIN RECAUDO de Shopify los debe confirmar un humano: Wompi cobra comisión y no se sabe el dinero real
    # que entra (la orden menos las comisiones de Wompi)». El robot NUNCA los confirma.
    if 'SIN' in str(d.get('rate') or '').upper():
        acc.append({'id': d['id'], 'accion': 'REVISAR', 'motivo': 'pedido SIN RECAUDO (pagado por Wompi/anticipo): lo confirma una persona, revisar el dinero real que entró', 'nombre': d.get('name', '')}); continue
    if any(not isinstance(i.get('q'), (int, float)) for i in d.get('items') or []):
        acc.append({'id': d['id'], 'accion': 'REVISAR', 'motivo': 'Dropi no muestra la cantidad del producto: revisar el pedido', 'nombre': d.get('name', '')}); continue
    BLACK = BLACK_GLOBAL or (BF_SET if (d.get('phone') or '')[-10:] in REPRESADOS else set())
    PRECIOS = PRECIOS_BASE | BLACK
    motivos, editar = [], {}
    f = luc.get(d.get('chat') or '57' + d['phone'])
    oficina = bool(re.search(r'oficina|reclama|interrap', (d['dir'] or '').lower()))
    # 7) Dirección y nombre: si algo se ve raro, no se confirma (Ronald 21-11)
    dirx = re.sub(r'\s+', ' ', (d['dir'] or '')).strip(' ,').lower()
    es_oficina_std = bool(re.search(r'(reclama|recoge|retira)\w* en (la )?oficina|^oficina (de )?interrap|oficina interrap', dirx))
    tiene_via = bool(re.search(r'\b(calle|cl|cll|carrera|cra|cr|kr|kra|carera|avenida|av|diagonal|dg|diag|transversal|tv|trans|manzana|mz|mza|vereda|vda|finca|corregimiento|barrio|km|kil[oó]metro|sector|lote|casa)\b', dirx)) and bool(re.search(r'\d', dirx) or re.search(r'vereda|finca|corregimiento|sector', dirx))
    if re.search(r'servientrega|coordinadora|\benv[ií]a\b|\btcc\b|deprisa|\b472\b|domina|veloces', dirx): motivos.append(f'la dirección nombra otra transportadora (solo enviamos a oficinas de Interrapidísimo): «{(d["dir"] or "").strip()[:70]}»')
    # Ronald 25-11: la dirección de oficina la arregla oficinas.py («dirección del punto, RECLAMA EN OFICINA INTERRAPIDÍSIMO»); solo se frena si no se encuentra la oficina
    if oficina and not es_oficina_std and not _ofi.dir_oficina(d.get('state'), d.get('city'), d['dir']): motivos.append(f'dirección rara para oficina y no encuentro la oficina de Interrapidísimo del municipio: «{d["dir"].strip()[:70]}»')
    # Ronald 26-11: vereda, finca o dirección sin nomenclatura clara → el pedido va para reclamar en la oficina de Interrapidísimo
    # del municipio y se le avisa al cliente (revision_auto.py manda el mensaje por Lucid). Si no hay oficina conocida, revisión humana.
    rural_ofi = None
    con_numero = bool(re.search(r'#\s*\d+|\bn[oº°]\.?\s*\d+|\d+\s*[a-z]?\s*-\s*\d+|\b(mz[a]?|manzana)\.?\s*\w+\s*(cs|casa|lt|lote)\.?\s*\d+', dirx))
    # Ronald 1-12: «si pidió para dirección y la dirección es correcta, NO la puedes cambiar a oficina». Dropi guarda la nomenclatura
    # sin «#» ni guion («CL 20 13 69», «KR 6 4 45»): eso SÍ es una dirección completa y no se pasa a oficina.
    con_numero = con_numero or bool(re.search(r'\b(calle|cl|cll|carrera|cra|cr|kr|kra|avenida|av|ak|ac|diagonal|dg|transversal|tv)\.?\s*\d+\s*[a-z]?(\s*bis)?\s*[a-z]?\s+\d+\s*[a-z]?\s+\d+', dirx))
    # vereda, corregimiento, km, «vía a…»: siempre oficina. Finca/sector/parcela: oficina salvo que traiga nomenclatura completa (calle # número).
    rural = bool(re.search(r'\b(vereda|vda|corregimiento|km|kil[oó]metro)\b|v[ií]a a ', dirx)) or (bool(re.search(r'\b(finca|fca|sector|parcela|hacienda)\b', dirx)) and not con_numero)
    # Ronald 2-12: «OJO: VEREDA NI FINCAS NUNCA VAMOS» → vereda, finca, corregimiento, km o «vía a…» SIEMPRE va a la oficina de
    # Interrapidísimo del municipio y se le avisa al cliente (revision_auto.py manda el mensaje). Si no se conoce la oficina → revisión.
    # Ronald 2-12: «dio direcciones malas genéricas» → en el casco urbano, sin calle y número (ej. «barrio Centro», «Edificio X apto 1»)
    # NO se confirma: se le pide la dirección completa con referencia. (Auditoría 236 devoluciones: auditar_devoluciones.py.)
    rural = rural or bool(re.search(r'\b(finca|fca|parcela|hacienda)\b', dirx))
    if not oficina and rural:
        rural_ofi = _ofi.dir_oficina(d.get('state'), d.get('city'), '')
        if not rural_ofi: motivos.append(f'dirección rural (vereda/finca: no se entrega) y no encuentro la oficina de Interrapidísimo del municipio: «{(d["dir"] or "").strip()[:70]}»')
    elif not oficina and (not con_numero or not tiene_via):
        motivos.append(f'dirección genérica (sin calle y número): pedir la dirección completa con referencia o si reclama en oficina: «{(d["dir"] or "").strip()[:70]}»')
    nom = ((d.get('name') or '') + ' ' + (d.get('surname') or '')).lower()
    pal = re.findall(r'[a-záéíóúñ]+', nom)
    # 27-11: un apellido repetido es normal («López López») o viene de Lucid pegado al nombre; ya no frena el pedido
    if not pal or re.search(r'([a-záéíóúñ]{4,})\1', nom) or len(nom.strip()) < 4: motivos.append(f'nombre raro: «{(d.get("name") or "")} {(d.get("surname") or "")}»')
    # 28-11: CARRITORECUPERADOLUC la pone Lucid sola (carrito recuperado), no una persona: no frena.
    otras = [t for t in (d.get('tags') or []) if t and t not in ('CONFIRMADO AGENTE', 'REVISAR HUMANO') and not re.match(r'CARRITO ?RECUPERADO', str(t), re.I)]
    if otras: motivos.append('una persona ya le puso etiquetas en Dropi (' + ', '.join(otras) + '): no lo toco')
    # 4) Chat
    if not f: motivos.append('no encontré el chat de este teléfono en Lucid')
    elif f['decision'] != 'SALE': motivos += f['motivos']
    # 1) Historial de entregas
    gp = ((d.get('huella') or {}).get('global_profile') or {}); lt = gp.get('lifetime_totals') or {}
    ent, dev = lt.get('delivered', 0), lt.get('returned', 0)
    # Ronald 26-11: «clientes que tienen más del 50 % de devolución deben solicitar abono» (pedir_anticipo.py les pide el abono); 50 % o menos se confirma.
    # Ronald 27-11 (EXCEPCIÓN): si tiene UNA sola devolución más que entregas (p. ej. 0 y 1, o 2 y 3), se le pidió anticipo y no respondió,
    # pedir_anticipo.py le manda el audio «te damos la oportunidad sin anticipo» y anota el pedido en excepcion_audio.json → aquí ya no frena.
    # Ronald 3-12: excepción REACTIVADA («le damos una oportunidad»): una devolución más que entregas, no respondió al anticipo y ya recibió el audio
    _exc = False   # Ronald 3-12 (después): más del 50 % de devoluciones = anticipo completo, sin excepción. Antes: d['id'] in EXCEPCION and dev - ent == 1
    if ent + dev > 0 and dev / (ent + dev) > 0.5 and not _exc: motivos.append(f'recibe solo el {round(100*ent/(ent+dev))} % ({ent} entregados, {dev} devueltos)')
    # Ronald 8-12: «hasta 50 % se confirma»; la marca «riesgosa» de Dropi ya no frena sola (Karen aprobó 12 de 12, entregados 6 de 6).
    # Solo frena «crítica» o más del 50 % de devoluciones (arriba).
    if re.search(r'cr[ií]tica', gp.get('risk_label') or '', re.I): motivos.append(f'Dropi lo marca {gp.get("risk_label")}')
    # Repetido en Dropi
    abiertos = [o for o in d.get('otros', []) if not re.search(r'CANCELADO|ENTREGADO|DEVOLUCION|DEVUELTO|ANULAD|RECHAZ|INDEMNIZ|REEMPLAZADA', o['status'] or '')]
    if abiertos: motivos.append('tiene otro pedido abierto en Dropi: ' + ', '.join(f"{o['id']} ({o['status']})" for o in abiertos))
    # Ronald 1-12: «se están duplicando pedidos de los que escriben con dos números». Mismo nombre (2 primeras palabras) y misma ciudad
    # con OTRO celular y un pedido vivo de los últimos 4 días → no se confirma: va a revisión (y se cancela el repetido si de verdad lo es).
    _k = _clave(d.get('name'), d.get('city'))
    _otros = [o for o in VIVOS.get(_k, []) if o['id'] != d['id'] and (o.get('phone') or '')[-10:] != (d.get('phone') or '')[-10:]]
    if _k and _otros: motivos.append('posible pedido DOBLE con otro celular (mismo nombre y ciudad): ' + ', '.join(f"{o['id']} {o['status']} tel {(o.get('phone') or '')[-10:]}" for o in _otros[:3]))
    # 5) Producto y cantidad
    if f:
        lc = litros_chat(f.get('producto', '')); ld = sum((i['q'] or 0) * next((v for k, v in LITROS.items() if k in (i['pres'] or '').upper()), 0) for i in d['items'])
        if lc and ld and lc != ld:
            # Ronald 25-11: producto y cantidad tal cual el último resumen del chat, con su valor. Solo litros (1, 2 o 3 L) se corrigen solos;
            # cambiar a galón o poma es otra presentación en Dropi y va a revisión humana.
            try: vcc = float(re.sub(r'[^\d.]', '', f.get('valor') or '') or 0)
            except Exception: vcc = 0
            solo_litro = len(d['items']) == 1 and re.fullmatch(r'\s*LITRO\s*', (d['items'][0]['pres'] or '').upper().replace('PRESENTACION :', '').replace('PRESENTACION:', ''))
            cuadra = {1: (99000, 89100), 2: (169000, 152100)}.get(lc, ())  # el valor del chat tiene que ser el de esa cantidad
            if solo_litro and vcc in cuadra: editar.update(cantidad=lc, precio=int(vcc))
            # 3-12: el chat dice «1 x Presentación 2 Litros» ($169.000) y Dropi tiene 2 L a $169.000: es lo mismo, no se frena.
            elif solo_litro and vcc and vcc in {1: (99000, 89100), 2: (169000, 152100)}.get(ld, ()) and abs(float(d.get('total') or 0) - vcc) < 1: pass
            elif solo_litro and vcc: motivos.append(f'producto distinto: en el chat {lc} L pero el valor del chat es ${vcc:,.0f}, en Dropi {ld} L: aclarar con el cliente'.replace(',', '.'))
            else: motivos.append(f'producto distinto: en el chat {lc} L, en Dropi {ld} L')
    # Ronald 26-11: más de 4 litros solo si el cliente recibe: entregados ÷ total de pedidos × 100 ≥ 70 %.
    # Cantidades permitidas por encima de 4 L: galón + 2 litros (6 L) o 2 galones (8 L). Nunca se cancela: va a REVISAR HUMANO.
    lt_dropi = sum((i['q'] or 0) * next((v for k, v in LITROS.items() if k in (i['pres'] or '').upper()), 0) for i in d['items'])
    lmax = max(lt_dropi, litros_chat(f.get('producto', '')) if f else 0)
    if lmax > 4:
        tot, entr = lt.get('orders', 0) or 0, lt.get('delivered', 0) or 0
        pct = round(100 * entr / tot) if tot else 0
        es_poma = any('POMA' in (i['pres'] or '').upper() for i in d['items'])
        if pct < 70: motivos.append(f'pide {lmax} L (más de 4) y recibe {pct} % ({entr} entregados de {tot} pedidos); mínimo 70 %: no se autoriza más de 4 litros')
        elif not es_poma and lmax not in (6, 8): motivos.append(f'pide {lmax} L: por encima de 4 L solo se permite galón + 2 litros (6 L) o 2 galones (8 L)')
    if f and f.get('origen') == 'pagina' and round(d['total']) not in PRECIOS: motivos.append(f'pedido de la página con precio raro: {d["total"]:.0f}')
    # Lo que el agente ya frenó al leer el chat no se vuelve a proponer (hasta que una persona lo resuelva)
    _V = '/tmp/dropi/vetos.json'
    if os.path.exists(_V) and str(d['id']) in json.load(open(_V)): motivos.append('revisión del agente: ' + json.load(open(_V))[str(d['id'])])
    # Regla de Ronald: el descuento (10 %) es solo para quien nunca ha comprado. Si ya recibió pedidos nuestros, precio normal.
    DESC = {89100, 152100, 242100, 895500} | BLACK
    ms = ((d.get('huella') or {}).get('context_analysis') or {}).get('my_shop') or {}
    ya_compro = sum(k.get('delivered', 0) for k in ms.get('by_courier') or []) or ms.get('period_delivered', 0)
    def _tag_bf(c):
        try:
            import urllib.request as _u
            x = json.loads(_u.urlopen(_u.Request(f'https://panel.lucidbot.co/api/contacts/{c}', headers={'X-ACCESS-TOKEN': 'x'}), timeout=30).read())
            x = x.get('data', x) if isinstance(x, dict) else {}
            return any(str((t.get('id') if isinstance(t, dict) else '')) in ('575954', '751912') or 'BLACK FRIDAY' in str(t.get('name') if isinstance(t, dict) else t).upper() for t in (x.get('tags') or []))
        except Exception: return False
    # precio real de venta = el del chat si es un precio válido (BF corregido), si no el de Dropi
    try: _vc = float(re.sub(r'[^\d.]', '', (f or {}).get('valor') or '') or 0)
    except Exception: _vc = 0
    _vc = BF_ERRATAS.get(round(_vc), _vc) if BLACK else _vc
    if BLACK and (d.get('phone') or '')[-10:] in REPRESADOS: _vc = A_BF.get(round(_vc), _vc)
    precio_real = round(_vc) if _vc in PRECIOS else round(d['total'])
    tel = (d.get('phone') or '')[-10:]
    if precio_real in BLACK:
        if BF_SOLO_ETIQUETA and tel not in REPRESADOS and not _tag_bf(d.get('chat') or '57' + tel): motivos.append(f'precio Black Friday ${precio_real:,.0f} el lunes sin la plantilla BF: decidir el precio'.replace(',', '.'))
        ya_compro = 0   # BF para todos (domingo) o con plantilla (lunes)
    if precio_real == 89100 and BLACK and tel.endswith(LITRO_BF_OK): ya_compro = 0   # litro BF ya ofrecido por escrito
    elif precio_real == 89100 and BLACK: motivos.append('litro a $89.100: el litro ya no lleva Black Friday ($99.000), decidir el precio')
    if precio_real in DESC and ya_compro: motivos.append(f'ya nos había comprado ({ya_compro} entregados) y lleva precio con descuento ${d["total"]:,.0f}: decidir el precio'.replace(',', '.'))
    # 3) Precio del chat
    if f and not motivos and 'cantidad' not in editar:
        try: vc = float(re.sub(r'[^\d.]', '', f['valor']) or 0)
        except Exception: vc = 0
        if 0 < vc < 1000: vc *= 1000   # 16-12: «99.000» o «99» en el chat = $99.000 (el punto de miles se leía como decimal)
        vc = BF_ERRATAS.get(round(vc), vc) if BLACK else vc
        if BLACK and (d.get('phone') or '')[-10:] in REPRESADOS: vc = A_BF.get(round(vc), vc)
        if vc and abs(vc - d['total']) > 1:
            if vc in PRECIOS and len(d['items']) == 1: editar['precio'] = int(round(vc / max(1, d['items'][0]['q'])))
            else: motivos.append(f'precio distinto: Dropi {d["total"]:.0f}, chat {vc:.0f}')
    # Ronald 29-11 (Black Friday): pedidos que el bot armó con precio de catálogo pero al cliente se le prometió BF por chat.
    # datos/precio_bf_forzado.json = {"últimos 4 del celular": precio BF}. Solo baja de catálogo/descuento al BF de esa misma presentación.
    _PF = {}
    for _p in ('/home/user/vision360-ui-kit/toro-verde/robot-despacho/datos/precio_bf_forzado.json', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'precio_bf_forzado.json')):
        try: _PF = json.load(open(_p)); break
        except Exception: pass
    _bf = (_PF.get((d.get('phone') or '')[-10:]) or _PF.get((d.get('phone') or '')[-4:])) if (BLACK or (d.get('phone') or '')[-10:] in REPRESADOS) else None
    _de = {149900: (169000, 152100), 239900: (269000, 242100), 899900: (995000, 895500), 479800: (538000, 484200)}
    if _bf and 'precio' not in editar and len(d['items']) == 1 and round(d['total']) in _de.get(_bf, ()):
        editar['precio'] = int(round(_bf / max(1, d['items'][0]['q'])))
    # 2) Transportadora con la que mejor recibe
    ca = (d.get('huella') or {}).get('context_analysis') or {}; hc = {}
    for sec in (ca.get('my_shop') or {}, ca.get('other_shops') or {}):
        for k in sec.get('by_courier') or []:
            z = hc.setdefault(k['courier_id'], [0, 0]); z[0] += k.get('delivered', 0); z[1] += k.get('returned', 0)
    tasa = lambda z: z[0] / (z[0] + z[1]) if sum(z) else None
    act = hc.get(d['dc'], [0, 0])
    # La que más entregas tiene para este cliente, solo entre las que recibe más del 50 % (Ronald 21-11: «la que tiene más entregas»)
    buenas = [(z[0], tasa(z), i) for i, z in hc.items() if z[0] > 0 and tasa(z) > 0.5 and TR.get(i) in UI]
    mejor = max(buenas) if buenas else None
    tc = (f or {}).get('trans_cliente') or ''
    if tc:
        # Ronald 21-11 (no negociable): si el cliente dijo con qué transportadora, va por esa.
        idc = {'ENVIA': 2, 'INTERRAPIDISIMO': 3}.get(tc)
        zc = hc.get(idc, [0, 0]) if idc else [0, 0]
        if not idc: motivos.append(f'el cliente pidió la transportadora {tc}: revisarlo a mano')
        elif oficina and tc != 'INTERRAPIDISIMO':
            # Ronald 27-11: la oficina de Interrapidísimo manda (4 de 4 los confirmó una persona así). Va por Interrapidísimo si con ella recibe más del 50 %.
            if sum(act) and tasa(act) < 0.5 and d['dc'] == 3: motivos.append(f'es para oficina de Interrapidísimo y con Interrapidísimo recibe solo {act[0]} de {sum(act)}')
            elif d['dc'] != 3 and sum(hc.get(3, [0, 0])) and tasa(hc[3]) < 0.5: motivos.append(f'es para oficina de Interrapidísimo y con Interrapidísimo recibe solo {hc[3][0]} de {sum(hc[3])}')
            elif d['dc'] != 3 and not motivos: editar['transportadora'] = UI['INTERRAPIDISIMO']
        elif sum(zc) and tasa(zc) < 0.5: motivos.append(f'el cliente pidió {tc} pero con esa recibe solo {zc[0]} de {sum(zc)}')
        elif idc != d['dc'] and not motivos: editar['transportadora'] = UI[TR[idc]]
    elif oficina:
        if sum(act) and tasa(act) < 0.5 and not _exc: motivos.append(f'es para oficina de Interrapidísimo y con Interrapidísimo recibe solo {act[0]} de {sum(act)}')
    # Ronald 3-12: mismas entregas que devoluciones → va por la transportadora (de su historial) con MENOS devoluciones;
    # si empatan, la que más le ha entregado.
    elif _exc:
        # cliente de la oportunidad: va por la transportadora con menos devoluciones (si empatan, Interrapidísimo)
        _c = {i: hc.get(i, [0, 0]) for i in set(hc) | {2, 3} if TR.get(i) in UI}
        _m = min((z[1], -z[0], i != 3, i) for i, z in _c.items())
        if not motivos and _m[3] != d['dc']: editar['transportadora'] = UI[TR[_m[3]]]
    elif ent and ent == dev and [i for i in hc if TR.get(i) in UI]:
        _m = min((z[1], -z[0], i) for i, z in hc.items() if TR.get(i) in UI)
        if not motivos and _m[2] != d['dc']: editar['transportadora'] = UI[TR[_m[2]]]
    # Ronald 21-11: si recibe muy bien con las dos (Envía e Interrapidísimo: 2+ entregas y 80 %+ con cada una), va por la más barata.
    elif all(hc.get(i, [0, 0])[0] >= 2 and tasa(hc[i]) >= 0.8 for i in (2, 3)):
        if not motivos: editar['transportadora'] = 'BARATA'
    elif mejor and mejor[2] != d['dc'] and mejor[0] > act[0]:
        if not motivos: editar['transportadora'] = UI[TR[mejor[2]]]
    elif not hc and not motivos:
        # Ronald 3-12: sin compras ni envíos con ninguna transportadora → se confirma y despacha por Interrapidísimo
        # (antes, 21-11: la más barata entre Envía e Interrapidísimo).
        if d['dc'] != 3: editar['transportadora'] = UI['INTERRAPIDISIMO']
    elif sum(act) and tasa(act) < 0.5: motivos.append(f'con {TR.get(d["dc"])} devuelve y no hay otra transportadora con buen historial')
    # 6) Flete
    # Ronald 3-12: «sube el tope; pero si el flete es demasiado alto, pedirle al cliente un abono de $10.000: el envío a tu ciudad es muy
    # alto, nos abonas 10.000 y pagas el producto al recibir; nosotros asumimos el resto». Tope ahora +30 % (antes +15 %):
    # Ronald 3-12 (corrección): «1 litro ese valor es muy alto; 2 litros también; galón máximo $37.000». Topes finales:
    # 1 L $28.750 · 2 L $33.350 · galón $37.000 · lo demás $34.500. Por encima → abono de $10.000 (flete_abono.py le escribe al cliente).
    _base = tope_flete(d)
    # Ronald 3-12: «la poma de 20 litros, máximo $70.000».
    _poma = any('POMA' in (i['pres'] or '').upper() for i in d['items'])
    tope = 70000 if _poma else 37000 if _base == FLETE_MAX_GALON else round(_base * 1.15)
    # Ronald 8-12: flete por encima del tope → si el cliente YA recibió (1+ entregas y 0 devoluciones) se confirma igual
    # (Karen aprobó 23, entregados 16 de 16); sin historial → se le pide el abono y espera la aprobación del pago.
    if d['flete'] > tope and 'transportadora' not in editar and not (ent >= 1 and dev == 0): motivos.append(f'flete ${d["flete"]:,.0f} mayor a ${tope:,.0f}: pedir abono de $10.000'.replace(',', '.'))
    # 27-11 (Rosa, Libardo): «RECLAMA EN OFICINA INTERRAPIDÍSIMO» pero la guía va por otra transportadora → se cambia a Interrapidísimo
    # (antes quedaba frenado sin aviso en confirmar.js). Dropi crea un ID nuevo y en la próxima vuelta se confirma.
    if oficina and d['dc'] != 3 and not motivos and 'transportadora' not in editar: editar['transportadora'] = UI['INTERRAPIDISIMO']
    if rural_ofi and not motivos:
        if d['dc'] != 3: editar['transportadora'] = UI['INTERRAPIDISIMO']  # Dropi crea ID nuevo; en la próxima vuelta ya es Inter y pasa a oficina
        else:
            editar.pop('transportadora', None); RURAL[str(d['id'])] = {'dir': rural_ofi, 'antes': (d['dir'] or '').strip(), 'chat': d.get('chat') or '57' + (d.get('phone') or ''), 'nombre': d['name'], 'ciudad': d.get('city')}
    if motivos: acc.append({'id': d['id'], 'accion': 'REVISAR', 'motivo': '; '.join(motivos), 'nombre': d['name']})
    elif editar: acc.append({'id': d['id'], 'accion': 'EDITAR_Y_CONFIRMAR', 'editar': editar, 'nombre': d['name'], 'dc': UI.get(TR.get(d['dc'], ''), '')})
    else: acc.append({'id': d['id'], 'accion': 'CONFIRMAR', 'nombre': d['name']})
json.dump(acc, open('/tmp/dropi/acciones.json', 'w'), ensure_ascii=False)
json.dump(RURAL, open('/tmp/dropi/rural.json', 'w'), ensure_ascii=False)
from collections import Counter
print('ACCIONES', dict(Counter(a['accion'] for a in acc)))
for a in acc: print(' -', a['accion'], a['id'], a['nombre'], a.get('editar') or a.get('motivo') or '')
