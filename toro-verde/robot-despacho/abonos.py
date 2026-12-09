# Ronald 26-11: «si yo respondo por WhatsApp "confirmado", o "sí está el dinero", o "aprobado", o algo positivo, tú puedes
# despacharlo y registrarlo en el Excel de comprobantes» + «subir el comprobante según el mes» (Drive: Ingresos › Abonos de dinero › MES).
# Lee /tmp/wa/respuestas/*.json (respuestas en el grupo «Comprobantes de Pago CDR» que CITAN un comprobante del robot; whatsapp/wa_grupo.js).
# Vale la respuesta de Ronald, Karen o Leidy (Ronald 26-11: «yo confirmo o alguien del equipo»). Sin IA:
#   POSITIVA con valor («aprobado 50000», «sí llegó 269.000 nequi») → en Dropi: total = total − abono (si queda algo por cobrar),
#       estado PENDIENTE (confirmado) + etiqueta CONFIRMADO AGENTE; avisa en el grupo y deja el abono listo para el registro.
#   POSITIVA sin valor («sí», «confirmado», «ok», 👍) → usa el monto leído de la foto (Ronald 3-12); solo pregunta si no se leyó ningún monto.
#   Abono igual o mayor al total (pagó todo) → Ronald 8-12: el robot lo marca SIN RECAUDO en Dropi, lo confirma y lo etiqueta
#       (CONFIRMADO AGENTE + PEDIDO SIN RECAUDO). Si Dropi no deja, le avisa a Karen.
#   En los dos casos manda al grupo un pantallazo del pedido en Dropi (cliente, total, CON/SIN RECAUDO) — pantallazo_abono.js.
#   Aprueban Ronald o Leidy Solarte (Ronald 8-12: «Leidy también es encargada de confirmar comprobantes, hazle caso»), y Karen.
#   NEGATIVA («no ha llegado», «no está») → no despacha; lo anota y avisa en el grupo.
# El registro (fila en REGISTRO DE ABONOS 2026, hoja EL TORO, y la foto en la carpeta del mes) lo hace la vuelta de los :19
# con los conectores de Google, leyendo /tmp/wa/abonos_registro.json. Uso: python3 -I abonos.py [--enviar]
import json, os, re, sys, glob, time, datetime, subprocess
ENVIAR = '--enviar' in sys.argv
EQUIPO = {'3218940042': 'Ronald', '94502349988013': 'Ronald', '3234209080': 'Leidy', '3206357423': 'Karen'}  # Ronald 26-11: «yo confirmo o alguien del equipo»
W = '/tmp/wa'; D = '/tmp/dropi'; REG = f'{W}/abonos_registro.json'; HECHOS = f'{W}/abonos_hechos.json'
reg = json.load(open(REG)) if os.path.exists(REG) else []
hechos = json.load(open(HECHOS)) if os.path.exists(HECHOS) else {}
POS = re.compile(r'confirm|aprob|\bs[ií]+\b|\bok\b|listo|lleg[oó]|est[aá] (el |la )?(dinero|plata|pago)|recibid|correcto|despach|✅|👍|💯', re.I)
NEG = re.compile(r'\bno\b|falta|no ha llegado|no est[aá]|rechaz|nada', re.I)
BANCO = re.compile(r'nequi|bancolombia|daviplata|davivienda|efectivo|addi', re.I)
def monto(t):
    t2 = re.sub(r'(\d)[.,](\d{3})', r'\1\2', t)
    m = re.search(r'(\d+)\s*(mil|k)\b', t2, re.I)
    if m: return int(m.group(1)) * 1000
    ns = [int(x) for x in re.findall(r'\d{4,7}', t2)]
    ns = [n for n in ns if 1000 <= n < 3000000]
    return ns[0] if ns else None
def es_equipo(r):
    q = (r.get('quien_pn') or '') + ' ' + (r.get('quien') or '')
    for n, nom in EQUIPO.items():
        if n in q: return nom
    m = re.search(r'ronald|karen|leidy', r.get('nombre') or '', re.I)
    return m.group(0).title() if m else None
