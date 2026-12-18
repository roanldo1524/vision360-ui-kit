# INNOVACIÓN 11-12 (Ronald: «la idea es un ecommerce automático… no veo avances»): TABLERO «ECOMMERCE AUTOMÁTICO».
# Una sola página con la cadena completa del negocio, de la venta en el chat a la plata en la cuenta, con números reales del día:
# Dropi (hoy.json + hoy30.json), Lucid (embudo 705299), rescate, garantías y recompra. Cada estación sale en verde, amarillo o rojo.
# Uso: python3 -I generar_ecommerce.py <salida.html>   (sin IA, gratis; corre en cada vuelta del bucle)
import json, os, re, sys, datetime, collections, urllib.request, html
D = '/tmp/dropi'
def carga(f, x=None):
    try: return json.load(open(os.path.join(D, f)))
    except Exception: return x
ahora = datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=5)
hoy = ahora.date(); ayer = hoy - datetime.timedelta(days=1)
H30 = carga('hoy30.json', []) or []
H = {str(o['id']): o for o in H30}
for o in carga('hoy.json', []) or []: H[str(o['id'])] = o
P = [o for o in H.values() if 'REEMPLAZ' not in o['status']]
def dia(o): return datetime.date.fromisoformat(o['created'][:10])
def tg(o): return ' '.join(str(x.get('tag_name') or '') if isinstance(x, dict) else str(x) for x in o.get('tags') or []).upper()
def plata(v): return '$' + f'{v:,.0f}'.replace(',', '.')
def mill(v): return f'${v/1e6:,.1f} M'.replace('.', ',') if v >= 1e6 else plata(v)

# Ventas y confirmación por día (14 días)
dias = [hoy - datetime.timedelta(days=i) for i in range(13, -1, -1)]
por_dia = {d: collections.Counter() for d in dias}
for o in P:
    d = dia(o)
    if d not in por_dia: continue
    s = o['status']; c = por_dia[d]; c['entro'] += 1
    if 'CANCEL' in s: c['cancel'] += 1
    elif s == 'PENDIENTE CONFIRMACION': c['espera'] += 1
    elif 'CONFIRMADO AGENTE' in tg(o): c['robot'] += 1; c['plata'] += o.get('total') or 0
    else: c['persona'] += 1; c['plata'] += o.get('total') or 0
A = por_dia[ayer]; conf_rob = 100 * A['robot'] // max(1, A['entro'])
sem = [por_dia[d] for d in dias[-8:-1]]
conf_sem = 100 * sum(c['robot'] for c in sem) // max(1, sum(c['entro'] for c in sem))
ventas_sem = sum(c['plata'] for c in sem)

# Despacho: pedidos quietos en bodega
QUIETO = {'PENDIENTE', 'PREPARADO PARA TRANSPORTADORA', 'GUIA_GENERADA', 'EN PROCESAMIENTO'}
quietos = [o for o in P if o['status'] in QUIETO]
viejos = [o for o in quietos if (hoy - dia(o)).days >= 3]

# Entrega (30 días, solo resueltos) y plata
OK, MAL = {'ENTREGADO'}, {'DEVOLUCION', 'RECHAZADO', 'DEVOLUCION EN BODEGA', 'DEVUELTO'}
ent = [o for o in H30 if o['status'] in OK]; dev = [o for o in H30 if o['status'] in MAL]
tasa = 100 * len(ent) // max(1, len(ent) + len(dev))
ofi = [o for o in P if o['status'] == 'RECLAME EN OFICINA']
camino = [o for o in P if o['status'] not in OK | MAL | QUIETO and 'CANCEL' not in o['status'] and o['status'] not in ('PENDIENTE CONFIRMACION',)]
recaudo = sum(o.get('total') or 0 for o in ent)

# Lucid: subida a Dropi y chats sin confirmar
opps = []
try:
    K = open('/tmp/robot/lucidbot.key').read().strip(); off = 0
    while off < 3000:
        x = json.loads(urllib.request.urlopen(urllib.request.Request(f'https://panel.lucidbot.co/api/pipelines/705299/opportunities?limit=100&offset={off}', headers={'X-ACCESS-TOKEN': K}), timeout=40).read()).get('data') or []
        opps += x; off += 100
        if len(x) < 100: break
