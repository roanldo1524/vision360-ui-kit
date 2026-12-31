# Arma ul_clientes.json: clientes con «Entrega realizada» y sin actividad en 30 días, para la oferta de recompra.
# Los busca por ciudad y departamento (máx. 100 por consulta, los más recientes). ul_enviar.py --clientes vuelve a revisar a cada uno.
import json, os, urllib.request, urllib.parse, time, datetime, concurrent.futures as cf
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x'}
def get(p):
    for _ in range(5):
        try: return json.loads(urllib.request.urlopen(urllib.request.Request(API + p, headers=H), timeout=60).read() or b'[]')
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(8); continue
            return []
        except Exception: time.sleep(3)
    return []
DEP = ['Antioquia','Cundinamarca','Boyacá','Boyaca','Santander','Norte de Santander','Tolima','Huila','Meta','Casanare','Cauca','Nariño','Valle del Cauca','Valle','Caldas','Risaralda','Quindío','Quindio','Córdoba','Cordoba','Sucre','Bolívar','Bolivar','Cesar','Magdalena','Atlántico','Atlantico','La Guajira','Caquetá','Caqueta','Putumayo','Arauca','Guaviare','Chocó','Choco','Vichada','Bogotá','Bogota']
CIU = ['Bogotá','Medellín','Cali','Bucaramanga','Cúcuta','Ibagué','Neiva','Villavicencio','Yopal','Popayán','Pasto','Manizales','Pereira','Armenia','Montería','Sincelejo','Cartagena','Valledupar','Santa Marta','Barranquilla','Riohacha','Florencia','Mocoa','Arauca','Tunja','Duitama','Sogamoso','Chiquinquirá','Fusagasugá','Facatativá','Zipaquirá','Girardot','Garzón','Pitalito','La Plata','Espinal','Chaparral','Líbano','Mariquita','Honda','Granada','Acacías','Puerto López','Aguazul','Tauramena','Paz de Ariporo','Santander de Quilichao','Ipiales','Túquerres','Palmira','Tuluá','Buga','Cartago','Jamundí','Rionegro','La Ceja','Marinilla','Santa Rosa de Osos','Yarumal','Caucasia','Apartadó','Turbo','Urrao','Andes','Sonsón','Barbosa','San Gil','Socorro','Vélez','Barrancabermeja','Málaga','Pamplona','Ocaña','Aguachica','Lorica','Sahagún','Planeta Rica','Cereté','Magangué','El Carmen de Bolívar','Fundación','Ciénaga','Maicao','San Vicente del Caguán','Puerto Asís','Saravena','Tame','San José del Guaviare','Quibdó','La Dorada','Chinchiná','Riosucio','Dosquebradas','Santa Rosa de Cabal','Calarcá','Ubaté','Chocontá','Villeta','La Mesa','Cáqueza','Guaduas','Pacho','Moniquirá','Garagoa','Soatá','Paipa','Puerto Boyacá','Cimitarra','Lebrija','Piedecuesta','Girón','Floridablanca','Soacha','Bello','Itagüí','Envigado','Soledad','Tumaco','La Unión','Samaniego','Timbío','El Bordo','Piendamó','Algeciras','Campoalegre','Gigante','San Agustín','Melgar','Purificación','Guamo','Fresno','Cajamarca','Rovira','San Martín','Puerto Gaitán','Cumaral','Restrepo','Villanueva','Monterrey','Trinidad','Maní']
import unicodedata
sin = lambda s: ''.join(ch for ch in unicodedata.normalize('NFD', s) if unicodedata.category(ch) != 'Mn')
vals = set()
for v in CIU: vals |= {v, sin(v), v.upper(), sin(v).upper(), sin(v).lower()}
q = [('55820', v) for v in vals] + [('624797', v) for d in DEP for v in {d, d.upper(), sin(d).upper(), sin(d).lower()}]
_t = get('/accounts/tags'); _t = _t.get('data', _t) if isinstance(_t, dict) else _t
NOMBRE = {str(t.get('id')): t.get('name') for t in _t}
pool = {}
def junta(x):
    d = get(f'/contacts/find_by_custom_field?field_id={x[0]}&value={urllib.parse.quote(x[1])}'); d = d.get('data', d) if isinstance(d, dict) else d
    for r in (d if isinstance(d, list) else []): pool[str(r.get('id'))] = r
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(junta, q))
FUERA = {'PEDIDO_EN_CURSO','Guia generada','Reparto','Oficina','Novedad','Pedido por subir','Devolucion realizada','Pedido Devuelto','Devuelto','GARANTIA ABIERTA','NO ENVIAR PEDIDO RECIENTE','OPT_OUT','NO CASINO','Cliente no interesado','EVENTO_ADVERSO','RESCATE','ALTO_RIESGO_DEVOLUCION','SUBDOSIS','CASINO ENVIADO','OFERTA ULTIMAS UNIDADES 2026','VENTAS NAVIDAD','VENTA BLACK FRIDAY','GARANTIA'}
ahora = datetime.datetime.now(datetime.timezone.utc); out = []
for c, x in pool.items():
    tags = {NOMBRE.get(str(t.get('id'))) for t in (x.get('tags') or []) if isinstance(t, dict)}
    if 'Entrega realizada' not in tags or tags & FUERA or not c.startswith('57') or len(c) != 12: continue
    try: dias = (ahora - datetime.datetime.fromisoformat(str(x.get('last_interaction')))).total_seconds() / 86400
    except Exception: continue
    if 30 <= dias <= 240: out.append({'c': c, 'dias': round(dias)})
out.sort(key=lambda r: abs(r['dias'] - 60))   # primero los que están en el momento de recompra (alrededor de 2 meses)
json.dump({'CL': out}, open('ul_clientes.json', 'w'))
print('consultas', len(q), '| contactos', len(pool), '| clientes candidatos', len(out))
