# Qué versión del mensaje inicial del shampoo recibió cada contacto (últimos 7 días) y si terminó en pedido.
import json,urllib.request,time,datetime as dt,re,collections
API='https://panel.lucidbot.co/api'
def get(p,n=0):
    try: return json.loads(urllib.request.urlopen(urllib.request.Request(API+p,headers={'X-ACCESS-TOKEN':'proxy-injected'}),timeout=60).read().decode())
    except urllib.error.HTTPError as e:
        if e.code==429 and n<6: time.sleep(3*(n+1)); return get(p,n+1)
        raise
assert 'bodeguita' in get('/accounts/me')['name'].lower()
c=json.load(open('contactos.json'))
ops,o=[],0
while True:
    d=get(f'/pipelines/705299/opportunities?limit=100&offset={o}');d=d.get('data',d);ops+=d
    if len(d)<100:break
    o+=100
ped=collections.defaultdict(list)
for x in ops: ped[str(x['contact_id'])].append(x['created_at'])
desde=dt.datetime(2026,11,25,5,tzinfo=dt.timezone.utc)
def ts(s):
    try: return dt.datetime.fromisoformat(s.replace('Z','+00:00'))
    except: return None
V={'C «¿Y si cubrir las canas…?»':'Y SI CUBRIR LAS CANAS','A «¿Te cansa ver…?»':'Te cansa ver que las canas','B «🖤 ¿Te cubres las canas…?»':'Te cubres las canas y al poco'}
res=collections.defaultdict(lambda:[0,0,[]])
sh=[k for k,v in c.items() if v['prod'].startswith('SH CUBRE') and (ts(v['last'] or '') or desde)>=desde]
print('contactos SH con actividad desde 25-nov:',len(sh),flush=True)
for k in sh:
    try: m=get(f'/contacts/{k}/messages?limit=200'); m=m.get('data',m)
    except Exception: continue
    m=m if isinstance(m,str) else json.dumps(m,ensure_ascii=False)
    # fecha del primer mensaje de bienvenida de cada versión
    vv=None;fecha=None
    for b in re.split(r'\n\n(?=(?:Usuario|Yo) \()',m):
        for nom,mk in V.items():
            if b.startswith('Yo') and mk in b:
                vv=nom;f=re.match(r'Yo \((\d+)-(\d+)-(\d+) (\d+):(\d+)(am|pm)\)',b)
                if f:
                    y,mo,da,h,mi,ap=f.groups();h=int(h)%12+(12 if ap=='pm' else 0)
                    fecha=dt.datetime(int(y),int(mo),int(da),h,int(mi))+dt.timedelta(hours=5)  # hora Bogotá -> UTC
                break
        if vv: break
    if not vv or not fecha or fecha<dt.datetime(2026,11,25,5): continue
    res[vv][0]+=1
    p=[x for x in ped.get(k,[]) if dt.datetime.fromisoformat(x)>=fecha-dt.timedelta(minutes=5)]
    if p: res[vv][1]+=1; res[vv][2].append(k[-4:])
    time.sleep(0.25)
print('VERSIÓN | RECIBIERON | PIDIERON | CONVERSIÓN')
for v,(n,p,l) in sorted(res.items(),key=lambda x:-x[1][0]): print(f'{v} | {n} | {p} | {100*p/n if n else 0:.1f}% |',' '.join(l))