except Exception: pass
abiertas = collections.Counter(o['stage']['name'] for o in opps if o['status'] == 'open')
err_sub = abiertas.get('Error al subir', 0); sin_si = abiertas.get('Pendiente por confirmar', 0)

# Rescate (innovación 11-12): enviados y recuperados (después tienen pedido en Dropi)
res = carga('rescate.json', {}) or {}
tels = {re.sub(r'\D', '', str(o.get('phone') or ''))[-10:] for o in P}
env = [c for c, r in res.items() if isinstance(r.get('texto'), float) or r.get('plantilla')]
recup = [c for c in env if c[-10:] in tels]
recup_plata = sum(o.get('total') or 0 for o in P if re.sub(r'\D', '', str(o.get('phone') or ''))[-10:] in {c[-10:] for c in recup} and 'CANCEL' not in o['status'])

# Garantías y recompra
gar = collections.Counter(v.get('categoria') for v in (carga('garantias_estado.json', {}) or {}).values())
rec = carga('recompra_hoy.json', []) or []
rec_plata = sum(r.get('total') or 0 for r in rec) // max(1, 1)

def semaforo(v, verde, amarillo, alto_es_bueno=True):
    if alto_es_bueno: return 'ok' if v >= verde else 'ojo' if v >= amarillo else 'mal'
    return 'ok' if v <= verde else 'ojo' if v <= amarillo else 'mal'
E = [  # (nombre, cifra grande, explicación, estado)
    ('Venta en el chat', str(A['entro']), f"pedidos entraron ayer · {plata(A['plata'])} vendidos", semaforo(A['entro'], 80, 50)),
    ('Subida a Dropi', str(err_sub), 'pedidos trabados en Lucid con «Error al subir»', semaforo(err_sub, 5, 20, False)),
    ('Confirmación', f'{conf_rob} %', f"confirmó el robot ayer, sin persona (semana: {conf_sem} %)", semaforo(conf_rob, 80, 60)),
    ('Rescate de chats', str(sin_si), f"recibieron el resumen y no dijeron «sí» · {len(env)} rescatados, {len(recup)} compraron", 'nuevo'),
    ('Despacho', str(len(viejos)), f"pedidos con 3 días o más en bodega sin salir (de {len(quietos)} quietos)", semaforo(len(viejos), 5, 20, False)),
    ('Entrega', f'{tasa} %', f"entregados de los resueltos en 30 días · {len(ofi)} esperan en oficina", semaforo(tasa, 90, 80)),
    ('Garantías', str(sum(gar.values())), f"casos atendidos · {gar.get('VERIFICAR', 0)} por verificar", semaforo(gar.get('VERIFICAR', 0), 5, 15, False)),
    ('Recompra', str(len(rec)), f"clientes con entrega de hace un mes listos para volver a comprar", 'espera'),
    ('Plata', mill(recaudo), f"recaudado en 30 días · {mill(sum(o.get('total') or 0 for o in camino + ofi))} en camino", 'ok'),
]
# El hallazgo del día: la mayor plata quieta
op = [(sum(o.get('total') or 0 for o in ofi), f"{len(ofi)} pedidos esperan en oficinas de transportadora: {mill(sum(o.get('total') or 0 for o in ofi))} por cobrar"),
      (len(rec) * 99000, f"{len(rec)} clientes ya recibieron y están listos para recompra: falta su «sí» para activarla"),
      (err_sub * 120000, f"{err_sub} pedidos trabados en Lucid sin subir a Dropi")]
hallazgo = max(op)[1]

