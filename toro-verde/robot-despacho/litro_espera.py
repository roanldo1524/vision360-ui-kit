# Ronald 23-12: se agotó el herbicida de 1 litro. Los pedidos de 1 o 2 litros NO se confirman ni se cancelan:
# se sacan de la lista de confirmar, quedan en REVISAR HUMANO (etiqueta) y se anotan para enviarlos desde el 10 de enero.
# Galón y poma siguen normal. Se corre justo antes de confirmar (conf_seguro.sh). Para apagarlo: crear /tmp/dropi/LITRO_HAY.
import json, os, re, datetime
D = '/tmp/dropi'
if os.path.exists(f'{D}/LITRO_HAY'):
    raise SystemExit
P = f'{D}/plan.json'
if not os.path.exists(P):
    raise SystemExit
plan = json.load(open(P))
det = {}
for f in ('detalle.json',):
    try:
        for o in json.load(open(f'{D}/{f}')):
            det[str(o['id'])] = o
    except Exception:
        pass
ES_LITRO = re.compile(r'LITRO|\b[12]\s*(L|LT|LTS)\b', re.I)
NO_LITRO = re.compile(r'GAL|POMA|20\s*L', re.I)
T = f'{D}/litro_enero.tsv'
ya = set(l.split('\t')[0] for l in open(T)) if os.path.exists(T) else set()
quedan, frenados = [], []
for x in plan.get('confirmar', []):
    o = det.get(str(x['id']))
    items = (o or {}).get('items') or []
    pres = ' '.join(str(i.get('pres', '')) for i in items)
    # sin presentación en Dropi: se reconoce el litro por el precio por unidad ($99.000 por unidad; no confunde el cebo de hormiga de $59.900 ni $109.900)
    sin_pres_litro = items and not pres.strip() and all(90000 <= float(i.get("precio") or 0) <= 100000 for i in items)
    if items and ((ES_LITRO.search(pres) and not NO_LITRO.search(pres)) or sin_pres_litro):
        frenados.append((x, o, items))
    else:
        quedan.append(x)
if frenados:
    plan['confirmar'] = quedan
    et = {e['id'] for e in plan.get('etiquetar', [])}
    with open(T, 'a') as t:
        for x, o, items in frenados:
            litros = sum(int(i.get('q') or 1) for i in items)
            if x['id'] not in et:
                plan.setdefault('etiquetar', []).append({'id': x['id'], 'motivo': f'LITRO AGOTADO: agendar {litros} L para enviar desde el 10 de enero (Ronald 23-12). No cancelar.'})
            if str(x['id']) not in ya:
                t.write('\t'.join([str(x['id']), datetime.date.today().isoformat(), o.get('name') or '', o.get('surname') or '',
                                   str(o.get('phone') or ''), str(o.get('city') or ''), (o.get('dir') or '').replace('\t', ' '),
                                   f'{litros} litro(s)', str(litros), str(o.get('total') or ''), '10-ene-2027', 'AGENDADO']) + '\n')
            print('LITRO_ESPERA', x['id'], x.get('n', ''), f'{litros} L')
    json.dump(plan, open(P, 'w'), ensure_ascii=False)

# Ronald 23-12 «como nota y etiqueta»: nota en Dropi + etiqueta LITRO AGENDADO 10 ENERO (288773) en el contacto de Lucid.
if frenados:
    import subprocess, urllib.request
    notas = [{'id': x['id'], 'nota': 'LITRO AGENDADO 10 ENERO: litro agotado, enviar a partir del 10 de enero. No cancelar.'} for x, o, items in frenados]
    json.dump(notas, open(f'{D}/litro_notas.json', 'w'), ensure_ascii=False)
    try:
        subprocess.run(['node', 'notas_lote.js', f'{D}/litro_notas.json'], cwd=D, timeout=300, capture_output=True)
    except Exception as e:
        print('LITRO_NOTA_FALLO', e)
    K = open('/tmp/robot/lucidbot.key').read().strip()
    for x, o, items in frenados:
        c = o.get('chat') or ('57' + str(o.get('phone') or '')[-10:])
        try:
            urllib.request.urlopen(urllib.request.Request(f'https://panel.lucidbot.co/api/contacts/{c}/tags/288773', method='POST', headers={'X-ACCESS-TOKEN': K}), timeout=40).read()
        except Exception as e:
            print('LITRO_ETIQUETA_FALLO', c, e)
