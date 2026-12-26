# Ventas del casino en un día: pedidos del embudo 705299 creados ese día por personas que recibieron el casino antes del pedido.
import json,os,sys,datetime
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,'.')
from comun import *
dia=sys.argv[1] if len(sys.argv)>1 else ahora().date().isoformat()
reg=json.load(open('casino/enviados.json')) if os.path.exists('casino/enviados.json') else {}
n=0;plata=0;por_msj={}
var={}
for l in open('casino/variantes.txt') if os.path.exists('casino/variantes.txt') else []:
    c,k,f=l.split(); var[c]=k
for r in oportunidades():
    c=str(r['contact_id']); f=r.get('created_at') or ''
    if c not in reg: continue
    fb=(datetime.datetime.fromisoformat(f).replace(tzinfo=datetime.timezone.utc)).astimezone(BOG)
    if fb.date().isoformat()!=dia or fb.isoformat()<reg[c]: continue
    n+=1; v=float(r.get('value') or 0); plata+=v; k=var.get(c,'?'); por_msj[k]=por_msj.get(k,0)+1
print(dia,'VENTAS',n,'PLATA',int(plata),'META',3500000,'POR_MENSAJE',por_msj)
