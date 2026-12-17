# Ronald 24-11: «notificas mucho por WhatsApp; solo al abrir el día y a las 9 de la noche un reporte: cuántos confirmaste,
# cuántos confirmó el humano, novedades resueltas, tickets puestos, y ya». Karen revisa por etiquetas en Dropi.
# Uso: python3 -I reporte.py manana|noche   (mañana = cómo cerró ayer; noche = cómo va hoy hasta las 9 p. m.)
import subprocess, json, os, sys, time, datetime, subprocess, urllib.request, urllib.parse
BOG = datetime.timezone(datetime.timedelta(hours=-5)); ahora = datetime.datetime.now(BOG)
modo = sys.argv[1] if len(sys.argv) > 1 else 'noche'
hoy0 = ahora.replace(hour=0, minute=0, second=0, microsecond=0)
desde, hasta = (hoy0 - datetime.timedelta(days=1), hoy0) if modo == 'manana' else (hoy0, ahora)
z = lambda d: d.astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
out = subprocess.run(['node', 'reporte_datos.js'], cwd='/tmp/dropi', env={**os.environ, 'DESDE': z(desde), 'HASTA': z(hasta)}, capture_output=True, text=True, timeout=2700).stdout
if 'SESION_DROPI_CAIDA' in out or not os.path.exists('/tmp/dropi/reporte_datos.json'): print('SESION_DROPI_CAIDA'); raise SystemExit(1)
r = json.load(open('/tmp/dropi/reporte_datos.json'))
def reg(f):
    for p in (f'/tmp/dropi/{f}', f'/home/user/vision360-ui-kit/toro-verde/robot-despacho/datos/{f}'):
        if os.path.exists(p): return json.load(open(p))
    return {}
a, b = desde.timestamp(), hasta.timestamp()
q = [v for v in reg('quejas_reg.json').values() if a <= v.get('ultima', 0) < b]
dv = [v for v in reg('devol_reg.json').values() if a <= v.get('fecha', 0) < b and v.get('ticket')]  # sin ticket = no se reclamó
tk = sorted({v.get('ticket') for v in dv if v.get('ticket')})
conf = r['conf_robot'] + r['conf_humano']; pct = round(100 * r['conf_robot'] / conf) if conf else 0
dia = 'ayer' if modo == 'manana' else 'hoy'
# Ronald 29-11: «tienes que mandar cuántas ventas subieron reales, cuántas confirmaste, no solamente lo que tú confirmaste:
# necesito saber cómo está la operación». → primero las VENTAS (Lucid = lo que el cliente pidió; Dropi = lo que llegó), después la confirmación total.
def ventas_lucid():
    """Pedidos que los clientes hicieron en el chat (embudo 705299), un pedido por cliente, con su valor del resumen."""
    import re, urllib.error
    def g(p):
        for i in range(5):
            try:
                x = json.loads(urllib.request.urlopen(urllib.request.Request('https://panel.lucidbot.co/api' + p, headers={'X-ACCESS-TOKEN': 'x'}), timeout=60).read())
                time.sleep(0.25); return x.get('data', x) if isinstance(x, dict) else x
            except urllib.error.HTTPError as e:
                if e.code != 429: return []
                time.sleep(10 * (i + 1))
        return []
    ua, ub = desde.astimezone(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M:%S'), hasta.astimezone(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M:%S')
    ops = {}
    for off in range(0, 20000, 100):   # Lucid no las entrega en orden: se leen todas
        lote = g(f'/pipelines/705299/opportunities?limit=100&offset={off}') or []
        for o in lote:
            if ua <= o.get('created_at', '') < ub: ops[o.get('contact_id')] = o
        if len(lote) < 100: break
    etapas, valor = {}, 0
    for c, o in ops.items():
        e = (o.get('stage') or {}).get('name', '?'); etapas[e] = etapas.get(e, 0) + 1
        if e == 'Pendiente por confirmar': continue   # el cliente aún no aceptó: no se suma como venta
        for f in g(f'/contacts/{c}/custom_fields') or []:
            if str(f.get('id')) == '880500':
                m = re.search(r'Valor total:\s*([\d.]+)', str(f.get('value'))); valor += int(float(m.group(1))) if m else 0
    return len(ops), etapas, valor
