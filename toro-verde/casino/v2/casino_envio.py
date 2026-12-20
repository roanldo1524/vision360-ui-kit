# Casino Toro Verde v2 (16-12). Uso: python3 -I casino_envio.py [--enviar] [--max N]
# Solo a personas que NUNCA compraron (historial completo del embudo 705299), que no están en proceso de compra,
# sin garantías ni reclamos, que no dijeron NO, máximo 1 casino cada 7 días, ventana de WhatsApp abierta y 6 h callados.
import json,os,sys,random,time,datetime,urllib.parse,re
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,'.')
from comun import *
if os.path.exists('casino/PAUSA') and '--enviar' in sys.argv+['--enviar'] : print('CASINO_EN_PAUSA', open('casino/PAUSA').read().strip()); sys.exit(0)
ENVIAR='--enviar' in sys.argv
MAX=int(sys.argv[sys.argv.index('--max')+1]) if '--max' in sys.argv else 400
h=ahora().hour
if ENVIAR and not (7<=h<21): print('FUERA_DE_HORARIO'); sys.exit(0)
REG='casino/enviados.json'; reg=json.load(open(REG)) if os.path.exists(REG) else {}
NEG='casino/negados.json'; negados=set(json.load(open(NEG))) if os.path.exists(NEG) else set()
compraron={str(r['contact_id']) for r in oportunidades()}
ads=set(open('casino/ads.txt').read().split())
t0=time.time(); tibios={}
for ad in ads:
    try: d=get(f'/contacts/find_by_custom_field?field_id=728462&value={ad}')
    except Exception: continue
    for c in (d if isinstance(d,list) else []) or []:
        li=str(c.get('last_interaction') or '')
        try: t=float(li)/1000 if li.isdigit() else datetime.datetime.fromisoformat(li.replace('Z','+00:00')).timestamp()
        except Exception: continue
        if 6*3600<=t0-t<23*3600: tibios[str(c['id'])]=c.get('first_name') or ''
hace7=(ahora()-datetime.timedelta(days=7)).isoformat()
lista=[(c,n) for c,n in tibios.items() if c not in compraron and c not in negados and reg.get(c,'')<hace7]
print('TIBIOS',len(tibios),'YA_COMPRARON',sum(1 for c in tibios if c in compraron),'CANDIDATOS',len(lista),flush=True)
pesos=json.load(open('casino/pesos.json')) if os.path.exists('casino/pesos.json') else {}
IMAGEN='https://cdn.shopify.com/s/files/1/0687/6096/1211/files/casino-wa-777.jpg?v=1795398353'
MSJ=[
"{s} 🎰 *Ganaste 3 tiros GRATIS en el Casino Toro Verde*\n\nCon el 7-7-7 te llevas *hasta $26.900 de descuento* + semilla de maíz criollo de regalo 🌽\n\n👉 Juega aquí (10 segundos): {u}\n\n⏰ Se borra hoy a la medianoche · Pagas al recibir\n\n¿Es para potrero, cultivo o lote? Respóndeme aquí 👇\n\n_Si no quieres recibir premios, responde NO_",
"{s} 💰 *Tienes un premio guardado*: 3 tiros gratis para ganar *hasta $26.900 de descuento* en tu Toro Verde + semilla de regalo 🎰\n\n👉 Juega ahora: {u}\n\n⏰ Solo hoy · Pagas cuando te llegue 📦\n\n¿Para qué municipio sería el envío? Respóndeme aquí 👇\n\n_Si no quieres recibir premios, responde NO_",
"{s} 🌾 ¿Todavía con el monte encima? Hoy te toca un premio: *3 tiros gratis* en el Casino Toro Verde, *hasta $26.900 de descuento* + semilla de regalo 🎰\n\n👉 {u}\n\n⏰ Vence hoy a la medianoche · Pagas al recibir\n\n¿Qué maleza tienes? Cuéntame aquí 👇\n\n_Si no quieres recibir premios, responde NO_",
]
W=[float(pesos.get(str(i),1)) for i in range(len(MSJ))]
ok=fail=proceso=pedido=0
for c,nom in lista:
    if ok>=MAX or not (7<=ahora().hour<21 or not ENVIAR): break
    try:
        info=get(f'/contacts/{c}')
        li=float(info.get('last_interaction') or 0)/1000
        if time.time()-li<6*3600 or time.time()-li>=23*3600: continue
        t=chat(c,30); ps=partes(t)
        us=[p for p in ps if p.startswith('Usuario')]; yo=[p for p in ps if p.startswith('Yo')]
        if not ps: continue
        if us and (NO_RE.search(us[-1]) or re.fullmatch(r'Usuario \([^)]*\):\s*no\.?\s*',us[-1].strip(),re.I)):
            negados.add(c); json.dump(sorted(negados),open(NEG,'w')); continue
        if PEDIDO_RE.search(t): pedido+=1; continue
        if any(PROCESO_USR.search(p.split(':',1)[-1]) for p in us) or any(PROCESO_YO.search(p) for p in yo[-4:]): proceso+=1; continue
        if any('Casino Toro Verde' in p and (fecha_msg(p) or ahora())>=ahora()-datetime.timedelta(days=7) for p in yo): continue
        if any(re.search(r'[uú]ltimas unidades|[uU]LTIMAS UNIDADES',p) for p in yo): continue
    except Exception: continue
    n=re.sub(r'[^A-Za-zÁÉÍÓÚáéíóúÑñ ]','',nom).strip().split(' ')[0].capitalize() if nom else ''
    k=random.choices(range(len(MSJ)),weights=W)[0]
    u='https://toroverde.co/pages/premios?n='+urllib.parse.quote(n)+f'&utm_source=whatsapp&utm_campaign=casino&utm_content=m{k}'
    s=f"¡Hola {n}! 👋" if n else "¡Hola! 👋"
    if not ENVIAR:
        ok+=1
        if ok==1: print('EJEMPLO:\n'+MSJ[k].format(s=s,u=u))
        continue
    try:
        r=post(f'/contacts/{c}/send_content',{'messages':[{'message':{'attachment':{'type':'image','payload':{'url':IMAGEN}}}},{'message':{'text':MSJ[k].format(s=s,u=u)}}]})
        if 'true' in r:
            ok+=1; reg[c]=ahora().isoformat(); json.dump(reg,open(REG,'w'))
            open('casino/variantes.txt','a').write(f'{c} {k} {ahora().isoformat()}\n')
            try: post(f'/contacts/{c}/tags/461263',{})
            except Exception: pass
        else: fail+=1
    except Exception: fail+=1
    time.sleep(0.6)
print('ENVIADOS' if ENVIAR else 'ENVIARIA',ok,'FALLOS',fail,'EN_PROCESO',proceso,'CON_PEDIDO_EN_CHAT',pedido)
