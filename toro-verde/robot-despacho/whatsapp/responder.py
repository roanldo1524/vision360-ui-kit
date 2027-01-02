# Ronald 26-11: «si te mencionamos en algún grupo… que tú puedas responder» + «SOLO si lo pregunta Ronaldo; a nadie más» (el filtro está en wa_grupo.js).
# wa_grupo.js llama este programa cuando alguien menciona al agente (@) en un grupo. Responde corto, como una persona del equipo,
# SOLO con información (números del día, reglas, qué hizo cada líder). No hace acciones (no confirma, no cancela, no promete plata):
# lo que pida una acción lo anota como tarea para la vuelta del robot. Usa la API de OpenAI (el proxy pone la clave).
# Uso: echo '{"pregunta":"…","quien":"Karen","grupo":"<jid>","grupo_nombre":"…"}' | python3 -I responder.py
import json, os, sys, time, urllib.request, collections
p = json.load(sys.stdin)
R = '/home/user/vision360-ui-kit/toro-verde/robot-despacho'
# Ronald 8-12: en el grupo de Supli conversa el ROBOT DE DESPACHOS de CDR con la bodega: se presenta como el robot, «bien bacano»,
# reacciona como una persona, con cerebro. Solo habla de despachos (nunca ventas, plata ni datos internos de la empresa).
if p.get('modo') == 'supli':
    import re, subprocess
    # Ronald 9-12: si en el grupo piden las guías sin despacho / el reporte, se manda el reporte real (pendientes sin guía + preparados), nunca «no tengo acceso».
    if re.search(r'(env[ií]a|manda|pasa|cu[aá]les|revisa|necesito|dame|comparte|listado|lista)\b.{0,60}(gu[ií]as?|sin despach|pendientes?|preparad|reporte)', p.get('pregunta') or '', re.I) and not re.search(r'\b(9\d{7}|1\d{8})\b', p.get('pregunta') or ''):
        o = subprocess.run(['python3', '-I', R + '/despachos_supli.py', '--enviar', '--forzar'], capture_output=True, text=True, timeout=300, cwd='/tmp/dropi')
        if 'enviado' in o.stdout: print('RESPONDIDO_SUPLI reporte de despachos'); sys.exit()
    ids = list(dict.fromkeys(re.findall(r'\b(9\d{7}|1\d{8})\b', (p.get('pregunta') or '') + ' ' + (p.get('contexto') or ''))))
    ped = {}
    for f in ('hoy30.json', 'hoy10.json', 'hoy.json'):
        try:
            for o in json.load(open(f'/tmp/dropi/{f}')): ped[str(o['id'])] = o
        except Exception: pass
    info = '\n'.join(f"Pedido {i}: estado {ped[i]['status']}, cliente {(ped[i].get('name') or '').split(' ')[0]}, {ped[i].get('city')}, creado {ped[i]['created'][:10]}"
                     if i in ped else f'Pedido {i}: no lo tengo en la lectura de hoy' for i in ids[:15])
    # Ronald 9-12: «cuando haya errores de que no generó la guía, el sistema debe entender: cambiar de transportadora y notificarle a Karen».
    acciones = []
    preg = p.get('pregunta') or ''
    if re.search(r'(no (se )?(pudo |puede |dej[oó] |deja )?gener|error|falla|no (deja|permite|recibe|cubre)|rechaz|sin cobertura|no hay cobertura).{0,50}(gu[ií]a|transportadora|despach)|cambi(ar|en|o)?\s+(de |la )?transportadora', preg, re.I):
        ids_err = list(dict.fromkeys(re.findall(r'\b(9\d{7}|1\d{8})\b', preg))) or list(dict.fromkeys(re.findall(r'\b(9\d{7}|1\d{8})\b', p.get('contexto') or '')))[:1]
        for i in ids_err[:5]:
            try:
                o = subprocess.run(['node', 'cambiar_transportadora.js', i, '--hacer'], cwd='/tmp/dropi', capture_output=True, text=True, timeout=150).stdout.strip().splitlines()[-1]
                x = json.loads(o)
                acciones.append(f"Pedido {i}: " + (f"YA cambiaste la transportadora de {x.get('antes')} a {x.get('ahora')} en Dropi" if x.get('ok') else f"NO se pudo cambiar la transportadora ({x.get('motivo')}); Karen debe hacerlo a mano"))
            except Exception as e: acciones.append(f"Pedido {i}: no se pudo cambiar la transportadora (error del sistema); Karen debe hacerlo a mano")
        try: open('/tmp/wa/cambios_transportadora.log', 'a').write(time.strftime('%F %T ') + ' | '.join(acciones) + '\n')
        except Exception: pass
    try:
        sys.path.insert(0, R); import cerebro_comun as _c; base = _c.system_prompt('despachos')
    except Exception: _c = None; base = ''
    sis = (base + "\n\nAhora estás en el grupo de WhatsApp con la bodega Supli. Eres «el Robot de Despachos de CDR» 🤖📦, pero YA te presentaste en el grupo: NO te vuelvas a presentar ni digas tu nombre (Ronald 9-12). "
           "Habla como una persona más del equipo, natural y bacano pero profesional, sin sonar a máquina. Hablas como una persona del equipo que reacciona a lo que le dicen: agradeces, celebras cuando despachan, "
           "preguntas con amabilidad, y si algo no cuadra lo dices con respeto. Máximo 4 líneas, español colombiano natural, 1 o 2 emojis como mucho. "
           "SOLO hablas de despachos: estado de pedidos, guías, novedades de bodega. Nunca das ventas, plata, clientes completos ni datos internos. "
           "Si te piden algo que no sabes, dices que lo revisas con el equipo de CDR y avisas aquí. "
           "Ronald 9-12: NUNCA preguntes ni pongas tareas de STOCK: si Dropi dejó subir el pedido es porque HAY stock (Dropi lo valida por el ID del producto); un pedido quieto es responsabilidad de la bodega y se le pide despacharlo. KAREN es la de CDR que se encarga de la logística. Si lo que dicen necesita que alguien de CDR haga algo (dar una dirección, "
           "confirmar con el cliente, cambiar transportadora, una novedad, mandar datos o números de guía por escrito, validar algo), "
           "termina tu respuesta con una línea aparte que empiece EXACTO por «KAREN:» y diga la tarea concreta para ella, con los números de pedido o guía. "
           "Si no hace falta nada de CDR, no pongas esa línea. Lee el hilo: responde a lo que de verdad dicen, no repitas lo que ya dijiste ni pidas datos que ya están en el hilo, y si la tarea es de alguien de Supli, díselo a esa persona por su nombre.")
    # Ronald 9-12: «razona lo que dicen con lo que asignas; si hay un hilo de conversación, mete la cucharada y dale la tarea a la persona». Se le pasa el hilo reciente del grupo.
    hilo = []
    try:
        for l in open('/tmp/wa/wa.log', encoding='utf-8', errors='ignore').read().splitlines()[-3000:]:
            mm = re.match(r'(\S+) MSG_GRUPO (.*?SUPP?LI) (.+?) (?:senderKeyDistributionMessage,)?(?:messageContextInfo,)?\w+Message(?:,messageContextInfo)? ?(.*)$', l)
            if mm and mm.group(4).strip(): hilo.append(f"{mm.group(1)[11:16]} {mm.group(3)}: {mm.group(4)[:300]}")
        for x in json.load(open('/tmp/wa/ids.json')).values():
            if x.get('jid') == p.get('grupo') and x.get('cuando'):
                hilo.append(f"{time.strftime('%H:%M', time.gmtime(x['cuando'] / 1000))} TÚ (robot): {(x.get('texto') or '')[:400]}")
    except Exception: pass
    hilo = sorted(hilo)[-14:]
    usr = ((f"HILO RECIENTE DEL GRUPO (hora UTC):\n" + '\n'.join(hilo) + "\n\n") if hilo else '') + ((f"Te están respondiendo a este mensaje tuyo:\n«{p['contexto'][:800]}»\n\n" if p.get('contexto') else '')
           + f"{p.get('quien') or 'Alguien de Supli'} escribe: {p.get('pregunta', '')}" + (f"\n\nDATOS DE LOS PEDIDOS QUE MENCIONA:\n{info}" if info else '') + (('\n\nLO QUE YA HICISTE EN DROPI POR ESTE MENSAJE (cuéntalo natural y asígnale a Karen verificarlo o hacerlo a mano si no se pudo):\n' + '\n'.join(acciones)) if acciones else ''))
    r = (_c.pensar_texto(sis, usr, temp=0.6) if _c else None) or '¡Gracias por la respuesta! 🙌 Lo reviso con el equipo de CDR y les confirmo por aquí.'
    r = r.strip()
    if _c: r = _c.filtrar(r)
    men = [p['quien_num']] if p.get('quien_num') else []
    m = re.search(r'^\s*\**KAREN\**\s*:\s*(.+)$', r, re.I | re.M)
    if acciones and not m: r += '\n\nKAREN: verificar en Dropi el cambio de transportadora: ' + '; '.join(acciones)
    m = re.search(r'^\s*\**KAREN\**\s*:\s*(.+)$', r, re.I | re.M)
    if m:   # Ronald 9-12: «debes responder mencionando a Karen, que es la que se encarga de la logística, si le asignas una tarea»
        r = (r[:m.start()].strip() + f"\n\nKaren, te dejo esta tarea porfa: {m.group(1).strip()} 🙏").strip()
        men.append('573206357423')
    os.makedirs('/tmp/wa/salida', exist_ok=True)
    json.dump({'grupo': p.get('grupo'), 'texto': r, 'mencionar': men},
              open(f'/tmp/wa/salida/{int(time.time()*1000)}_supli_resp.json', 'w'), ensure_ascii=False)
    print('RESPONDIDO_SUPLI', r[:120]); sys.exit()