try: v_n, v_et, v_val = ventas_lucid()
except Exception as e: v_n, v_et, v_val = 0, {}, 0; print('VENTAS_LUCID error', str(e)[:80])
v_ok = v_n - v_et.get('Pendiente por confirmar', 0)
dropi = json.load(open('/tmp/dropi/hoy.json')) if os.path.exists('/tmp/dropi/hoy.json') else []
dd = [o for o in dropi if desde.strftime('%Y-%m-%dT%H:%M') <= (o.get('created') or '')[:16] < hasta.strftime('%Y-%m-%dT%H:%M')]
d_val = sum(float(o.get('total') or 0) for o in dd if o.get('status') != 'CANCELADO'); d_can = sum(1 for o in dd if o.get('status') == 'CANCELADO')
try: rep = json.load(open('/tmp/dropi/alarma_subida.json')) if time.time() - os.path.getmtime('/tmp/dropi/alarma_subida.json') < 2 * 3600 else {}  # 16-12: una alarma de hace horas ya no vale (salió «68 sin llegar a Dropi» falso)
except Exception: rep = {}
mill = lambda x: f"${x/1e6:.1f} M"
t = (f"{'☀️ Buenos días' if modo == 'manana' else '🌙 Cierre del día'} · Toro Verde\n"
     f"🛒 Ventas {dia} (chat Lucid): {v_ok} pedidos aceptados por el cliente · {mill(v_val)}" + (f" · {v_et.get('Pendiente por confirmar')} sin aceptar aún" if v_et.get('Pendiente por confirmar') else '') + "\n"
     f"📦 Llegaron a Dropi {dia}: {len(dd)} pedidos · {mill(d_val)}" + (f" · cancelados {d_can}" if d_can else '')
     + (f" · ⚠️ {rep['represados']} en Lucid sin llegar a Dropi desde las {rep['ultimo_dropi_bogota'][6:]}" if rep.get('alarma') else '') + "\n"
     f"✅ Confirmados {dia} (todos): {conf} → robot {r['conf_robot']} de {len(dd)} que llegaron ({round(100*r['conf_robot']/len(dd)) if dd else 0} %) · equipo {r['conf_humano']}\n"
     f"🔧 Novedades resueltas {dia}: {r['nov_sol']} · abiertas ahora: {r['nov_abiertas']}\n"
     f"📨 Tickets puestos {dia}: {len(q)} quejas a transportadoras (CAS)"
     + (f" · {len(dv)} devoluciones injustificadas (ticket {', '.join('#' + x for x in tk)})" if dv else '') + "\n"
     f"🏷️ En REVISAR HUMANO ahora: {r['en_revision']} de {r['pendientes']} pendientes por confirmar")
