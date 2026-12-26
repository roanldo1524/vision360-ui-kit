# Vigila las reglas del bot (campo 456432). Si alguien/Lucid Sales las vuelve a la versión vieja (sin la regla 0 ni la 78),
# pone la última versión buena conocida (botf/reglas_bueno.json). Si están bien, guarda esa versión como la buena
# (así respeta cambios legítimos, p. ej. poma_restaurar.py).
import json,urllib.request,urllib.parse,sys,time,datetime,os
K=open('lucidbot.key').read().strip(); API='https://panel.lucidbot.co/api'
F='botf/reglas_bueno.json'
def leer():
    d=json.loads(urllib.request.urlopen(urllib.request.Request(API+'/accounts/bot_fields/456432',headers={'X-ACCESS-TOKEN':K}),timeout=60).read()); d=d.get('data',d); return d.get('value') or ''
def sana(v):
    try: L=json.loads(v)
    except Exception: return False
    ids={x.split(' - ')[0] for x in L}
    return '0' in ids and '78' in ids
def vuelta():
    v=leer(); t=datetime.datetime.now(datetime.UTC).isoformat()[:19]
    if sana(v):
        open(F,'w').write(v); print(t,'OK',flush=True); return
    b=open(F).read()
    urllib.request.urlopen(urllib.request.Request(API+'/accounts/bot_fields/456432',data=urllib.parse.urlencode({'value':b}).encode(),headers={'X-ACCESS-TOKEN':K,'Content-Type':'application/x-www-form-urlencoded'},method='POST'),timeout=60).read()
    n=len(json.loads(v)) if v.startswith('[') else -1
    print(t,'REVERTIDO',n,'-> RESTAURADO' if leer()==b else '-> FALLO',flush=True)
if '--vigilar' in sys.argv:
    while True:
        try: vuelta()
        except Exception as e: print('ERR',e,flush=True)
        time.sleep(300)
else: vuelta()