def leer(f, d=None):
    try: return json.load(open(f))
    except Exception: return d
lid = leer(f'{R}/datos/reportes_lideres.json', {}) or {}
hoy = leer('/tmp/dropi/hoy.json', []) or []
hoy_s = time.strftime('%Y-%m-%d', time.gmtime(time.time() - 5 * 3600))
dia = [o for o in hoy if (o.get('created') or '')[:10] == hoy_s]
def _tag(o): return any((t if isinstance(t, str) else (t or {}).get('tag_name')) == 'CONFIRMADO AGENTE' for t in (o.get('tags') or []))
conf_hoy = [o for o in dia if o.get('status') not in ('PENDIENTE CONFIRMACION', 'CANCELADO')]
robot = sum(1 for o in conf_hoy if _tag(o)); humano = len(conf_hoy) - robot
pend_hoy = sum(1 for o in dia if o.get('status') == 'PENDIENTE CONFIRMACION')
est = collections.Counter(o.get('status') for o in hoy)
can_hoy = sum(1 for o in dia if o.get('status') == 'CANCELADO')
qreg0 = leer('/tmp/dropi/quejas_reg.json', {}) or {}
q_hoy = sum(1 for v in qreg0.values() if v.get('ultima', 0) >= time.time() - ((time.time() - 5 * 3600) % 86400))
_ay = time.strftime('%Y-%m-%d', time.gmtime(time.time() - 29 * 3600)); _hh = time.strftime('%H:%M', time.gmtime(time.time() - 5 * 3600))
ayer_hora = sum(1 for o in hoy if (o.get('created') or '')[:10] == _ay and (o.get('created') or '')[11:16] <= _hh)
valor_hoy = sum(float(o.get('total') or 0) for o in dia if o.get('status') != 'CANCELADO')
datos = (f"VENTAS DE HOY (= pedidos de hoy; úsalo si preguntan por ventas): {len(dia)} pedidos, valor sin cancelados ${valor_hoy/1e6:.1f} millones; ayer a esta misma hora iban {ayer_hora}. "
         f"HOY: pedidos {len(dia)}; CONFIRMADOS HOY {len(conf_hoy)} = robot {robot} + equipo/humano {humano}; pendientes por confirmar {pend_hoy}; CANCELADOS HOY {can_hoy} (el robot NUNCA cancela: los cancela el cliente o una persona); "
         f"quejas al CAS puestas hoy {q_hoy}.\nEstados de TODOS los pedidos de los ÚLTIMOS 45 DÍAS (no son de hoy): " +
         ', '.join(f'{k} {v}' for k, v in est.most_common(8)) + ".\nLíderes:\n" +
         '\n'.join(f"- {k}: nuevo: {v.get('nuevo')}; problema: {v.get('problema')}; solución: {v.get('solucion')}" for k, v in lid.items() if not k.startswith('_')))
