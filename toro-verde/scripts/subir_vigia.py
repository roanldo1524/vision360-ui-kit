# Busca pedidos que Lucid no pudo subir a Lucid Sales (ok:false) en las últimas 48 h, los corrige con regalo/fix2.py y los reenvía.
# No reintenta si: ya tiene pedido en Dropi (dropi_order_id), es falta de stock, canceló, está en no_subir.txt o ya lleva 3 intentos.
import json,urllib.request,urllib.parse,subprocess,datetime as dt,time,sys,os
K=open('lucidbot.key').read().strip(); API='https://panel.lucidbot.co/api'
def g(u):
    d=json.loads(urllib.request.urlopen(urllib.request.Request(API+u,headers={'X-ACCESS-TOKEN':K}),timeout=60).read())
    return d.get('data',d) if isinstance(d,dict) else d
def campo(c,i):
    try: return str(g(f'/contacts/{c}/custom_fields/{i}').get('value') or '')
    except Exception: return ''
def log(*a): print(dt.datetime.utcnow().strftime('%m-%d %H:%M'),*a,flush=True)
def vuelta():
    o={}
    for off in range(0,4000,100):
        d=g(f'/pipelines/705299/opportunities?limit=100&offset={off}')
        d=d if isinstance(d,list) else d.get('data',[])
        for x in d: o[x['id']]=x
        if len(d)<100: break
    now=dt.datetime.utcnow(); cs=set()
    for x in o.values():
        if now-dt.datetime.strptime(x['created_at'],'%Y-%m-%d %H:%M:%S')<dt.timedelta(hours=48): cs.add(x['contact_id'])
    nos=set(open('no_subir.txt').read().split()) if os.path.exists('no_subir.txt') else set()
    ya=open('ya_subidos.txt').read().split() if os.path.exists('ya_subidos.txt') else []
    fix=[]; malos=0
    for c in sorted(cs):
        v=campo(c,386920)
        if not v or '"ok":true' in v: continue
        malos+=1
        if c in nos: continue
        low=v.lower()
        if any(w in low for w in ['stock','inventario','agotad','existencia']): log('SIN_STOCK',c,'(lo sube Ronald a mano)'); continue
        if campo(c,696130).strip(): log('YA_EN_DROPI',c,'no se reintenta'); open('no_subir.txt','a').write(c+'\n'); continue
        if ya.count(c)>=3: log('OJO_3_INTENTOS',c,v[:100]); continue
        try:
            msgs=urllib.request.urlopen(urllib.request.Request(API+f'/contacts/{c}/messages',headers={'X-ACCESS-TOKEN':K}),timeout=60).read()
            q=subprocess.run(['python3','-I','-W','ignore','cancela.py'],input=msgs,capture_output=True).stdout.decode()
            if q.startswith('CANCELA'): log('CANCELA',c,q.strip()[:80]); continue
        except Exception: pass
        res=g(f'/contacts/{c}/custom_fields/880500'); json.dump(res,open(f'regalo/{c}.json','w'))
        if subprocess.run(['python3','-I','regalo/fix2.py',c],capture_output=True).returncode!=0: log('NO_SE_PUDO_CORREGIR',c,v[:100]); continue
        nuevo=open(f'regalo/{c}_nuevo.txt').read()
        urllib.request.urlopen(urllib.request.Request(API+f'/contacts/{c}/custom_fields/880500',data=urllib.parse.urlencode({'value':nuevo}).encode(),headers={'X-ACCESS-TOKEN':K}),timeout=60).read()
        urllib.request.urlopen(urllib.request.Request(API+f'/contacts/{c}/send/1773882547097',method='POST',headers={'X-ACCESS-TOKEN':K}),timeout=60).read()
        open('ya_subidos.txt','a').write(c+'\n'); fix.append((c,v[:90]))
    if fix: time.sleep(60)
    for c,v in fix: log('SUBIDO' if '"ok":true' in campo(c,386920) else 'SIGUE_FALLANDO',c,'antes:',v)
    log('VUELTA',len(cs),'chats con pedido en 48h;',malos,'con error;',len(fix),'reenviados')
if '--vigilar' in sys.argv:
    while True:
        h=(dt.datetime.utcnow()-dt.timedelta(hours=5)).hour
        if 7<=h<21:
            try: vuelta()
            except Exception as e: log('ERR',e)
        time.sleep(900)
else: vuelta()
