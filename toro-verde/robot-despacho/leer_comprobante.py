# Ronald 28-11: «automatizar al máximo: reconocer si el comprobante es de Nequi o Bancolombia, a dónde enviaron el dinero y el monto».
# Lee la FOTO del comprobante con IA de imágenes (OpenAI; el proxy pone la clave) y devuelve: banco, cuenta destino, a nombre de quién,
# monto, fecha y referencia. Compara la cuenta destino con NUESTRAS cuentas. No aprueba plata solo: deja todo leído para que el equipo
# responda «sí» (sin escribir valor ni banco). Uso: python3 -I leer_comprobante.py foto.jpg   →  imprime JSON
import json, sys, base64, re, urllib.request
# Nuestras cuentas (lo que el bot le da al cliente). Si se agrega otra cuenta o el Nequi, se pone aquí.
NUESTRAS = {'26100009202': 'Bancolombia Ahorros Comercializadora Del Rey', '3218940042': 'Nequi de Ronald'}
PROMPT = ("Eres un lector de comprobantes de pago colombianos (Nequi, Bancolombia, Daviplata, Davivienda, corresponsal, PSE). "
          "Lee la imagen y responde SOLO un JSON con estas claves: es_comprobante (true/false), banco (de qué app o banco salió: NEQUI, BANCOLOMBIA, "
          "DAVIPLATA, DAVIVIENDA, CORRESPONSAL u OTRO), cuenta_destino (solo dígitos de la cuenta o celular a donde se envió; '' si no se ve), "
          "titular_destino (nombre a quien se envió; '' si no se ve), monto (número entero en pesos, sin puntos), fecha (como aparece), "
          "referencia (número de comprobante o referencia; '' si no hay), fecha_iso (la fecha del pago como AAAA-MM-DD; '' si no se ve), estado (EXITOSO, PENDIENTE, RECHAZADO o NO_SE_VE), "
          "dudas (texto corto si algo se ve editado, borroso, recortado o raro; '' si nada). No inventes: si un dato no se ve, déjalo vacío. "
          "Pistas para el banco: la app Bancolombia dice «Transferencia exitosa» o «¡Transferencia exitosa!» con fondo blanco y amarillo/negro; Nequi es morada/rosada; "
          "un recibo de papel de tienda o Bancolombia a la mano es CORRESPONSAL.")
def leer(ruta, modelo='gpt-4o-mini'):
    # Ronald 9-12: «usa los modelos más económicos». Primero el mini (unas 16 veces más barato); si no ve monto ni referencia, se relee con gpt-4o.
    img = base64.b64encode(open(ruta, 'rb').read()).decode()
    body = {'model': modelo, 'temperature': 0, 'max_tokens': 300, 'response_format': {'type': 'json_object'},
            'messages': [{'role': 'user', 'content': [{'type': 'text', 'text': PROMPT},
                                                      {'type': 'image_url', 'image_url': {'url': 'data:image/jpeg;base64,' + img}}]}]}
    req = urllib.request.Request('https://api.openai.com/v1/chat/completions', method='POST', data=json.dumps(body).encode(),
                                 headers={'Authorization': 'Bearer x', 'Content-Type': 'application/json'})
    d = json.loads(json.loads(urllib.request.urlopen(req, timeout=90).read())['choices'][0]['message']['content'])
    try: d['monto'] = int(re.sub(r'\D', '', str(d.get('monto') or '')) or 0)
    except Exception: d['monto'] = 0
    cta = re.sub(r'\D', '', str(d.get('cuenta_destino') or ''))
    d['cuenta_nuestra'] = next((n for c, n in NUESTRAS.items() if cta and (c.endswith(cta[-4:]) if len(cta) < len(c) else cta.endswith(c))), '')
    # 17-12 (Ronald: «sé más experto reconociendo comprobantes»): si no se ve la cuenta pero el titular es nuestro, también cuenta como nuestra
    if not d['cuenta_nuestra'] and re.search(r'COMERCIALIZADORA\s+DEL\s+REY', str(d.get('titular_destino') or ''), re.I): d['cuenta_nuestra'] = 'Bancolombia Ahorros Comercializadora Del Rey (por el titular)'
    if modelo != 'gpt-4o' and d.get('es_comprobante') and not (d.get('monto') and (d.get('referencia') or d.get('cuenta_destino'))): return leer(ruta, 'gpt-4o')
    d['modelo'] = modelo
    return d
