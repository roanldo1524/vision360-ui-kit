# Ronald 26-11: «si hay algún comprobante o algo que el equipo no ha confirmado, debes enviarlo directamente al grupo; yo confirmo o alguien
# del equipo, y de ahí, si confirmamos, autorizas despachar el pedido y lo subes al Excel».
# Busca, SIN IA, pedidos que siguen SIN CONFIRMAR en Dropi (PENDIENTE CONFIRMACION) cuyo cliente mandó una FOTO en el chat de Lucid después
# de que se le pidió pagar por transferencia (Bancolombia, Nequi, cuenta, consignar, anticipo, abono). Cada uno se publica UNA vez en el grupo
# «Comprobantes de Pago CDR» (whatsapp/wa_grupo.js) con la foto y los datos. La aprobación del equipo la procesa abonos.py.
# Uso: python3 -I comprobantes_pend.py [--enviar] [--max 10]
import json, os, re, sys, time, urllib.request
sys.path.insert(0, '/home/user/vision360-ui-kit/toro-verde/robot-despacho'); import leer_comprobante as lector  # Ronald 28-11: leer banco, cuenta y monto de la foto
ENVIAR = '--enviar' in sys.argv
MAX = int(sys.argv[sys.argv.index('--max') + 1]) if '--max' in sys.argv else 10
D = '/tmp/dropi'; W = '/tmp/wa'; EST = f'{W}/comprobantes_enviados.json'
est = json.load(open(EST)) if os.path.exists(EST) else {}
try: K = open('/tmp/robot/lucidbot.key').read().strip()
except Exception: K = 'x'
PIDE_PAGO = re.compile(r'bancolombia|nequi|daviplata|n[uú]mero de cuenta|cuenta de ahorros|consign|transfer|anticipo|abono|comprobante', re.I)
def chat(tel):
    t = json.loads(urllib.request.urlopen(urllib.request.Request(f'https://panel.lucidbot.co/api/contacts/57{tel}/messages?limit=40', headers={'X-ACCESS-TOKEN': K}), timeout=40).read())
    t = t.get('data', t) if isinstance(t, dict) else t; t = t if isinstance(t, str) else json.dumps(t, ensure_ascii=False)
    return re.split(r'\n(?=(?:Yo|Usuario) \()', t)
# pedidos sin confirmar: detalle.json (los que revisa el robot) + los ya avisados por el audio de anticipo
ped = {}
for f in ('detalle.json',):
    try:
        for o in json.load(open(f'{D}/{f}')): ped[str(o['id'])] = {'id': o['id'], 'tel': (o.get('phone') or '')[-10:], 'nombre': ((o.get('name') or '') + ' ' + (o.get('surname') or '')).strip().title(), 'total': o.get('total'), 'status': o.get('status')}
    except Exception: pass
try:
    for c, r in json.load(open(f'{D}/anticipos.json')).items():
        ped.setdefault(str(r['pedido']), {'id': r['pedido'], 'tel': c[2:], 'nombre': r.get('nombre', ''), 'total': r.get('total'), 'status': 'PENDIENTE CONFIRMACION'})
except Exception: pass
try:  # el estado real de hoy: si ya se confirmó o canceló, no se manda
    est_hoy = {str(o['id']): o['status'] for o in json.load(open(f'{D}/hoy.json'))}
except Exception: est_hoy = {}
# no repetir lo que ya salió al grupo por otro camino (p. ej. pedir_anticipo.py)
import glob
for f in glob.glob(f'{W}/enviados/*.json') + glob.glob(f'{W}/salida/*.json'):
    try:
        j = json.load(open(f)); m = re.search(r'Pedido Dropi:\s*(\d+)', j.get('texto') or '')
        for x in (j.get('pedido'), m and m.group(1)):
            if x: est.setdefault(str(x), time.time())
    except Exception: pass
def _que_es(lect, total, pid=None):
    """Ronald 3-12: el robot dice si es ABONO o PAGO TOTAL; nadie tiene que preguntarlo."""
    try: m, t = int(lect.get('monto') or 0), int(float(total or 0))
    except Exception: m, t = 0, 0
    # abono de flete alto ($10.000): es ADICIONAL, el pedido queda por el valor completo del producto (Ronald 3-12)
    try: _fa = json.load(open('/tmp/dropi/flete_abono.json'))
    except Exception: _fa = {}
    if pid and str(pid) in _fa:
        return f"\n💰 ABONO DE FLETE ${m:,.0f} (adicional) → el pedido queda en ${t:,.0f} y el cliente lo paga completo al recibir.".replace(',', '.')
    if not m or not t: return "\n💰 No se leyó el monto: escriban «aprobado VALOR BANCO» (ej.: aprobado 50000 nequi)."
    if m >= t: return f"\n💰 PAGO TOTAL (${m:,.0f} de ${t:,.0f}) → se despacha SIN RECAUDO.".replace(',', '.')
    return f"\n💰 ABONO de ${m:,.0f} → se descuenta y el cliente paga ${t - m:,.0f} al recibir.".replace(',', '.')