print(t)
if '--enviar' not in sys.argv: raise SystemExit
# Ronald 26-11: «también puedes enviar reportes por el grupo desde ese número, ejemplo en el ESTRATÉGICO: cosas que hiciste, notables, etc.;
# el reporte diario de finalizar el día». → en modo noche, un reporte completo al grupo «ESTRATEGICO CDR» por el WhatsApp del equipo (whatsapp/wa_grupo.js).
if modo == 'noche' and os.path.exists('/tmp/wa/auth/creds.json'):
    try:
        lid = reg('reportes_lideres.json')
        cas = (json.load(open('/tmp/dropi/cas_auto.json')) if os.path.exists('/tmp/dropi/cas_auto.json') else {}).get('conteo', {})
        ab = json.load(open('/tmp/wa/abonos_registro.json')) if os.path.exists('/tmp/wa/abonos_registro.json') else []
        ab_hoy = [x for x in ab if x.get('fecha') == ahora.strftime('%d/%m/%Y')]
        # Ronald 27-11: «el reporte siempre es DEL DÍA: las cosas que dices y lo de los agentes». Todo lo de abajo es de hoy:
        # ventas, confirmación, CAS, garantías, abonos, lo que necesita una persona y SOLO los agentes que hicieron algo nuevo hoy.
        # Ronald 1-12: el cierre se arma con una lectura FRESCA de Dropi (antes salía «Llegaron a Dropi: 0» por un archivo viejo)
        try: subprocess.run('cd /tmp/dropi && DIAS=8 SALIDA=/tmp/dropi/hoy_reporte.json timeout 600 node hoy.js', shell=True, capture_output=True)
        except Exception: pass
        _f = '/tmp/dropi/hoy_reporte.json' if os.path.exists('/tmp/dropi/hoy_reporte.json') else '/tmp/dropi/hoy.json'
        hoyj = json.load(open(_f)) if os.path.exists(_f) else []
        d0, d1 = ahora.strftime('%Y-%m-%d'), (ahora - datetime.timedelta(days=1)).strftime('%Y-%m-%d')
        ped = [o for o in hoyj if (o.get('created') or '')[:10] == d0]
        ayer = sum(1 for o in hoyj if (o.get('created') or '')[:10] == d1 and (o.get('created') or '')[11:16] <= ahora.strftime('%H:%M'))
        valor = sum(float(o.get('total') or 0) for o in ped if o.get('status') != 'CANCELADO')
        canc = sum(1 for o in ped if o.get('status') == 'CANCELADO')
        gar = {}
        for x in (reg('garantias_filas.json') or []): gar[x.get('categoria')] = gar.get(x.get('categoria'), 0) + 1
        pend = {str(o['id']): o for o in hoyj if o.get('status') == 'PENDIENTE CONFIRMACION'}
        persona = [(pend[i], m) for i, m in (reg('vetos.json') or {}).items() if i in pend]
        # Ronald 29-11: «que sea fácil, directo y simple»: ventas reales, lo que no llegó, confirmados de todos, y lo que necesita una persona.
        # Ronald 1-12: «solo reportes al finalizar la noche, al grupo y a mí, a las 9 p. m.: ventas reales de ese día que entraron, cuántos
        # confirmó usted y el humano, cuántos se cancelaron, porcentaje de cancelaciones, si están entrando novedades; corto y directo».
        # Ronald 3-12: «ventas reales del día, nada de ventas repetidas; algo que nos sirva para tomar decisiones». Se cuenta UNA venta por
        # cliente: fuera los cancelados/reemplazados/rechazados, fuera el pedido repetido (mismo celular, o mismo nombre y ciudad, con otro
        # pedido vivo de los últimos 7 días) y aparte los represados de Black Friday que se subieron hoy pero se vendieron otro día.
        import re as _re, unicodedata as _ud
        _n = lambda s_: ' '.join(_re.sub(r'[^a-z ]', '', _ud.normalize('NFD', (s_ or '').lower()).encode('ascii', 'ignore').decode()).split()[:3]) if len((s_ or '').split()) >= 3 else ''  # 3 palabras: «Juan Carlos» solo no basta
        _muerto = lambda o: (o.get('status') or '') in ('CANCELADO', 'REEMPLAZADA', 'RECHAZADO')
        _bf = set()
        try: _bf = {str(x)[-10:] for x in json.load(open('/home/user/vision360-ui-kit/toro-verde/robot-despacho/datos/bf_sabado_domingo.json'))}
        except Exception: pass
        _vivos = sorted([o for o in hoyj if not _muerto(o)], key=lambda o: o.get('created') or '')
        _vistos_t, _vistos_n, rep_n, bf_n, reales_l = set(), set(), 0, 0, []
        for o in _vivos:
            t_, k_ = str(o.get('phone') or '')[-10:], (_n(o.get('name')), (o.get('city') or '').upper())
            es_hoy = (o.get('created') or '')[:10] == d0
            if es_hoy:
                if t_ in _vistos_t or (k_[0] and k_ in _vistos_n): rep_n += 1
                elif t_ in _bf and float(o.get('total') or 0) in (149900, 239900, 899900, 479800): bf_n += 1
                else: reales_l.append(o)
            # un pedido ya ENTREGADO o devuelto no hace «repetido» al nuevo: ese cliente volvió a comprar (Ronald 30-11: esos no se tocan)
            if not _re.search(r'ENTREGADO|DEVOLUCION|DEVUELTO|INDEMNIZ', o.get('status') or ''): _vistos_t.add(t_); _vistos_n.add(k_)
        reales = len(reales_l); valor = sum(float(o.get('total') or 0) for o in reales_l)
        pc = round(100 * canc / len(ped)) if ped else 0
        # Ronald 8-12: el % del robot es sobre TODO lo que entró hoy a Dropi (no sobre lo ya confirmado, que daría casi 100 % sin humanos).
        pr = round(100 * r['conf_robot'] / len(ped)) if ped else 0
        g = [f"🌙 *Cierre del día {ahora.strftime('%d/%m')} · Toro Verde*", "",
             f"🛒 *Ventas reales del día:* {reales} clientes · *{mill(valor)}*",
             f"   (entraron {len(ped)} a Dropi: {canc} cancelados, {rep_n} repetidos" + (f", {bf_n} represados de Black Friday" if bf_n else '') + f"; ayer a esta hora entraron {ayer})",
             f"✅ *Confirmados hoy:* robot {r['conf_robot']} de {len(ped)} que entraron ({pr} %) · equipo {r['conf_humano']} · faltan {r['pendientes']}",
             f"❌ *Cancelados:* {canc} ({pc} % de lo que entró hoy)",
             f"🔧 *Novedades:* resueltas hoy {r['nov_sol']} · abiertas ahora {r['nov_abiertas']}"]
        # Ronald 2-12: «mejorar las tasas de entrega, que las devoluciones sean casi cero». El 40 % de las devoluciones es un paquete
        # que nadie reclamó en la oficina: el reporte muestra cuántos esperan y cuántos llevan 6+ días (a punto de devolverse).
        try:
            import datetime as _dt
            _od = json.load(open('/tmp/dropi/oficina_desde.json')) if os.path.exists('/tmp/dropi/oficina_desde.json') else {}
            _h5 = json.load(open('/tmp/dropi/hoy35.json')) if os.path.exists('/tmp/dropi/hoy35.json') else []
            _of = [x for x in _h5 if x.get('status') == 'RECLAME EN OFICINA']
            _d6 = sum(1 for x in _of if _od.get(str(x['id'])) and (ahora.replace(tzinfo=None) - _dt.datetime.strptime(_od[str(x['id'])][:16], '%Y-%m-%d %H:%M')).days >= 6)
            if _of: g.append(f"📦 *En oficina sin reclamar:* {len(_of)} · con 6+ días {_d6} (llamar para que no se devuelvan)")
        except Exception: pass
        # Ronald 3-12: «lo de los casos de CAS es importante: si colocas tickets, que el equipo lo tenga en cuenta; si entraron quejas
        # por garantía, también».
        try:
            g.append(f"📨 *Quejas a transportadoras (CAS) hoy:* {len(q)} tickets" + (f" · {len(dv)} reclamos de flete" if dv else ''))
            _gh = [x for x in (reg('garantias_filas.json') or []) if x.get('fecha') == d0]
            _gp = sum(1 for x in (reg('garantias_filas.json') or []) if x.get('categoria') == 'PLATA')
            _gl = sum(1 for x in (reg('garantias_filas.json') or []) if x.get('categoria') == 'LLAMAR')
            g.append(f"🛡️ *Garantías:* {len(_gh)} quejas nuevas hoy · esperan decisión de plata {_gp} · para llamar {_gl}")
        except Exception: pass
        if persona:
            g += ["", "*Necesitan una persona:*"] + [f"• {o.get('name', '')} {o.get('phone', '')}: {str(m)[:120]}" for o, m in persona[:5]]
        # aviso puntual para el equipo (una sola noche): /tmp/dropi/aviso_cierre.txt
        AV = '/tmp/dropi/aviso_cierre.txt'
        if os.path.exists(AV):
            g += ["", "📌 " + open(AV).read().strip()]; os.rename(AV, AV + '.enviado')
        SNAP = '/home/user/vision360-ui-kit/toro-verde/robot-despacho/datos/lideres_ultimo_cierre.json'
        json.dump({k: v for k, v in lid.items() if not k.startswith('_')}, open(SNAP, 'w'), ensure_ascii=False, indent=1)
        os.makedirs('/tmp/wa/salida', exist_ok=True)
        json.dump({'grupo': 'ESTRATEGICO CDR', 'mencionar': [], 'texto': '\n'.join(g)[:3800]},
                  open(f'/tmp/wa/salida/{int(time.time()*1000)}_cierre.json', 'w'), ensure_ascii=False)
        print('REPORTE grupo ESTRATEGICO en cola')
    except Exception as e: print('REPORTE grupo error', str(e)[:80])
