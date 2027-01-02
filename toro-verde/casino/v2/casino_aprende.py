# 8 p. m.: cuántas ventas trae cada mensaje (por envío) y sube el peso del que más vende. Escribe casino/pesos.json y casino/aprende.txt
import json,os,sys,datetime
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,'.')
from comun import *
reg=json.load(open('casino/enviados.json')) if os.path.exists('casino/enviados.json') else {}
env={};var={}
for l in open('casino/variantes.txt') if os.path.exists('casino/variantes.txt') else []:
    c,k,f=l.split(); var[c]=k; env[k]=env.get(k,0)+1
ven={}
for r in oportunidades():
    c=str(r['contact_id'])
    if c in reg and c in var:
        f=datetime.datetime.fromisoformat(r['created_at']).replace(tzinfo=datetime.timezone.utc).astimezone(BOG).isoformat()
        if f>=reg[c]: ven[var[c]]=ven.get(var[c],0)+1
pesos={k:round(1+20*((ven.get(k,0)+0.5)/(env[k]+10)),2) for k in env}
json.dump(pesos,open('casino/pesos.json','w'))
txt=' · '.join(f'mensaje {k}: {ven.get(k,0)} ventas de {env[k]} envíos (peso {pesos[k]})' for k in sorted(env))
open('casino/aprende.txt','w').write(txt); print(txt)