def al_grupo(texto, karen=False, imagen=''):
    if not ENVIAR: return
    os.makedirs(f'{W}/salida', exist_ok=True)
    j = {'grupo': 'Comprobantes de Pago', 'texto': texto, 'mencionar': ['573206357423'] if karen else []}
    if imagen and os.path.exists(imagen): j['imagen'] = imagen
    json.dump(j, open(f'{W}/salida/{int(time.time()*1000)}_abono.json', 'w'), ensure_ascii=False)
def node(*a, t=150):
    try: return subprocess.run(['node', *a], cwd=D, capture_output=True, text=True, timeout=t).stdout
    except Exception as e: return 'ERROR ' + str(e)[:60]
def pantallazo(pedido):
    # Ronald 8-12: «envías por el grupo un pantallazo del descuento donde se evidencien los datos del cliente y por cuánto está la orden dentro de Dropi».
    out = node('pantallazo_abono.js', str(pedido), t=200)
    m = re.search(r'PANTALLAZO (\S+)', out or '')
    return m.group(1) if m else ''
def pago(pedido):
    try: return json.loads((node('ver_pago.js', str(pedido)) or '').strip().splitlines()[-1])
    except Exception: return {}
def sin_recaudo(pedido):
    # Ronald 8-12: «si yo confirmo una consignación estás autorizado en: enviar sin recaudo si es abono completo ... y etiquetarlos».
    # Dropi: rate_type «SIN RECAUDO» + estado PENDIENTE (confirmado) + etiquetas CONFIRMADO AGENTE (93483) y PEDIDO SIN RECAUDO (44471).
    node('editar.js', str(pedido), json.dumps({'rate_type': 'SIN RECAUDO', 'status': 'PENDIENTE'}))
    ok = pago(pedido).get('rate_type') == 'SIN RECAUDO'
    open(f'{D}/uno_ids.txt', 'w').write(str(pedido))
    node('etiq_lote.js', f'{D}/uno_ids.txt', '93483')
    if ok: node('etiq_lote.js', f'{D}/uno_ids.txt', '44471')
    return ok

def descontar(pedido, cel, nuevo):
    # Ronald 6-12: «si son abonos, descuenta el dinero en Dropi de manera real, sin falla» + etiqueta ABONO DE DINERO (44420).
    # 1) Pedido aún sin confirmar: Dropi deja cambiar el total directo. 2) Ya confirmado: Dropi ignora el total → se edita el
    # precio en la pantalla (ui_editar3.js); Dropi crea un pedido NUEVO, que se busca por teléfono, se confirma y se etiqueta.
    out = node('editar.js', str(pedido), json.dumps({'total_order': nuevo, 'status': 'PENDIENTE'}))
    ok = 'AHORA PENDIENTE' in out and str(nuevo) in out.replace('.00', '')
    if not ok:
        node('ui_editar3.js', str(pedido), str(nuevo), '', 'guardar', t=400)
        try:
            subprocess.run(['node', 'hoy.js'], cwd=D, env={**os.environ, 'DIAS': '2', 'SALIDA': f'{D}/_abono_hoy.json'}, capture_output=True, timeout=400)
            cands = [o for o in json.load(open(f'{D}/_abono_hoy.json')) if str(o.get('phone')) == str(cel) and 'REEMPLAZ' not in str(o.get('status')) and 'CANCEL' not in str(o.get('status')) and int(o['id']) > int(pedido)]
        except Exception: cands = []
        if cands:
            pedido = max(int(o['id']) for o in cands)
            out = node('editar.js', str(pedido), json.dumps({'status': 'PENDIENTE'}))
            ok = 'AHORA PENDIENTE' in out and str(nuevo) in out.replace('.00', '')
    open(f'{D}/uno_ids.txt', 'w').write(str(pedido))
    node('etiq_lote.js', f'{D}/uno_ids.txt', '93483'); node('etiq_lote.js', f'{D}/uno_ids.txt', '44420')
    return pedido, ok