def linea(d):
    """Texto corto para el grupo de comprobantes."""
    if not d or not d.get('es_comprobante'): return '🔎 Leí la foto: no parece un comprobante de pago.'
    cta = d.get('cuenta_destino') or 'no se ve'
    dest = f"✅ a nuestra cuenta ({d['cuenta_nuestra']})" if d.get('cuenta_nuestra') else f"⚠️ cuenta {cta} — NO la reconozco como nuestra"
    t = (f"🔎 Leí el comprobante: *{d.get('banco') or '?'}* · ${d.get('monto', 0):,.0f} · {dest}".replace(',', '.') +
         (f" · a nombre de {d['titular_destino']}" if d.get('titular_destino') else '') +
         (f" · {d['fecha']}" if d.get('fecha') else '') + (f" · ref. {d['referencia']}" if d.get('referencia') else '') +
         (f" · estado {d['estado']}" if d.get('estado') and d['estado'] != 'EXITOSO' else ''))
    if d.get('dudas'): t += f"\n⚠️ Ojo: {d['dudas']}"
    return t
REFS = '/tmp/wa/comprobantes_refs.json'   # referencia → pedido: la misma foto no puede pagar dos pedidos distintos
def revisar(img, pedido):
    """Lee la foto y revisa que la referencia no se haya usado en OTRO pedido. Devuelve (lectura, texto para el grupo)."""
    import os
    try: d = leer(img)
    except Exception as e: return {}, '🔎 No pude leer la foto del comprobante (revísenla a ojo).'
    refs = json.load(open(REFS)) if os.path.exists(REFS) else {}
    r = re.sub(r'\W', '', str(d.get('referencia') or '')).upper()
    t = linea(d)
    # Ronald 1-12: «los comprobantes deben ser de días recientes, no pueden ser de días atrás; detectar comprobantes falsos».
    try:
        import datetime as _d
        f = _d.date.fromisoformat(str(d.get('fecha_iso') or '')[:10]); hoy = (_d.datetime.utcnow() - _d.timedelta(hours=5)).date()
        if (hoy - f).days > 3: d['viejo'] = str(f); t += f"\n🚨 COMPROBANTE VIEJO: es del {f.strftime('%d/%m/%Y')} ({(hoy - f).days} días). No aprobar sin revisar."
        elif f > hoy: d['viejo'] = str(f); t += f"\n🚨 La fecha del comprobante ({f.strftime('%d/%m/%Y')}) es FUTURA: posible comprobante falso."
    except Exception: pass
    if r and refs.get(r) and str(refs[r]) != str(pedido):
        d['repetido'] = str(refs[r]); t += f"\n🚨 ESTE COMPROBANTE YA SE USÓ en el pedido {refs[r]} (misma referencia {r}). No aprobar sin revisar."
    elif r: refs[r] = str(pedido); json.dump(refs, open(REFS, 'w'))
    return d, t
def aprobable(d, total=None):
    """True si la lectura sirve para aprobar con un «sí» sin escribir valor: cuenta nuestra, exitoso, sin dudas ni repetido."""
    return bool(d and d.get('es_comprobante') and d.get('cuenta_nuestra') and d.get('monto') and d.get('estado') in ('EXITOSO', '', None)
                and not d.get('dudas') and not d.get('repetido') and not d.get('viejo') and (not total or d['monto'] <= float(total) * 1.05))
if __name__ == '__main__':
    d = leer(sys.argv[1]); print(json.dumps(d, ensure_ascii=False)); print(linea(d))