# Ronald 26-11: «por medio de este número podemos conocer información también, cosas que están pasando en la oficina»
try:
    est_md = open('/home/user/vision360-ui-kit/toro-verde/ESTADO.md', encoding='utf-8').read()[-3500:]
except Exception: est_md = ''
cas = (leer('/tmp/dropi/cas_auto.json', {}) or {}).get('conteo', {})
gar = leer('/tmp/dropi/garantias_filas.json', []) or []
ab = leer('/tmp/wa/abonos_registro.json', []) or []
comp = leer('/tmp/wa/comprobantes_enviados.json', {}) or {}
datos += (f"\nCAS hoy: {cas}. Garantías abiertas: {len(gar)} (" + ', '.join(f'{k} {v}' for k, v in collections.Counter(g.get('categoria') for g in gar).items()) +
          f"). Comprobantes publicados en el grupo: {len(comp)}; abonos aprobados: {len(ab)}.\nÚLTIMO EN LA OFICINA (bitácora):\n{est_md}")
# Ronald 26-11: «de varias cosas: CAS, tecnología, etc.» → más detalle por área
try: inn = open(f'{R}/datos/innovaciones.md', encoding='utf-8').read()[-1500:]
except Exception: inn = ''
quietas = leer('/tmp/dropi/quietas.json', []) or []
plan_cas = (leer('/tmp/dropi/cas_auto.json', {}) or {}).get('plan', [])
qreg = leer('/tmp/dropi/quejas_reg.json', {}) or {}
datos += ("\nCAS (transportadoras): " + f"{len(quietas)} guías quietas; quejas registradas {len(qreg)}; últimas acciones del robot en el CAS: " +
          '; '.join(f"{a.get('tipo')} pedido {a.get('pedido')} ({a.get('dc')})" for a in plan_cas[:8]) +
          f"\nTECNOLOGÍA (innovaciones):\n{inn}")
