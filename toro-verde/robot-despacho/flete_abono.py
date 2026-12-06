# Ronald 3-12: «si el flete es demasiado alto, el bot le escribe: el envío a tu ciudad es muy alto para enviarte; nos abonas 10.000 y ya
# pagas el producto al recibir; nosotros asumimos el resto del costo del envío».
# Toma los pedidos que razonar.py frenó por «flete … pedir abono de $10.000» y le escribe UNA vez al cliente por Lucid (chat abierto,
# sin modo humano, de 5 a. m. a 8 p. m.). Cuando el cliente manda el comprobante, comprobantes_pend.py lo lleva al grupo y, con el «sí»
# del equipo, abonos.py confirma el pedido SIN descontar: los $10.000 son adicionales
# (son del envío) y en Dropi queda el valor completo del producto (Ronald 3-12: «si el producto es 269.000, ese es el valor en Dropi»). El robot nunca confirma un pago solo.
# Uso: python3 -I flete_abono.py [--enviar]
import json, os, re, sys, time, datetime, urllib.request
ENVIAR = '--enviar' in sys.argv
K = (open('/tmp/robot/lucidbot.key').read().strip() if os.path.exists('/tmp/robot/lucidbot.key') else 'x') or 'x'
API = 'https://panel.lucidbot.co/api'
REG = '/tmp/dropi/flete_abono.json'; reg = json.load(open(REG)) if os.path.exists(REG) else {}
hora = (datetime.datetime.utcnow() - datetime.timedelta(hours=5)).hour
det = {str(d['id']): d for d in json.load(open('/tmp/dropi/detalle.json'))}
TXT = ("Hola {n} 👋 Para enviar tu pedido a {c} la transportadora nos cobra un envío muy alto. Para poder despacharlo nos abonas *$10.000* "
       "para el envío y el producto lo pagas al recibir: nosotros asumimos el resto del costo del envío 🙌\n\n"
       "Puedes consignar a:\n• Bancolombia Ahorros 26100009202 (Comercializadora Del Rey)\n• Nequi 3218940042\n\n"
       "Cuando lo hagas, envíame la foto del comprobante por aquí y despachamos tu pedido 📦")
n_env = 0
for a in json.load(open('/tmp/dropi/acciones.json')):
    if a.get('accion') != 'REVISAR' or 'pedir abono de $10.000' not in (a.get('motivo') or '') or str(a['id']) in reg: continue
    d = det.get(str(a['id']))
    if not d or d.get('status') != 'PENDIENTE CONFIRMACION': continue
    c = d.get('chat') or '57' + str(d.get('phone') or '')
    try:
        i = json.loads(urllib.request.urlopen(urllib.request.Request(f'{API}/contacts/{c}', headers={'X-ACCESS-TOKEN': K}), timeout=30).read()); i = i.get('data', i)
        abierto = not i.get('live_chat') and (time.time() - float(i.get('last_interaction') or 0) / 1000) < 23 * 3600
    except Exception: continue
    nombre = (d.get('name') or '').split()[0].capitalize() if d.get('name') else ''
    t = TXT.format(n=nombre, c=(d.get('city') or 'tu ciudad').title())
    print('ABONO_FLETE', a['id'], nombre, c, d.get('city'), f"flete ${d.get('flete')}", 'chat abierto' if abierto else 'chat cerrado/humano: no se escribe')
    if ENVIAR and abierto and 5 <= hora < 20:
        r = urllib.request.urlopen(urllib.request.Request(f'{API}/contacts/{c}/send_content', data=json.dumps({'messages': [{'message': {'text': t}}]}).encode(),
                                   headers={'X-ACCESS-TOKEN': K, 'Content-Type': 'application/json'}, method='POST'), timeout=30).read()
        if b'true' in r: reg[str(a['id'])] = {'cuando': time.time(), 'tel': c, 'flete': d.get('flete')}; n_env += 1
if ENVIAR: json.dump(reg, open(REG, 'w'))
print('FLETE_ABONO enviados', n_env, '|', 'ENVIADO' if ENVIAR else 'PRUEBA')