enviados = 0
for pid, p in ped.items():
    if enviados >= MAX: break
    if pid in est or not p['tel']: continue
    if est_hoy.get(pid, p.get('status')) not in ('PENDIENTE CONFIRMACION', None): continue
    try: L = chat(p['tel'])
    except Exception: continue
    pidio = max([i for i, l in enumerate(L) if l.startswith('Yo') and PIDE_PAGO.search(l)] or [-1])
    if pidio < 0: continue
    fotos = [re.search(r'https?://\S+', l).group(0) for l in L[pidio + 1:] if l.startswith('Usuario') and '[Image]' in l and re.search(r'https?://\S+', l)]
    if not fotos: continue
    # Ronald 3-12: «debes reconocer comprobantes de pago; nada de que cualquier imagen que envían ya la reconoces como comprobante».
    # Se leen las 3 fotos más recientes (de la última hacia atrás) y solo pasa al grupo la que la lectura dice que ES un comprobante.
    # Fotos de la maleza, del terreno o del producto no se publican. Si la foto no se pudo leer, sí va al grupo para revisarla a ojo.
    if est.get(f'{pid}_fotos') == len(fotos): continue          # ya se revisaron estas mismas fotos y ninguna era comprobante
    img, lect, lt = '', {}, ''
    for k, u in enumerate(reversed(fotos[-3:])):
        ruta = f'{W}/comp_{pid}_{k}.jpg'
        try: open(ruta, 'wb').write(urllib.request.urlopen(u, timeout=40).read())
        except Exception: continue
        l2, t2 = lector.revisar(ruta, pid)
        # además de «es comprobante», tiene que verse un pago: monto o referencia y un banco/app (una foto de la casa o de la dirección no)
        if not l2 or (l2.get('es_comprobante') and (l2.get('monto') or l2.get('referencia')) and l2.get('banco') not in ('', None)): img, lect, lt = ruta, l2, t2; break
    if not img:
        est[f'{pid}_fotos'] = len(fotos)
        print('NO_ES_COMPROBANTE', pid, p['nombre'], p['tel'], f'({len(fotos)} foto(s) revisadas: no son comprobantes de pago)')
        continue
    # Ronald 1-12: al grupo, corto y directo, mencionando a Karen, Leidy y Ronald: «comprobante de pedido N» y el enlace del chat del cliente.
    try: _u = open('/home/user/vision360-ui-kit/toro-verde/robot-despacho/datos/lucid_chat_url.txt').read().strip()
    except Exception: _u = ''
    link = _u.replace('{tel}', '57' + str(p['tel'])[-10:]) if _u else ''
    texto = (f"🧾 Comprobante · Pedido Dropi: {pid}\nCliente: {p['nombre']} · Celular: {p['tel']}" + (f"\n💬 {link}" if link else '') +
             (f"\n{lt}" if lt else '') +
             _que_es(lect, p.get('total'), pid) +
             "\n👉 Si la plata está en la cuenta, respondan CITANDO «sí». El robot hace el resto."
             + ("" if lector.aprobable(lect, p.get('total')) else "\n⚠️ Revisen bien la foto antes del «sí» (la lectura tiene dudas)."))
    if ENVIAR:
        os.makedirs(f'{W}/salida', exist_ok=True)
        json.dump({'grupo': '', 'mencionar': ['573206357423', '573234209080', '573218940042'], 'imagen': img, 'texto': texto, 'pedido': pid, 'cel': p['tel'], 'nombre': p['nombre'], 'total': p.get('total'), 'lectura': lect},
                  open(f'{W}/salida/{int(time.time()*1000)}_{pid}.json', 'w'), ensure_ascii=False)
        est[pid] = time.time()
    enviados += 1
    print('COMPROBANTE', pid, p['nombre'], p['tel'], 'foto' if img else 'sin foto')
if ENVIAR: json.dump(est, open(EST, 'w'))
print('COMPROBANTES_PEND revisados', len(ped), '| al grupo', enviados, '|', 'ENVIADO' if ENVIAR else 'PRUEBA')