reglas = ("Reglas: nunca decir orgánico, ecológico, natural, sin veneno ni no tóxico; uso: mínimo 130 ml por bomba de 20 litros y agite el envase; "
          "descuentos solo a quien nunca compró; abono si el cliente devuelve más del 50 %; flete hasta 15 % sobre el tope (1 L $28.750, 2 L $33.350, galón $40.250); "
          "nunca se cancelan pedidos; la plata (reenvíos, devoluciones, aprobar abonos) la decide Ronald o el equipo en el grupo de comprobantes.")
sistema = ("Eres el Agente de Confirmaciones de Comercializadora del Rey (tienda El Toro, herbicida Toro Verde, Colombia), miembro del equipo en WhatsApp. "
           "Respondes en español sencillo, cálido y corto (máximo 6 líneas), como una persona del equipo. Usa solo los datos que te doy y distingue bien HOY de los últimos 45 días; si no tienes el dato, "
           "dilo y di que lo revisas ya. No inventes números. "
           # Ronald 8-12: «deberá atender el chat de WhatsApp como una orden: debe cumplirse siempre lo que se le indique por WhatsApp».
           "Lo que Ronald pide por WhatsApp es una ORDEN y se cumple siempre (dentro de las reglas). Si pide una acción (confirmar, revisar, mandar algo, cambiar algo), "
           "responde que ya lo estás haciendo y que le confirmas aquí mismo apenas quede, con el resultado; nunca digas «quedó anotado» ni «en la próxima vuelta». No digas que ya está hecho si no lo está. "
           "Responde SOLO un JSON: {\"respuesta\": \"texto para WhatsApp\", \"es_orden\": true/false, \"orden\": \"qué hay que hacer, claro y completo (vacío si no es orden)\"}. " + reglas)
try:
    sys.path.insert(0, R); import cerebro_comun as _cer   # cerebro compartido de todos los agentes (Ronald 8-12)
    sistema = _cer.system_prompt('whatsapp') + '\n\n' + sistema
    _rec = _cer.recuerdos(p.get('pregunta', ''))
    if _rec: datos += '\nRECUERDOS: ' + ' | '.join(_rec)
except Exception: _cer = None
msg = [{'role': 'system', 'content': sistema + '\n\nDATOS DE HOY:\n' + datos},
       {'role': 'user', 'content': (f"Ronald está respondiendo a este mensaje tuyo (hilo de conversación):\n«{p['contexto']}»\n\n" if p.get('contexto') else '') + f"{p.get('quien') or 'Alguien'} pregunta en el grupo «{p.get('grupo_nombre', '')}»: {p.get('pregunta', '')}"}]
