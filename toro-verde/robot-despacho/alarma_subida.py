# Innovación 7 (Santiago, 29-11). Problema: el 29-11 se agotó el stock en Dropi a las 8:35 a. m. y desde ahí NINGÚN pedido de Lucid pasó a
# Dropi. Nadie se enteró por horas (136 pedidos de Black Friday represados, ~$20 millones) y al principio se pensó que «los clientes no
# confirman». Causa de raíz: nadie compara lo que Lucid da por subido con lo que de verdad llegó a Dropi.
# Este programa (solo lee, no toca pedidos) mira cada vuelta:
#   - la hora del último pedido creado en Dropi (/tmp/dropi/hoy.json, que baja el bucle cada vuelta),
#   - cuántas oportunidades de Lucid (embudo 705299) en «Pedidos Subidos», «Error al subir» o «Corregido - Por Subir» se crearon DESPUÉS.
# Si hay 6 o más y Dropi lleva 45 min o más sin pedidos nuevos → ALARMA: escribe /tmp/dropi/alarma_subida.json, deja el aviso para el
# reporte del equipo (una sola vez por día) y lo imprime. Causas típicas: stock agotado, producto desactivado, integración caída.
# Uso: python3 -I alarma_subida.py            → revisa ahora
#      python3 -I alarma_subida.py --repaso   → repasa el día con los datos reales: ¿a qué hora habría sonado?
import json, os, re, sys, datetime as dt, urllib.request, urllib.error
API = 'https://panel.lucidbot.co/api'
ETAPAS = ('Pedidos Subidos', 'Error al subir', 'Corregido - Por Subir')
MIN_PEDIDOS, MIN_MINUTOS = 6, 45   # repaso 15 al 29-11: con 6 suena solo cuando de verdad se frenó (28-11 y 29-11)
OUT = '/tmp/dropi/alarma_subida.json'
AVISO = '/tmp/dropi/aviso_cierre.txt'
utc = dt.datetime.now(dt.timezone.utc).replace(tzinfo=None)

def get(p):
    import time
    for i in range(5):   # Lucid limita las consultas seguidas (429): se espera y se reintenta
        try:
            r = urllib.request.Request(API + p, headers={'X-ACCESS-TOKEN': 'x'})
            d = json.loads(urllib.request.urlopen(r, timeout=60).read())
            time.sleep(0.4)
            return d.get('data', d) if isinstance(d, dict) else d
        except urllib.error.HTTPError as e:
            if e.code != 429 or i == 4: raise
            time.sleep(15 * (i + 1))

def oportunidades(horas=30):
    """Oportunidades del embudo 705299 creadas en las últimas `horas` (hora UTC de Lucid)."""
    desde, out = utc - dt.timedelta(hours=horas), []
    for off in range(0, 20000, 100):   # Lucid no las entrega en orden de fecha: se leen todas
        lote = get(f'/pipelines/705299/opportunities?limit=100&offset={off}') or []
        out += [o for o in lote if dt.datetime.fromisoformat(o['created_at']) >= desde]
        if len(lote) < 100: break
    return out

def total(o):
    m = re.search(r'Total pedido:\*?\s*\S*\s*\$\s*([\d.]+)', o.get('title') or '')
    return int(m.group(1).replace('.', '')) if m else 0

def ultimo_dropi():
    """Hora (UTC) del pedido más nuevo creado en Dropi. Dropi da la hora de Bogotá."""
    # 4-12: antes leía hoy1.json, que ya no se actualiza (quedó del 1-12) → falsa alarma «171 sin llegar a Dropi». hoy.json lo baja el bucle cada vuelta.
    o = json.load(open('/tmp/dropi/hoy.json'))
    return max(dt.datetime.fromisoformat(x['created'][:19]) for x in o if x.get('created')) + dt.timedelta(hours=5)

ops = [o for o in oportunidades() if (o.get('stage') or {}).get('name') in ETAPAS]
ult = ultimo_dropi()
bog = lambda t: (t - dt.timedelta(hours=5)).strftime('%d-%m %I:%M %p')

if '--repaso' in sys.argv:
    tras = sorted(dt.datetime.fromisoformat(o['created_at']) for o in ops if dt.datetime.fromisoformat(o['created_at']) > ult)
    if len(tras) >= MIN_PEDIDOS:
        suena = max(tras[MIN_PEDIDOS - 1], ult + dt.timedelta(minutes=MIN_MINUTOS))
        print('REPASO último pedido en Dropi', bog(ult), '| la alarma habría sonado', bog(suena),
              '| represados al sonar', sum(t <= suena for t in tras), '| represados ahora', len(tras))
    else: print('REPASO sin represamiento: después del último pedido de Dropi hay', len(tras))
    sys.exit()

tras = [o for o in ops if dt.datetime.fromisoformat(o['created_at']) > ult + dt.timedelta(minutes=2)]
minutos = int((utc - ult).total_seconds() // 60)
alarma = len(tras) >= MIN_PEDIDOS and minutos >= MIN_MINUTOS
r = {'alarma': alarma, 'revisado': utc.isoformat(timespec='seconds'), 'ultimo_dropi_bogota': bog(ult), 'minutos_sin_dropi': minutos,
     'represados': len(tras), 'contactos': [o.get('contact_id') for o in tras]}
json.dump(r, open(OUT, 'w'), ensure_ascii=False)
print('ALARMA_SUBIDA' if alarma else 'SUBIDA_OK', f"último pedido en Dropi {r['ultimo_dropi_bogota']} ({minutos} min)",
      f"| en Lucid como subidos después: {len(tras)}")
if alarma:
    marca = '/tmp/dropi/alarma_subida.' + (utc - dt.timedelta(hours=5)).strftime('%F')
    if not os.path.exists(marca):
        open(marca, 'w').write(r['revisado'])
        with open(AVISO, 'a') as f:
            f.write(f"🚨 Pedidos que NO pasan de Lucid a Dropi: {len(tras)} desde las {r['ultimo_dropi_bogota'][6:]} "
                    f"Revisar stock del producto en Dropi y la integración Lucid Sales.\n")