n = 0
for f in sorted(glob.glob(f'{W}/respuestas/*.json')):
    r = json.load(open(f)); ref = r.get('ref') or {}; texto = (r.get('texto') or '').strip()
    pedido = ref.get('pedido') or (re.search(r'Pedido Dropi:\s*(\d+)', ref.get('texto') or '') or [None, None])[1]
    cel = ref.get('cel') or (re.search(r'Celular:\s*(\d{10})', ref.get('texto') or '') or [None, None])[1]
    nombre = ref.get('nombre') or (re.search(r'Cliente:\s*([^\n]+)', ref.get('texto') or '') or [None, ''])[1]
    clave = os.path.basename(f)
    if clave in hechos: continue
    aprobo = es_equipo(r)
    if not pedido or not aprobo:
        hechos[clave] = 'ignorada (no es del equipo o sin pedido)'; continue
    if NEG.search(texto) and not re.search(r'no hay problema', texto, re.I):
        hechos[clave] = 'negativa'; al_grupo(f"❌ Anotado: el abono de {nombre} (pedido {pedido}) NO está. El pedido sigue frenado; no se despacha."); n += 1; continue
    if not POS.search(texto):
        hechos[clave] = 'no entendida'; continue
    v = monto(texto); banco = (BANCO.search(texto).group(0).upper() if BANCO.search(texto) else '')
    # Ronald 28-11: el robot ya leyó la foto (banco, cuenta destino, monto). Si la lectura es limpia y el equipo dice solo «sí», vale lo leído.
    lect = ref.get('lectura') or {}
    # Ronald 3-12: «debes entender cuándo es un abono y cuándo es pago total, y no preguntarme». Si el equipo dice «sí» (ya vio la foto y
    # la lectura en el grupo), vale el monto que leyó el robot: monto ≥ total → pago total (SIN RECAUDO); menor → abono que se descuenta.
    # Solo se pregunta cuando la foto no dejó leer ningún monto.
    if v is None and lect.get('monto') and not lect.get('repetido'):
        v = int(lect['monto']); banco = banco or (lect.get('banco') or '')
    if lect.get('repetido') and not re.search(r'aprob', texto, re.I):
        hechos[clave] = 'comprobante repetido sin aprobación explícita'; al_grupo(f"🚨 El comprobante de {nombre} (pedido {pedido}) ya se usó en el pedido {lect['repetido']}. Para despacharlo escriban «aprobado VALOR BANCO»."); n += 1; continue
    ver = node('reemplazo.js', 'ver', str(pedido))
    try: o = json.loads(ver.strip().splitlines()[-1])
    except Exception:
        # 8-12: tras un reinicio del servidor la sesión de Dropi se cae y el pedido no se lee. Se vuelve a entrar y se reintenta;
        # si aun así falla, NO se marca como hecho (se reintenta en la próxima vuelta) para no perder la aprobación de Ronald.
        node('entrar.js', t=200); ver = node('reemplazo.js', 'ver', str(pedido))
        try: o = json.loads(ver.strip().splitlines()[-1])
        except Exception: print('ABONO_REINTENTAR', pedido); continue
    total = int(float(o.get('total') or 0))
    if 'CANCEL' in str(o.get('status')):
        # Ronald 8-12: «cancelamos un pedido por muchas devoluciones, después el cliente vuelve y consigna: deberás volver a subir el
        # pedido restando el abono, con el id correcto, pero se monta desde Dropi, no desde Sales». Dropi no deja revivir un cancelado.
        # 1) Si el cliente ya tiene otro pedido activo más nuevo (alguien lo resubió), se descuenta ahí. 2) Si no, resubir.js crea uno
        # NUEVO copiando el cancelado (cliente, dirección, ciudad, transportadora, producto) con total − abono, y se confirma y etiqueta.
        hoy = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=5))
        va = v if v is not None else int(lect.get('monto') or 0)
        activo = None
        try:
            subprocess.run(['node', 'hoy.js'], cwd=D, env={**os.environ, 'DIAS': '5', 'SALIDA': f'{D}/_abono_hoy.json'}, capture_output=True, timeout=400)
            cs = [x for x in json.load(open(f'{D}/_abono_hoy.json')) if str(x.get('phone')) == str(cel) and int(x['id']) > int(pedido) and not re.search(r'CANCEL|REEMPLAZ|ENTREGADO|DEVOL', str(x.get('status')))]
            activo = max(cs, key=lambda x: int(x['id'])) if cs else None
        except Exception: pass
        nuevo_id, ok = None, False
        if not va:
            estado = 'pedido cancelado y sin valor del abono'
            al_grupo(f"⚠️ {aprobo} aprobó el pago de {nombre} (pedido {pedido}, CANCELADO), pero no pude leer el valor. Respóndeme citando el comprobante: «aprobado VALOR BANCO».")
        elif activo:
            if ENVIAR:
                nuevo_id, ok = descontar(activo['id'], cel, max(0, int(float(activo['total'])) - va))
            estado = f'cancelado; abono descontado en el pedido activo {nuevo_id}' if ok else 'ERROR al descontar en el pedido activo'
        elif ENVIAR:
            out = node('resubir.js', str(pedido), str(va), '--crear', t=200)
            m = re.search(r'NUEVO (\d+) ([\d.]+)', out or '')
            if m:
                nuevo_id = int(m.group(1)); ok = True
                node('editar.js', str(nuevo_id), json.dumps({'status': 'PENDIENTE'}))
                open(f'{D}/uno_ids.txt', 'w').write(str(nuevo_id))
                node('etiq_lote.js', f'{D}/uno_ids.txt', '93483'); node('etiq_lote.js', f'{D}/uno_ids.txt', '44420')
                if float(m.group(2)) == 0: node('etiq_lote.js', f'{D}/uno_ids.txt', '44471')
            estado = f'cancelado → resubido en Dropi: pedido nuevo {nuevo_id}' if ok else 'ERROR al resubir el pedido cancelado'
        else:
            estado = 'cancelado → se resubiría (prueba)'
        if va and ENVIAR:
            if ok:
                al_grupo(f"✅ {nombre} ({cel}): su pedido {pedido} estaba CANCELADO. Con el pago de ${va:,.0f} que aprobó {aprobo}, quedó en el pedido {nuevo_id}, confirmado en Dropi con el pago descontado. Etiquetas: CONFIRMADO AGENTE + ABONO DE DINERO. Pantallazo de Dropi 👇".replace(',', '.'), imagen=pantallazo(nuevo_id))
            else:
                al_grupo(f"⚠️ {aprobo} aprobó el pago de {nombre} (pedido {pedido}, CANCELADO), pero no pude subirlo de nuevo en Dropi. Karen: súbelo descontando ${va:,.0f}.".replace(',', '.'), karen=True)
        reg.append({'fecha': hoy.strftime('%d/%m/%Y'), 'mes': hoy.month, 'cliente': nombre, 'telefono': cel, 'pedido': nuevo_id or pedido, 'producto': '',
                    'abono': va, 'banco': banco or lect.get('banco', ''), 'motivo': 'A/ VOLUNTARIO', 'imagen': ref.get('imagen', ''), 'referencia': lect.get('referencia', ''), 'cuenta_destino': lect.get('cuenta_destino', ''), 'estado': estado, 'aprobo': aprobo, 'registrado': False})
        hechos[clave] = estado; n += 1; continue
    # Ronald 3-12: «si compró un galón, claro es el total; debes saberlo». La foto no dejó leer el monto pero el equipo dijo «sí»:
    # se toma como PAGO TOTAL del pedido (no se le pregunta a nadie). Si fue un abono, el equipo lo dice con «aprobado VALOR BANCO».
    if v is None and total:
        v = total
    # Ronald 8-12 (Fulvio, $160.500 de $169.000): «ojo, ese es sin recaudo, se le hizo un descuento» → si la aprobación dice
    # sin recaudo / pago completo / pagó todo / descuento, es PAGO TOTAL aunque el valor sea menor al total del pedido.
    if re.search(r'sin recaudo|pago (completo|total)|pag[oó] todo|completo|descuento', texto, re.I) and total:
        v = max(v or 0, total)
    if v is None:
        al_grupo(f"Ronald, ¿de cuánto fue el abono de {nombre} (pedido {pedido}, total ${total:,.0f})? Respóndeme citando el comprobante, por ejemplo: «aprobado 50000 nequi».".replace(',', '.'))
        hechos[clave] = 'falta valor'; n += 1; continue
    # Ronald 3-12: «si es un abono adicional porque el flete es muy alto, ese abono es ADICIONAL al total: si le pide 10.000 y el producto es
    # 269.000, ese será el valor en Dropi». Pedido que está en flete_abono.json → no se descuenta nada: se confirma con el total igual.
    _fa = json.load(open(f'{D}/flete_abono.json')) if os.path.exists(f'{D}/flete_abono.json') else {}
    if str(pedido) in _fa:
        if ENVIAR:
            out = node('editar.js', str(pedido), json.dumps({'status': 'PENDIENTE'}))
            open(f'{D}/uno_ids.txt', 'w').write(str(pedido)); node('etiq_lote.js', f'{D}/uno_ids.txt', '93483'); node('etiq_lote.js', f'{D}/uno_ids.txt', '44420')
            al_grupo(f"✅ {aprobo} aprobó el abono de flete de {nombre} (pedido {pedido}, ${v:,.0f}). Pedido CONFIRMADO por ${total:,.0f}: el cliente paga el producto completo al recibir.".replace(',', '.'))
        estado = f'abono de flete (adicional): pedido confirmado por {total}'
    elif v >= total:
        ok = sin_recaudo(pedido) if ENVIAR else True
        estado = 'pago completo: SIN RECAUDO (robot)' if ok else 'pago completo: Karen marca SIN RECAUDO'
        if ok:
            al_grupo(f"✅ {aprobo} aprobó el pago COMPLETO de {nombre} (pedido {pedido}, ${v:,.0f}). Pedido CONFIRMADO y marcado SIN RECAUDO en Dropi: el cliente no paga nada al recibir. Etiquetas: CONFIRMADO AGENTE + PEDIDO SIN RECAUDO. Pantallazo de Dropi 👇".replace(',', '.'), imagen=pantallazo(pedido) if ENVIAR else '')
        else:
            al_grupo(f"⚠️ {aprobo} aprobó el pago COMPLETO de {nombre} (pedido {pedido}, ${v:,.0f}), pero Dropi no me dejó cambiarlo a SIN RECAUDO. Karen: márcalo SIN RECAUDO y despáchalo.".replace(',', '.'), karen=True)
    else:
        nuevo = total - v
        if ENVIAR:
            pedido, ok = descontar(pedido, cel, nuevo)
        else: ok = True
        estado = 'despachado' if ok else 'ERROR al editar en Dropi'
        al_grupo((f"✅ Despachado: {nombre} (pedido {pedido}). Abono ${v:,.0f} descontado: el cliente paga ${nuevo:,.0f} al recibir. Etiquetas: CONFIRMADO AGENTE + ABONO DE DINERO. Pantallazo de Dropi 👇" if ok else
                  f"⚠️ No pude actualizar el pedido {pedido} en Dropi. Karen, revísalo: descontar ${v:,.0f} del total y confirmar.").replace(',', '.'), karen=not ok, imagen=pantallazo(pedido) if (ENVIAR and ok) else '')
    hoy = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=5))
    reg.append({'fecha': hoy.strftime('%d/%m/%Y'), 'mes': hoy.month, 'cliente': nombre, 'telefono': cel, 'pedido': pedido, 'producto': '',
                'abono': v, 'banco': banco, 'motivo': 'A/ VOLUNTARIO', 'imagen': ref.get('imagen', ''), 'referencia': lect.get('referencia', ''), 'cuenta_destino': lect.get('cuenta_destino', ''), 'estado': estado, 'aprobo': aprobo, 'registrado': False})
    hechos[clave] = estado; n += 1
if ENVIAR:
    json.dump(reg, open(REG, 'w'), ensure_ascii=False); json.dump(hechos, open(HECHOS, 'w'), ensure_ascii=False)
print('ABONOS procesadas', n, '| pendientes de registrar en Drive', sum(1 for x in reg if not x.get('registrado')), '|', 'ENVIADO' if ENVIAR else 'PRUEBA')
