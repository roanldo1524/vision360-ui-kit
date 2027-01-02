import json,urllib.request,urllib.parse,time,datetime,re
API='https://panel.lucidbot.co/api'; K=open('lucidbot.key').read().strip()
BOG=datetime.timezone(datetime.timedelta(hours=-5))
def _req(p,data=None,method='GET',ctype='application/json'):
    for i in range(6):
        try:
            r=urllib.request.Request(API+p,data=data,headers={'X-ACCESS-TOKEN':K,'Content-Type':ctype},method=method)
            return urllib.request.urlopen(r,timeout=45).read().decode()
        except urllib.error.HTTPError as e:
            if e.code==429: time.sleep(25); continue
            raise
        except Exception:
            time.sleep(5)
    raise RuntimeError('lucid no responde '+p)
def get(p):
    d=json.loads(_req(p)); return d.get('data',d) if isinstance(d,dict) else d
def post(p,b): return _req(p,json.dumps(b).encode(),'POST')
def oportunidades():
    out=[];o=0
    while o<60000:
        d=get(f'/pipelines/705299/opportunities?limit=100&offset={o}')
        out+=d
        if len(d)<100: break
        o+=100
    return out
def chat(c,n=30):
    t=get(f'/contacts/{c}/messages?limit={n}')
    return t if isinstance(t,str) else json.dumps(t,ensure_ascii=False)
def partes(t):
    return [l for l in re.split(r'\n(?=(?:Yo|Usuario) \()',t) if l.strip()]
def fecha_msg(l):
    m=re.match(r'(?:Yo|Usuario) \((\d{4}-\d{2}-\d{2}) (\d{1,2}):(\d{2})(am|pm)\)',l)
    if not m: return None
    h=int(m.group(2))%12+(12 if m.group(4)=='pm' else 0)
    return datetime.datetime.fromisoformat(m.group(1)).replace(hour=h,minute=int(m.group(3)),tzinfo=BOG)
NO_RE=re.compile(r'\b(no (me )?(interesa|mand|escrib|molest)|no m[aá]s|ya no|stop|salir|spam|bloque|deja de|dejen de|no gracias)',re.I)
PEDIDO_RE=re.compile(r'resumen de (tu|su) pedido|total (del )?pedido|confirmar pedido|n[uú]mero de gu[ií]a|\bgu[ií]a\b|ya (ped[ií]|compr[eé]|hice el pedido)|ya me (lleg|enviaron|mandaron)|mi pedido|garant[ií]a|reclamo|no me ha llegado|no sirvi[oó]|devoluci[oó]n',re.I)
PROCESO_USR=re.compile(r'\b(c[eé]dula|cc\s*\d|barrio|calle|carrera|cra\.?|cll\.?|vereda|finca|manzana|mz|diagonal|transversal|oficina|interrapid)|\d{7,10}\b',re.I)
PROCESO_YO=re.compile(r'confirm(a|ar|e) (tus|sus) datos|nombre completo|direcci[oó]n completa|(tu|su) c[eé]dula|¿lo confirmamos',re.I)
def ahora(): return datetime.datetime.now(BOG)
