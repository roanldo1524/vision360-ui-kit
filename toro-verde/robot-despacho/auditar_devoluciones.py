# Ronald 2-12: «si detectas novedades como dirección incorrecta: ¿confirmaste mal y tomaste una dirección incorrecta o el cliente
# se equivocó? … y dio direcciones malas genéricas». Auditoría de las devoluciones (y novedades de dirección) contra el resumen que
# el cliente ACEPTÓ en Lucid (campo 880500). Clasifica de quién fue el error para aprender y corregir el confirmador.
#   ERROR NUESTRO: OFICINA_POR_ROBOT (pidió casa y quedó en oficina) · DIR_COPIADA_MAL (números distintos al chat)
#                  DIR_GENERICA_CONFIRMADA (sin calle ni número y se confirmó igual)
#   DEL CLIENTE:   OFICINA_NO_RECLAMADA (pidió oficina y no fue) · DIR_COMPLETA_FALLO (dirección completa e igual al chat)
#   OTRO:          NO_QUISO (rehusó / no lo quería) · SIN_DATO (no hay resumen en Lucid)
# Uso: python3 -I auditar_devoluciones.py   (lee /tmp/dropi/devol.json de devol_detalle.js) → /tmp/dropi/auditoria_devol.json y resumen
import json, re, os, sys, urllib.request, collections
K = (open('/tmp/robot/lucidbot.key').read().strip() if os.path.exists('/tmp/robot/lucidbot.key') else 'x') or 'x'
API = 'https://panel.lucidbot.co/api'
CACHE = '/tmp/dropi/resumen_cache.json'
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}

def resumen(tel):
    c = '57' + str(tel)[-10:]
    if c in cache: return cache[c]
    try:
        r = json.loads(urllib.request.urlopen(urllib.request.Request(f'{API}/contacts/{c}/custom_fields/880500', headers={'X-ACCESS-TOKEN': K}), timeout=30).read())
        v = (r.get('data', r) or {}).get('value') or ''
    except Exception: v = None
    cache[c] = v
    return v

VIA = r'\b(calle|cl|cll|clle|carrera|cra|crr|cr|kr|kra|avenida|av|ak|ac|diagonal|dg|transversal|tv|manzana|mz|mza)(?=[\s.#\d]|$)'
def nums(s): return re.findall(r'\d+', s or '')
def completa(s):
    s = (s or '').lower()
    return bool(re.search(VIA, s)) and len(nums(s)) >= 2
def es_oficina(s): return bool(re.search(r'oficina|reclam|interr?ap|inter rap|efecty|punto de', s or '', re.I))
def dir_resumen(v):
    m = re.search(r'Direcci[oó]n:\s*([^,]*(?:,[^:]*?)?)(?:,\s*C[oó]digo Postal|,\s*Notas|$)', v or '')
    col = re.search(r'Colonia:\s*([^,]*)', v or '')
    return ((m.group(1) if m else '') + ' ' + (col.group(1) if col else '')).strip(' ,"')

def texto(x):
    t = [m[1] + ' ' + m[2] for m in (x.get('mov') or []) if isinstance(m, list)] + [h[1] + ' ' + h[2] for h in (x.get('history') or []) if isinstance(h, list)]
    nv = x.get('nov'); t.append(json.dumps(nv, ensure_ascii=False) if nv else '')
    return ' | '.join(t)

def clasificar(x):
    t = texto(x); dd = x.get('dir') or ''
    no_quiso = re.search(r'rehus|no (lo )?(quiere|desea)|rechaz|desisti', t, re.I)
    en_ofi = 'RECLAME EN OFICINA' in t or es_oficina(dd)
    dir_mala = re.search(r'direcci[oó]n (destinatario )?(no existe|errad|incorrect|incomplet)|no conocen destinatario|nomenclatura|no ubica', t, re.I)
    if not (en_ofi or dir_mala): return ('NO_QUISO' if no_quiso else 'OTRA_CAUSA'), ''
    v = resumen(x.get('phone'))
    if v is None or not v: return 'SIN_DATO', ''
    dr = dir_resumen(v)
    # el campo 880500 guarda el ÚLTIMO resumen del contacto: si la ciudad no es la del pedido, es de otra compra → no se juzga
    import unicodedata
    n_ = lambda s: re.sub(r'[^a-z]', '', unicodedata.normalize('NFD', (s or '').lower()).encode('ascii', 'ignore').decode())
    cm = re.search(r'Ciudad:\s*([^,]*)', v)
    if cm and n_(cm.group(1))[:5] and n_(cm.group(1))[:5] != n_(x.get('city'))[:5]: return 'SIN_DATO', 'resumen de otro pedido (' + cm.group(1).strip() + ')'
    pidio_ofi = es_oficina(dr) or bool(re.search(r'oficina|reclam', v, re.I))
    if es_oficina(dd):
        return ('OFICINA_NO_RECLAMADA' if pidio_ofi else 'OFICINA_POR_ROBOT'), dr
    if en_ofi and not dir_mala:
        # era a domicilio y la transportadora lo dejó en oficina (no encontró a nadie): se mira si la dirección era genérica
        return ('CASA_A_OFICINA_DIR_GENERICA' if not completa(dr) else 'CASA_A_OFICINA_NO_ESTABA'), dr
    # novedad de dirección en casa
    if not completa(dr): return 'DIR_GENERICA_CONFIRMADA', dr
    nd, nr = nums(dd), nums(dr)
    if nr[:3] != nd[:3]: return 'DIR_COPIADA_MAL', dr
    return 'DIR_COMPLETA_FALLO', dr

if __name__ == '__main__':
    d = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/dropi/devol.json'))
    out = []; cnt = collections.Counter()
    for x in d:
        k, dr = clasificar(x); cnt[k] += 1
        out.append({'id': x['id'], 'clase': k, 'nombre': x.get('name'), 'tel': x.get('phone'), 'ciudad': x.get('city'), 'dc': x.get('dc'),
                    'dir_dropi': x.get('dir'), 'dir_chat': dr, 'flete': x.get('flete')})
    json.dump(cache, open(CACHE, 'w'))
    json.dump(out, open('/tmp/dropi/auditoria_devol.json', 'w'), ensure_ascii=False, indent=1)
    nuestro = sum(cnt[k] for k in ('OFICINA_POR_ROBOT', 'DIR_COPIADA_MAL', 'DIR_GENERICA_CONFIRMADA', 'CASA_A_OFICINA_DIR_GENERICA'))
    print('AUDITORIA devoluciones', len(d), dict(cnt.most_common()))
    print('ERROR NUESTRO (confirmación)', nuestro, f'({round(100*nuestro/max(1,len(d)))} %)')
    for k in ('OFICINA_POR_ROBOT', 'DIR_COPIADA_MAL', 'DIR_GENERICA_CONFIRMADA', 'CASA_A_OFICINA_DIR_GENERICA'):
        for o in [o for o in out if o['clase'] == k][:5]: print(' ', k, o['id'], o['nombre'], o['ciudad'], '| Dropi:', (o['dir_dropi'] or '')[:55], '| chat:', o['dir_chat'][:55])
