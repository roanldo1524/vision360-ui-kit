# Ronald 23-12: pedido de litro que quedó en Lucid Sales sin subir. Se anota en /tmp/dropi/litro_enero.tsv (misma hoja de enero).
import json, re, sys, os, datetime
c, f = sys.argv[1], sys.argv[2]
v = json.load(open(f))['value']
g = lambda k: (re.search(k + r': *([^,]*)', v) or [None, ''])[1].strip()
T = '/tmp/dropi/litro_enero.tsv'
ya = set(l.split('\t')[0] for l in open(T)) if os.path.exists(T) else set()
cl = 'lucid-' + c
if cl not in ya:
    m = re.search(r'(\d+) x [^)]*variable: *([^)]*)', v)
    q = int(m.group(1)) if m else 1
    pres = m.group(2).strip() if m else 'LITRO'
    litros = q * (2 if pres.upper().startswith('2') else 1)
    os.makedirs('/tmp/dropi', exist_ok=True)
    with open(T, 'a') as t:
        t.write('\t'.join([cl, datetime.date.today().isoformat(), g('Nombre'), g('Apellido'), g('Número de teléfono').replace('+57', ''),
                           g('Ciudad') + ' (' + g('Departamento') + ')', g('Dirección'), f'{litros} litro(s)', str(litros), g('Valor total'),
                           '10-ene-2027', 'AGENDADO (en Lucid Sales, sin subir)']) + '\n')
print('LITRO_ENERO', c, 'queda en Lucid Sales sin subir; anotado para enero')
# Etiqueta LITRO AGENDADO 10 ENERO (288773) en el contacto de Lucid (Ronald 23-12 «como nota y etiqueta»)
import urllib.request
try:
    K = open('/tmp/robot/lucidbot.key').read().strip()
    urllib.request.urlopen(urllib.request.Request(f'https://panel.lucidbot.co/api/contacts/{c}/tags/288773', method='POST', headers={'X-ACCESS-TOKEN': K}), timeout=40).read()
except Exception as e:
    print('LITRO_ETIQUETA_FALLO', c, e)
