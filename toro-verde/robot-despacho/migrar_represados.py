# Ronald 29-11: «mañana vuelco stock en el sistema y tú los migras». Pedidos de Black Friday que quedaron en Lucid Sales sin pasar
# a Dropi (se agotó el stock desde las 8:35 a. m. del 29-11). Este programa los vuelve a mandar de Lucid a Dropi, del más antiguo al
# más nuevo, con el mismo flujo de subida que usa revisar.sh (1773882547097). No duplica: salta a quien ya tiene un pedido abierto en Dropi.
# Uso: python3 -I migrar_represados.py            → PRUEBA (solo lista)
#      python3 -I migrar_represados.py --enviar   → los manda (de a uno, con pausa)
# BLOQUEADO por Ronald 30-11: «si no hay stock no lo hagas tú tampoco, porque se convierte en reproceso; esos pedidos los subiré yo
# siempre manual». El robot NUNCA vuelve a migrar pedidos represados por falta de stock.
import sys as _s; _s.exit('BLOQUEADO: Ronald sube a mano los pedidos represados por falta de stock (30-11)')
# Después, el robot los confirma con su precio BF (razonar.py reconoce los celulares de la lista).
import json, re, sys, time, urllib.request
ENVIAR = '--enviar' in sys.argv
LISTA = next((a.split('=',1)[1] for a in sys.argv if a.startswith('--lista=')), '/home/user/vision360-ui-kit/toro-verde/robot-despacho/datos/represados_sin_stock_29-11.json')
HECHOS = '/tmp/dropi/migrados.json'
FLUJO = '1773882547097'
API = 'https://panel.lucidbot.co/api'
hechos = {}
try: hechos = json.load(open(HECHOS))
except Exception: pass
abiertos = set()
for f in ('/tmp/dropi/hoy1.json', '/tmp/dropi/hoy35.json'):
    try:
        for o in json.load(open(f)):
            # solo cuenta como «ya está en Dropi» un pedido creado desde que se agotó el stock (29-11 8:35 a. m.);
            # un pedido viejo en tránsito es otra compra y no debe frenar la migración
            if o.get('status') != 'CANCELADO' and (o.get('created') or '') >= '2026-11-29T08:35': abiertos.add(str(o.get('phone') or '')[-10:])
    except Exception: pass
lista = json.load(open(LISTA))
n = s_ab = s_hecho = s_etapa = 0
for x in lista:
    c = str(x.get('contacto') or ''); t = c[-10:]
    if not c: continue
    if c in hechos: s_hecho += 1; continue
    if t in abiertos: s_ab += 1; continue
    if x.get('etapa') == 'Pendiente por confirmar': s_etapa += 1; continue   # el cliente aún no confirma: no se sube
    if ENVIAR:
        try:
            r = urllib.request.urlopen(urllib.request.Request(f'{API}/contacts/{c}/send/{FLUJO}', data=b'{}', method='POST',
                                       headers={'X-ACCESS-TOKEN': 'x', 'Content-Type': 'application/json'}), timeout=40).read().decode()[:60]
        except Exception as e: r = 'ERROR ' + str(e)[:60]
        hechos[c] = {'cuando': time.time(), 'r': r}
        json.dump(hechos, open(HECHOS, 'w'))
        time.sleep(3)
    n += 1
    print('MIGRAR', x.get('creado'), c, (x.get('nombre') or '')[:25], x.get('total'), x.get('etapa'))
print('MIGRAR_REPRESADOS', 'ENVIADO' if ENVIAR else 'PRUEBA', 'a subir', n, '| ya en Dropi', s_ab, '| ya migrados', s_hecho, '| sin confirmar del cliente', s_etapa)
