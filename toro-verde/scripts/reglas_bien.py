import json,urllib.request,urllib.parse,glob,sys,time,datetime
K=open('lucidbot.key').read().strip(); API='https://panel.lucidbot.co/api'
full=[x for x in json.loads(open('botf/456432_antes_00G_1796064985.txt').read()) if not x.startswith('00C')]
r84=[x for x in json.loads(open(sorted(glob.glob('botf/456432_antes_restaurar2_*.txt'))[-1]).read())]  # vieja (sin 78)
mine=open('regla78.txt').read().strip()
BUENO=json.dumps(full+[mine],ensure_ascii=False)
def leer():
    d=json.loads(urllib.request.urlopen(urllib.request.Request(API+'/accounts/bot_fields/456432',headers={'X-ACCESS-TOKEN':K}),timeout=60).read()); d=d.get('data',d); return d.get('value') or ''
def poner():
    urllib.request.urlopen(urllib.request.Request(API+'/accounts/bot_fields/456432',data=urllib.parse.urlencode({'value':BUENO}).encode(),headers={'X-ACCESS-TOKEN':K,'Content-Type':'application/x-www-form-urlencoded'},method='POST'),timeout=60).read()
def vuelta():
    v=leer()
    if v!=BUENO:
        n=len(json.loads(v)) if v.startswith('[') else -1
        poner(); ok=leer()==BUENO
        print(datetime.datetime.utcnow().isoformat()[:19],'REVERTIDO',n,'-> RESTAURADO' if ok else '-> FALLO',flush=True)
    else: print(datetime.datetime.utcnow().isoformat()[:19],'OK',flush=True)
if '--vigilar' in sys.argv:
    while True:
        try: vuelta()
        except Exception as e: print('ERR',e,flush=True)
        time.sleep(300)
else: vuelta()
