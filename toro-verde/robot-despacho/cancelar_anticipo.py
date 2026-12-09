# Ronald 8-12: «si un cliente tiene muchas devoluciones y dice "yo no voy a consignarles nada, ratas, ladrones, estafadores", en ese caso
# esperamos después de eso unas 6 horas y cancelamos la orden: cancelado por devoluciones (etiqueta). Si se le mandó el mensaje de
# devoluciones y lo dejaron en visto, o no confirmaron nada, o no consigna, nada positivo, entonces esperamos máximo 48 horas y se cancela».
# Mira /tmp/dropi/anticipos.json (clientes a los que pedir_anticipo.py les pidió anticipo). Solo pedidos que SIGUEN en PENDIENTE CONFIRMACION.
#   - Rechazo/insulto después del pedido de anticipo → cancela 6 h después de ese mensaje.
#   - Sin comprobante y sin nada positivo → cancela 48 h después de pedir el anticipo.
#   - Si mandó foto/comprobante o dijo que sí consigna → NO se cancela (lo ve el grupo de comprobantes).
# Uso: python3 -I cancelar_anticipo.py [--enviar]
import json, os, re, sys, time, subprocess, urllib.request, datetime
ENVIAR = '--enviar' in sys.argv
D = '/tmp/dropi'; LOG = f'{D}/cancelados_anticipo.json'
hechos = json.load(open(LOG)) if os.path.exists(LOG) else {}
ant = json.load(open(f'{D}/anticipos.json')) if os.path.exists(f'{D}/anticipos.json') else {}
try: K = open('/tmp/robot/lucidbot.key').read().strip()
except Exception: K = 'x'
NO = re.compile(r'no (voy|vamos|pienso) a (consignar|pagar|mandar|abonar|dar) (nada|ni un peso|anticipo|plata|dinero)|no (consigno|abono) nada|ni un peso|'
                r'\b(ratas?|ladr[oó]n(es)?|estafador(es|a|as)?|estafa|rateros?|sinverg[uü]enzas?|mentirosos?)\b|no les (consigno|pago|mando|doy) nada', re.I)
SI = re.compile(r'ya (consign|pagu|transfer|abon|envi)|te (mando|env[ií]o) (el )?(comprobante|pantallazo|la foto)|listo (ya )?consign|ahorita (consigno|pago|transfiero)|voy a consignar|ma[ñn]ana consigno', re.I)
estados = {}
for f in ('hoy30.json', 'hoy10.json', 'hoy7.json', 'hoy.json'):
    try:
        for o in json.load(open(f'{D}/{f}')): estados[str(o['id'])] = o['status']   # el archivo más nuevo manda
    except Exception: pass
def chat(c):
    t = json.loads(urllib.request.urlopen(urllib.request.Request(f'https://panel.lucidbot.co/api/contacts/{c}/messages?limit=40', headers={'X-ACCESS-TOKEN': K}), timeout=40).read())
    t = t.get('data', t) if isinstance(t, dict) else t; t = t if isinstance(t, str) else json.dumps(t, ensure_ascii=False)
    out = []
    for m in re.finditer(r'(?:^|\n)(Yo|Usuario) \((\d{4})-(\d{1,2})-(\d{1,2}) (\d{1,2}):(\d{2})([ap]m)\): (.*?)(?=\n(?:Yo|Usuario) \(\d{4}-|\Z)', t, re.S):
        q, y, mo, d, h, mi, ap, txt = m.groups(); h = int(h) % 12 + (12 if ap == 'pm' else 0)
        ts = datetime.datetime(int(y), int(mo), int(d), h, int(mi)).timestamp() + 5 * 3600   # hora Bogotá → UTC
        out.append((q, ts, txt.strip()))
    return out
