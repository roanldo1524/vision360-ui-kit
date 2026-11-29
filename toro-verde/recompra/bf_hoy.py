# Ventas de HOY: difusión (etiqueta OFERTA BLACK FRIDAY y no está en bf_enviados), envíos de ayer y resto (pauta).
import re,json,urllib.request,urllib.error,time,datetime,collections,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API='https://panel.lucidbot.co/api'
def get(p):
    for t in range(6):
        try: return json.loads(urllib.request.urlopen(urllib.request.Request(API+p,headers={'X-ACCESS-TOKEN':'x'}),timeout=60).read())
        except urllib.error.HTTPError as e:
            if e.code==429: time.sleep(5); continue
            return {}
        except Exception: time.sleep(3)
    return {}
env={l.split('|')[0] for l in open('bf_enviados.txt')}
v={};o=0
while True:
    d=get(f'/pipelines/705299/opportunities?limit=100&offset={o}'); d=d.get('data',d)
    if not isinstance(d,list): break
    for r in d:
        if (r.get('created_at') or '')>='2026-11-29 05:00': v[str(r['id'])]=r
    if len(d)<100: break
    o+=100
dif=[];ay=[];otros=[]
for r in v.values():
    c=str(r['contact_id']); val=int(float(r.get('value') or 0))
    if c in env: ay.append(val); continue
    tg={t.get('name') for t in (get(f'/contacts/{c}/tags') or []) if isinstance(t,dict)}
    if 'OFERTA BLACK FRIDAY' in tg:
        # El embudo a veces queda con $0 o $99.000 aunque el pedido sea otro: manda el último «Resumen de tu pedido» del chat.
        if val in (0, 99000, 94050):
            m=get(f'/contacts/{c}/messages?limit=25'); m=m.get('data',m) if isinstance(m,dict) else m
            t=m if isinstance(m,str) else json.dumps(m,ensure_ascii=False); k=t.rfind('Resumen de tu pedido')
            x=re.search(r'Total pedido:\*?\s*💰?\s*\$?\s*([\d\.]+)',t[k:k+700]) if k>=0 else None
            if x: val=int(x.group(1).replace('.',''))
        dif.append(val)
    else: otros.append(val)
print((datetime.datetime.now(datetime.UTC)-datetime.timedelta(hours=5)).strftime('%d-%m %H:%M'))
print('DIFUSION HOY',len(dif),sum(dif),dict(collections.Counter(dif)))
print('de ayer, pedidos hoy',len(ay),sum(ay)); print('otros (pauta)',len(otros),sum(otros)); print('TOTAL DIA',len(v))