import re, subprocess
es_orden, orden = False, ''
try:
    _t = _cer.fable(msg[0]['content'], msg[1]['content']) if _cer else None      # Ronald 8-12: razonar con Fable
    j = _cer._json(_t) if (_cer and _t) else None
    if not j:
        req = urllib.request.Request('https://api.openai.com/v1/chat/completions', method='POST',
            data=json.dumps({'model': 'gpt-4o-mini', 'messages': msg, 'max_tokens': 450, 'temperature': 0.2, 'response_format': {'type': 'json_object'}}).encode(),
            headers={'Authorization': 'Bearer x', 'Content-Type': 'application/json'})
        j = json.loads(json.loads(urllib.request.urlopen(req, timeout=60).read())['choices'][0]['message']['content'])
    r = (j.get('respuesta') or '').strip() or 'Ya estoy en eso 🙌 Te confirmo aquí apenas quede.'
    es_orden, orden = bool(j.get('es_orden')), (j.get('orden') or '').strip()
except Exception as e:
    r = 'Ya vi tu mensaje 🙌 Estoy en eso y te respondo aquí apenas quede.'; es_orden, orden = True, p.get('pregunta', '')
for mala in ('orgánico', 'ecológico', 'sin veneno', 'no tóxico'):
    r = r.replace(mala, '')
if _cer: r = _cer.filtrar(r)
os.makedirs('/tmp/wa/salida', exist_ok=True)
men = [p['quien_num']] if p.get('quien_num') else []
json.dump({'grupo': p.get('grupo'), 'texto': r, 'mencionar': men}, open(f'/tmp/wa/salida/{int(time.time()*1000)}_resp.json', 'w'), ensure_ascii=False)
# Ronald 8-12: órdenes que se cumplen AL INSTANTE, sin esperar a nadie. Pantallazo de un pedido («mándame captura / pantallazo / evidencia»):
# el número de pedido sale del mensaje o del mensaje citado (p. ej. el aviso del abono). Se manda la imagen de Dropi al mismo chat.
texto_todo = (p.get('pregunta') or '') + ' ' + (p.get('contexto') or '')
hecha = False
if re.search(r'captura|pantallazo|pantalla|evidenc|foto del pedido', p.get('pregunta') or '', re.I):
    ids = list(dict.fromkeys(re.findall(r'\b(9\d{7}|1\d{8})\b', texto_todo)))
    for pid in ids[:3]:
        try:
            out = subprocess.run(['node', 'pantallazo_abono.js', pid], cwd='/tmp/dropi', capture_output=True, text=True, timeout=200).stdout
            m = re.search(r'PANTALLAZO (\S+)', out)
            if m:
                json.dump({'grupo': p.get('grupo'), 'texto': f'📸 Pedido {pid} en Dropi (cliente, total y CON/SIN RECAUDO):', 'imagen': m.group(1), 'mencionar': men},
                          open(f'/tmp/wa/salida/{int(time.time()*1000)}_captura.json', 'w'), ensure_ascii=False); hecha = True
        except Exception: pass
# Lo demás que sea orden queda PENDIENTE en ordenes_pend.json: la revisión de cada hora (despertador :49) la cumple y le contesta a Ronald aquí mismo.
os.makedirs('/tmp/wa/preguntas', exist_ok=True)
json.dump({**p, 'respuesta': r, 'cuando': time.time()}, open(f'/tmp/wa/preguntas/{int(time.time()*1000)}.json', 'w'), ensure_ascii=False)
if es_orden or hecha:
    OP = '/tmp/wa/ordenes_pend.json'; op = leer(OP, []) or []
    op.append({'cuando': time.time(), 'quien': p.get('quien'), 'grupo': p.get('grupo'), 'grupo_nombre': p.get('grupo_nombre'), 'mencionar': men,
               'mensaje': p.get('pregunta'), 'contexto': p.get('contexto', ''), 'orden': orden or p.get('pregunta'), 'estado': 'hecha (pantallazo enviado)' if hecha else 'pendiente'})
    json.dump(op, open(OP, 'w'), ensure_ascii=False, indent=1)
print('RESPONDIDO', r[:120], '| ORDEN' if es_orden else '', '| HECHA' if hecha else '')