COL = {'ok': 'Va bien', 'ojo': 'Ojo', 'mal': 'Atender hoy', 'nuevo': 'Nuevo hoy', 'espera': 'Espera su «sí»'}
est = ''.join(f'''<li class="st {e}"><span class="n">{i+1}</span><div><h3>{html.escape(t)}</h3><b>{html.escape(v)}</b>
<p>{html.escape(x)}</p><em>{COL[e]}</em></div></li>''' for i, (t, v, x, e) in enumerate(E))
dias10 = {d: c for d, c in por_dia.items() if hoy - datetime.timedelta(days=9) <= d < hoy and d.strftime('%d-%m') != '30-11'}
mx = max([c['entro'] for c in dias10.values()] + [1])
barras = ''.join(f'''<div class="bar"><span class="d">{d.strftime('%d-%m')}</span><div class="tr"><i class="r" style="width:{100*c['robot']/mx:.1f}%"></i><i class="p" style="width:{100*c['persona']/mx:.1f}%"></i><i class="c" style="width:{100*c['cancel']/mx:.1f}%"></i></div><span class="v">{c['entro']}</span></div>''' for d, c in dias10.items())
viejos_tab = ''.join(f"<tr><td>{o['id']}</td><td>{html.escape(o.get('city') or '').title()}</td><td>{html.escape((o.get('dc') or '').title().replace('Interrapidisimo','Inter'))}</td><td>{ {'EN PROCESAMIENTO':'Procesando','PREPARADO PARA TRANSPORTADORA':'Preparado','GUIA_GENERADA':'Con guía','PENDIENTE':'Pendiente'}.get(o['status'], o['status'].title())}</td><td>{(hoy-dia(o)).days} d</td></tr>" for o in sorted(viejos, key=dia)[:15])

