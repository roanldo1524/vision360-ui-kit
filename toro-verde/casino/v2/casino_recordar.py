# Empujón de las 8 p. m.: a quien recibió el casino HOY, nunca compró y no ha pedido. Uso: python3 -I casino_recordar.py [--prueba]
import json,os,sys,time,random,urllib.parse,re
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,'.')
from comun import *
if os.path.exists('casino/PAUSA') and '--enviar' in sys.argv+['--enviar'] : print('CASINO_EN_PAUSA', open('casino/PAUSA').read().strip()); sys.exit(0)
PRUEBA='--prueba' in sys.argv
if not PRUEBA and not (19<=ahora().hour<21): print('FUERA_DE_HORARIO'); sys.exit(0)
reg=json.load(open('casino/enviados.json')) if os.path.exists('casino/enviados.json') else {}
hoy=ahora().date().isoformat()
compraron={str(r['contact_id']) for r in oportunidades()}
hechos=set(open('casino/recordados.txt').read().split()) if os.path.exists('casino/recordados.txt') else set()
neg=set(json.load(open('casino/negados.json'))) if os.path.exists('casino/negados.json') else set()
lista=[c for c,f in reg.items() if f[:10]==hoy and c not in compraron and c not in hechos and c not in neg]
horas=max(1,24-ahora().hour)
IMAGEN='https://cdn.shopify.com/s/files/1/0687/6096/1211/files/casino-wa-777.jpg?v=1795398353'
MSJ=["🚨 {n}*tu premio se pierde a la medianoche*\n\nTe quedan *{h} horas* para reclamar *hasta $26.900 de descuento* + semilla de maíz criollo de regalo 🌽\n\nResponde *GANÉ EN EL CASINO* y te dejo el pedido listo 🚚 Pagas al recibir.\n\n¿No has jugado? Tus 3 tiros siguen aquí 👇\n{u}\n\n_Si no quieres recibir premios, responde NO_",
"⏰ {n}*últimas {h} horas* de tu premio del Casino Toro Verde\n\nA la medianoche se borra tu descuento de *hasta $26.900* y la semilla de regalo 🌽\n\nResponde *GANÉ EN EL CASINO* y te tomo el pedido ya; pagas cuando te llegue 📦\n\nO juega tus 3 tiros 👇\n{u}\n\n_Si no quieres recibir premios, responde NO_"]
ok=env=0
for c in lista:
  try:
    info=get(f'/contacts/{c}'); li=float(info.get('last_interaction') or 0)/1000
    if time.time()-li<3*3600 or time.time()-li>23*3600: continue
    t=chat(c,20)
    if PEDIDO_RE.search(t) or any(PROCESO_USR.search(p.split(':',1)[-1]) for p in partes(t) if p.startswith('Usuario')): continue
    us=[p for p in partes(t) if p.startswith('Usuario')]
    if us and NO_RE.search(us[-1]): continue
    nom=re.sub(r'[^A-Za-zÁÉÍÓÚáéíóúÑñ ]','',info.get('first_name') or '').strip().split(' ')[0].capitalize()
  except Exception: continue
  u='https://toroverde.co/pages/premios?n='+urllib.parse.quote(nom)+'&utm_source=whatsapp&utm_campaign=casino_8pm'
  txt=random.choice(MSJ).format(n=(nom+', ') if nom else '',h=horas,u=u)
  env+=1
  if PRUEBA:
    if env==1: print('EJEMPLO:\n'+txt)
    continue
  try:
    r=post(f'/contacts/{c}/send_content',{'messages':[{'message':{'attachment':{'type':'image','payload':{'url':IMAGEN}}}},{'message':{'text':txt}}]})
    if 'true' in r: ok+=1; open('casino/recordados.txt','a').write(c+'\n')
  except Exception: pass
  time.sleep(0.6)
print('RECORDADOS',ok,'DE',env,'CANDIDATOS',len(lista))