def ia(msgs):
    conv = '\n'.join(f"{'Cliente' if q == 'Usuario' else 'Tienda'}: {t[:300]}" for q, _, t in msgs[-20:])
    pide = ('Eres Karen, de confirmaciones de una tienda colombiana que vende contra entrega. A este cliente, que ha devuelto muchos pedidos, '
            'se le pidió consignar un anticipo antes de despachar. Lee la conversación desde ese momento y decide como una persona con criterio: '
            'RECHAZO = deja claro que no va a consignar (se niega, insulta, dice que no confía, que solo paga al recibir y no acepta el anticipo); '
            'POSITIVO = va a pagar o ya pagó, manda o promete comprobante con intención real, o negocia de buena fe; '
            'NADA = no respondió, dejó en visto, respuestas vagas o sin relación. '
            'Responde SOLO JSON: {"decision": "RECHAZO|POSITIVO|NADA", "frase": "frase exacta del cliente que lo prueba", "por_que": "una línea"}.')
    try:
        req = urllib.request.Request('https://api.openai.com/v1/chat/completions', method='POST', headers={'Authorization': 'Bearer x', 'Content-Type': 'application/json'},
            data=json.dumps({'model': 'gpt-4o-mini', 'temperature': 0, 'response_format': {'type': 'json_object'},
                             'messages': [{'role': 'system', 'content': pide}, {'role': 'user', 'content': conv}]}).encode())
        return json.loads(json.loads(urllib.request.urlopen(req, timeout=60).read())['choices'][0]['message']['content'])
    except Exception: return None
ahora = time.time(); n = 0
for c, r in ant.items():
    pid = str(r.get('pedido')); env = float(r.get('enviado') or 0)
    if not pid or pid in hechos or not env: continue
    if estados.get(pid) != 'PENDIENTE CONFIRMACION': continue   # estado desconocido o ya movido: no se toca
    try: msgs = [m for m in chat(c) if m[1] >= env - 60]
    except Exception: continue
    usr = [m for m in msgs if m[0] == 'Usuario']
    if any('[Image]' in t or SI.search(t) for _, _, t in usr): continue          # mandó foto o dice que consigna: no se toca
    if any(re.search(r'contra ?entrega|al recibir|cuando llegue', t, re.I) for _, _, t in usr) and not any(NO.search(t) for _, _, t in usr): pass  # quiere pagar al recibir: sigue la regla de 48 h
    rech = [m for m in usr if NO.search(m[2])]
    # Ronald 8-12: «debes tener razonamiento, cerebro humano». Antes de cancelar, la IA lee la conversación completa desde que se
    # pidió el anticipo y decide como una persona: RECHAZO (no va a consignar / insulta), POSITIVO (va a pagar, mandó o promete
    # comprobante, sigue interesado de verdad) o NADA (visto, evasivas, sin respuesta). Si la IA falla, quedan las palabras exactas.
    juicio = ia(msgs) if (usr and (rech or ahora - env >= 48 * 3600)) else None
    if juicio and juicio.get('decision') == 'POSITIVO': continue
    if juicio and juicio.get('decision') == 'RECHAZO':
        rech = [m for m in usr if m[2][:40] in (juicio.get('frase') or '')] or usr[-1:]
    elif juicio and juicio.get('decision') == 'NADA': rech = []
    motivo, desde = None, None
    if rech:
        desde = rech[-1][1]
        if ahora - desde >= 6 * 3600: motivo = f'rechazó el anticipo («{rech[-1][2][:80]}»), 6 h después' + (f" · IA: {juicio.get('por_que', '')[:80]}" if juicio else '')
    elif ahora - env >= 48 * 3600:
        motivo = 'no consignó el anticipo ni respondió nada positivo en 48 h' + (f" · IA: {juicio.get('por_que', '')[:80]}" if juicio else '')
    if not motivo: continue
    print('CANCELAR', pid, r.get('nombre', ''), c, '·', motivo)
    if ENVIAR:
        out = subprocess.run(['node', 'cancelar_devol.js', pid, motivo], cwd=D, capture_output=True, text=True, timeout=200).stdout.strip()
        print('  ', out.splitlines()[-1] if out else 'sin respuesta')
        if 'CANCELADO_DEVOL' in out or 'NO_TOCO' in out: hechos[pid] = {'cuando': ahora, 'motivo': motivo, 'resultado': out[-80:]}
    n += 1
if ENVIAR: json.dump(hechos, open(LOG, 'w'), ensure_ascii=False, indent=1)
print('CANCELAR_ANTICIPO', n, 'ENVIADO' if ENVIAR else 'PRUEBA')