out = f'''<title>Ecommerce automático</title>
<meta name="claude:search" content="Tablero diario del negocio de punta a punta: venta en el chat, subida a Dropi, confirmación, rescate, despacho, entrega, garantías, recompra y plata. Cada estación muestra su número del día con un semáforo. Parece una línea de producción con estaciones.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@112,800&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>
/* VOICE trabajo: tablero diario para el dueño
   IDEA una línea de producción: el pedido avanza estación por estación, de la venta a la plata
   PICTURE la línea de 9 estaciones con su número grande y su semáforo
   COLOUR blanco, tinta verde muy oscura, verde Toro Verde dominante, ámbar para ojo, rojo para atender
   TYPE Archivo ancho 800 + Inter
   LAYOUT título-hallazgo arriba, línea de estaciones a lo ancho, abajo ventas por día y pedidos quietos */
:root{{color-scheme:light dark;--bg:light-dark(#fff,#0b1510);--ink:light-dark(#0f2a1a,#e6f2ea);--soft:light-dark(#5b6f62,#9fb3a6);--g:light-dark(#1e7a3c,#4cc274);--gt:light-dark(#e8f4ec,#12301d);--a:light-dark(#b7791f,#f0b44c);--at:light-dark(#fbf1df,#33270f);--r:light-dark(#c62828,#ff6b6b);--rt:light-dark(#fbe4e4,#3a1515);--line:light-dark(#d5e2d9,#24382b)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,sans-serif;margin:0;overflow-x:clip}}
.band{{padding-block:clamp(24px,4vw,48px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}}
.wrap{{max-width:1240px;margin:0 auto}}
.top{{background:var(--g);color:#fff}}
.top small{{opacity:.85;font-size:14px}}
h1{{font:800 clamp(28px,4.4vw,48px)/1.05 Archivo,sans-serif;font-stretch:112%;letter-spacing:-.02em;margin:.2em 0 .3em;max-width:24ch}}
.top p{{margin:0;font-size:17px;max-width:62ch}}
ol{{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;border-top:3px solid var(--ink)}}
.st{{display:flex;gap:12px;padding:18px 16px 20px 0;border-bottom:1px solid var(--line);position:relative}}
.st .n{{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:800 14px Archivo,sans-serif;background:var(--gt);color:var(--g)}}
.st h3{{margin:2px 0 4px;font-size:15px;font-weight:600}}
.st b{{display:block;font:800 clamp(30px,3.6vw,40px)/1 Archivo,sans-serif;font-stretch:112%;letter-spacing:-.02em;white-space:nowrap}}
.st p{{margin:6px 0 8px;color:var(--soft);font-size:14px}}
.st em{{font-style:normal;font-size:13px;font-weight:600;padding:2px 8px;border-radius:99px;background:var(--gt);color:var(--g)}}
.st.ojo em,.st.espera em{{background:var(--at);color:var(--a)}}.st.ojo .n,.st.espera .n{{background:var(--at);color:var(--a)}}
.st.mal em{{background:var(--rt);color:var(--r)}}.st.mal .n{{background:var(--r);color:#fff}}
.st.nuevo em{{background:var(--g);color:#fff}}
.grid{{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:clamp(20px,4vw,48px)}}
h2{{font:800 22px/1.15 Archivo,sans-serif;font-stretch:112%;margin:0 0 4px}}
.sub{{color:var(--soft);font-size:14px;margin:0 0 14px}}
.bar{{display:grid;grid-template-columns:44px minmax(0,1fr) 32px;gap:8px;align-items:center;margin:5px 0;font-size:13px}}
.tr{{display:flex;height:16px}}.tr i{{display:block;height:100%}}
.r{{background:var(--g)}}.p{{background:var(--a)}}.c{{background:var(--r);opacity:.6}}
.v{{text-align:right;font-variant-numeric:tabular-nums}}.d{{color:var(--soft)}}
.ley{{display:flex;flex-wrap:wrap;gap:14px;font-size:13px;color:var(--soft);margin-top:10px}}.ley i{{display:inline-block;width:10px;height:10px;margin-right:5px}}
.scroll{{overflow-x:auto}}table{{border-collapse:collapse;width:100%;font-size:14px}}th,td{{text-align:left;padding:7px 6px;border-bottom:1px solid var(--line)}}th{{font-weight:600;color:var(--soft)}}
td:last-child,th:last-child{{text-align:right;white-space:nowrap}}
foot{{display:block;color:var(--soft);font-size:13px}}
@media(max-width:760px){{.grid{{grid-template-columns:minmax(0,1fr)}}ol{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
@media(max-width:480px){{ol{{grid-template-columns:minmax(0,1fr)}}}}
@media(max-width:600px){{table{{font-size:13px}}th,td{{padding:6px 4px}}}}
</style>
<header class="band top"><div class="wrap"><small>Toro Verde · ecommerce automático · {ahora.strftime('%d-%m-%Y %I:%M %p').lower()}</small>
<h1>{html.escape(hallazgo)}</h1>
<p>Ayer entraron {A['entro']} pedidos y el robot confirmó el {conf_rob} % sin ayuda. En la última semana se vendieron {mill(ventas_sem)} confirmados.</p></div></header>
<section class="band"><div class="wrap"><ol>{est}</ol></div></section>
<section class="band" style="padding-top:0"><div class="wrap grid">
<div><h2>Pedidos por día y quién los confirmó</h2><p class="sub">Últimos 9 días cerrados</p>{barras}
<div class="ley"><span><i class="r"></i>Robot</span><span><i class="p"></i>Persona</span><span><i class="c"></i>Cancelado</span></div></div>
<div><h2>Pedidos quietos en bodega (3 días o más)</h2><p class="sub">{len(viejos)} pedidos · el robot los reporta a Supli a las 4:30 p. m.</p>
<div class="scroll"><table><thead><tr><th>Pedido</th><th>Ciudad</th><th>Transp.</th><th>Estado</th><th>Días</th></tr></thead><tbody>{viejos_tab or '<tr><td colspan=5>Ninguno 🎉</td></tr>'}</tbody></table></div></div>
</div></section>
<footer class="band" style="padding-top:0"><div class="wrap"><foot>Fuentes: Dropi (pedidos de 30 días), Lucid (embudo de ventas), registros del robot. Se actualiza solo en cada vuelta del robot. Los anuncios de Meta aún no están conectados a este tablero.</foot></div></footer>
'''
open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/robot/ecommerce.html', 'w').write(out)
json.dump({'fecha': str(hoy), 'estaciones': E, 'hallazgo': hallazgo}, open(os.path.join(D, 'ecommerce.json'), 'w'), ensure_ascii=False)
print('ECOMMERCE', hallazgo)