os.chdir('/tmp/robot'); K = open('lucidbot.key').read().strip(); API = 'https://panel.lucidbot.co/api'
EQUIPO = ['573218940042', '573234209080', '573206357423']  # Ronald, Leidy, Karen
def get(p): x = json.loads(urllib.request.urlopen(urllib.request.Request(API + p, headers={'X-ACCESS-TOKEN': K}), timeout=40).read()); return x.get('data', x) if isinstance(x, dict) else x
def post(p, body=None): return urllib.request.urlopen(urllib.request.Request(API + p, data=json.dumps(body or {}).encode(), headers={'X-ACCESS-TOKEN': K, 'Content-Type': 'application/json'}, method='POST'), timeout=40).read().decode()
def campo(c, f, v): return urllib.request.urlopen(urllib.request.Request(f'{API}/contacts/{c}/custom_fields/{f}', data=urllib.parse.urlencode({'value': v}).encode(), headers={'X-ACCESS-TOKEN': K, 'Content-Type': 'application/x-www-form-urlencoded'}, method='POST'), timeout=40).read()
for c in EQUIPO:
    try:
        li = float(get(f'/contacts/{c}').get('last_interaction') or 0) / 1000
        if time.time() - li < 23 * 3600: via = 'texto' if 'true' in post(f'/contacts/{c}/send_content', {'messages': [{'message': {'text': t}}]}) else 'falló'
        else:  # chat cerrado: plantilla de administrador con el reporte adentro (sin saltos de línea)
            for f, v in (('169820', 'Reporte del día'), ('276603', t.split('\n')[0]), ('470472', ' · '.join(t.split('\n')[1:])[:900])): campo(c, f, v)
            via = 'plantilla' if 'true' in post(f'/contacts/{c}/send/1753286864407') else 'falló'
        print('REPORTE', c[-4:], via)
    except Exception as e: print('REPORTE error', c[-4:], str(e)[:80])
