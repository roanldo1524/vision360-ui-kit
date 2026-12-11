# Ronald 28-11 (masivo Black Friday): excluir a quien tenga un pedido en tránsito o pendiente.
# Escribe toro-verde/recompra/dropi_pendientes.txt: teléfonos (10 dígitos) con CUALQUIER pedido de los últimos 35 días que no esté
# ENTREGADO ni CANCELADO (lee /tmp/dropi/hoy35.json y hoy.json). Se corre en cada vuelta de los :19 y se sube con el commit.
import json, re
tels = set()
for f in ('/tmp/dropi/hoy35.json', '/tmp/dropi/hoy.json'):
    try: d = json.load(open(f))
    except Exception: continue
    for o in (d if isinstance(d, list) else d.get('orders', [])):
        if o.get('status') in ('ENTREGADO', 'CANCELADO'): continue
        t = re.sub(r'\D', '', str(o.get('phone') or ''))[-10:]
        if len(t) == 10: tels.add(t)
open('/home/user/vision360-ui-kit/toro-verde/recompra/dropi_pendientes.txt', 'w').write('\n'.join(sorted(tels)) + '\n')
print('PENDIENTES_DROPI', len(tels))
