# Ronald 21-12: pedidos confirmados que no generan guía por «NombreDestinatario/PrimerApellidoDestinatario obligatorio».
# Lucid Sales a veces sube el pedido con el nombre vacío. Cada vuelta: busca pedidos sin guía (PENDIENTE o PENDIENTE CONFIRMACION)
# con nombre o apellido vacío y los llena con el Nombre/Apellido del resumen de Lucid (campo 880500), sin tildes ni ñ.
import json, os, re, subprocess, unicodedata, urllib.request
K = (open('/tmp/robot/lucidbot.key').read().strip() if os.path.exists('/tmp/robot/lucidbot.key') else 'x') or 'x'
def limpio(s): return re.sub(r'\s+', ' ', unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().replace('"', '')).strip().upper()
def vacio(s): return not (s or '').strip() or (s or '').strip().lower() in ('none', 'null', '""')
ids = [str(x['id']) for x in json.load(open(os.environ.get('HOY', '/tmp/dropi/hoy.json'))) if x.get('status') in ('PENDIENTE', 'PENDIENTE CONFIRMACION') and not x.get('guia')]
if not ids: print('NOMBRE_AUTO 0'); raise SystemExit
out = subprocess.run(['node', 'ver_det.js', *ids], cwd='/tmp/dropi', capture_output=True, text=True, timeout=900).stdout
lineas = []
for l in out.splitlines():
    try: d = json.loads(l)
    except Exception: continue
    if not d.get('phone') or not (vacio(d.get('name')) or vacio(d.get('surname'))): continue
    n, s = d.get('name') or '', d.get('surname') or ''
    try:
        v = json.loads(urllib.request.urlopen(urllib.request.Request(f"https://panel.lucidbot.co/api/contacts/57{d['phone']}/custom_fields/880500", headers={'X-ACCESS-TOKEN': K}), timeout=30).read())
        m = re.search(r'Nombre:\s*([^,]*),\s*Apellido:\s*([^,]*)', (v.get('data', v) or {}).get('value') or '')
        if m: n2, s2 = m.group(1), m.group(2)
        else: n2, s2 = '', ''
    except Exception: n2, s2 = '', ''
    n = limpio(n2 if vacio(n) else n) ; s = limpio(s2 if vacio(s) else s)
    if vacio(n) and not vacio(s) and ' ' in s: n, s = s.split(' ', 1)
    if vacio(s): s = 'CLIENTE'
    if vacio(n): print('NOMBRE_SIN_DATO', d['id'], d['phone']); continue
    lineas.append(f"{d['id']}\t{n}\t{s}")
if lineas:
    open('/tmp/dropi/nombres_auto.tsv', 'w').write('\n'.join(lineas) + '\n')
    print(subprocess.run(['node', 'nombre_lote.js', '/tmp/dropi/nombres_auto.tsv'], cwd='/tmp/dropi', capture_output=True, text=True, timeout=600).stdout.strip())
print('NOMBRE_AUTO', len(lineas))
