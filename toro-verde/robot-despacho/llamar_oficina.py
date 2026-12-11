# Lista diaria para Karen: paquetes que esperan en la oficina de la transportadora y el cliente no ha ido a reclamar
# (reunión del lunes 7-12: «Karen llama a los paquetes con 6+ días en oficina, con la lista diaria»).
# Es la plata más grande en riesgo: si no reclaman, el paquete vuelve y se pierden producto y fletes de ida y vuelta.
# Lee /tmp/dropi/en_oficina.json (lo arma el robot con los pedidos «RECLAME EN OFICINA»; _d = días en oficina) y la lista de
# oficinas de Interrapidísimo para poner la dirección exacta que el cliente debe buscar.
# Salida: datos/llamar_oficina.csv (para abrir en Excel o Sheets) y un resumen en pantalla. Ordena por urgencia: más días primero
# y, a igual días, más plata primero. Uso: python3 -I llamar_oficina.py [dias_minimos=4]
import json, os, sys, csv, re, unicodedata, datetime
AQUI = os.path.dirname(os.path.abspath(__file__))
MIN = int(sys.argv[1]) if len(sys.argv) > 1 else 4
E = json.load(open('/tmp/dropi/en_oficina.json'))
OF = json.load(open(os.path.join(AQUI, 'oficinas_inter.json')))
OF = OF if isinstance(OF, list) else list(OF.values())
def n(s): return re.sub(r'[^A-Z ]', ' ', unicodedata.normalize('NFKD', (s or '').upper()).encode('ascii', 'ignore').decode()).split()
def oficina(o):
    if 'INTER' not in (o.get('dc') or ''): return ''
    c, d = ' '.join(n(o.get('city'))), ' '.join(n(o.get('state')))[:4]
    ok = [x for x in OF if ' '.join(n((x.get('ciudad') or '').split('\\')[0])) == c]
    if len(ok) > 1: ok = [x for x in ok if d[:3] and ' '.join(n(x.get('dep'))).startswith(d[:3])] or ok
    return f"{ok[0].get('dir')} (tel. oficina {ok[0].get('tel')})" if ok else ''
L = sorted([o for o in E if (o.get('_d') or 0) >= MIN], key=lambda o: (-(o.get('_d') or 0), -(o.get('total') or 0)))
out = os.path.join(AQUI, 'datos', 'llamar_oficina.csv')
with open(out, 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['Días en oficina', 'Cliente', 'Celular', 'Ciudad', 'Transportadora', 'Guía', 'Valor a cobrar', 'Oficina donde reclama', 'Pedido Dropi', 'Resultado de la llamada'])
    for o in L:
        w.writerow([o.get('_d'), o.get('name'), o.get('phone'), o.get('city'), o.get('dc'), o.get('guia'), o.get('total'), oficina(o), o.get('id'), ''])
tot = sum(o.get('total') or 0 for o in L)
print(f"LLAMAR_OFICINA {len(L)} paquetes con {MIN}+ días en oficina · ${tot:,.0f} por cobrar · de {len(E)} en oficina".replace(',', '.'))
for o in L[:5]: print(f"  {o.get('_d')} días · {o.get('name')} · {o.get('phone')} · {o.get('city')} · ${o.get('total'):,.0f}".replace(',', '.'))
print('ARCHIVO', out)
