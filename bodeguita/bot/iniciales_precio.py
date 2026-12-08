# Agrega el precio en TEXTO al mensaje inicial (campo 332832) de los productos que no lo tienen,
# y acorta esperas de más de 10 s. Respaldo previo en botf/2dic/332832_8dic.json. --aplicar para escribir.
import json,sys,time,urllib.request,urllib.parse
API='https://panel.lucidbot.co/api';H={'X-ACCESS-TOKEN':'proxy-injected'}
def get(p): return json.loads(urllib.request.urlopen(urllib.request.Request(API+p,headers=H),timeout=60).read().decode())
assert 'bodeguita' in get('/accounts/me')['name'].lower()
PRECIO={
 'AFILADOR DE CADENA':'💰 *Precio: $129.000*\n🚚 Envío gratis a toda Colombia y *pagas al recibir*.\n📦 Trae la estructura, 3 limas de diamante y la guía de ángulos.',
 'TENSOR DE CADENA':'💰 *1 tensor: $75.900*\n💰 *2 tensores: $99.900*\n🚚 Envío gratis y *pagas al recibir*.',
 'Duo pelador raspador de verduras':'💰 *Combo: $85.900*\n🚚 Envío gratis y *pagas al recibir*.',
 'LUCES MANDALA SOLAR':'💰 *3 lámparas: $109.900*\n💰 *6 lámparas: $199.900*\n💰 *9 lámparas: $259.900*\n🚚 Envío gratis y *pagas al recibir*.',
}
g=get('/accounts/bot_fields/332832');d=json.loads(g['value'])
base=int(time.time()*1000);n=0
for p in d['mensajes_iniciales']:
    nom=p['nombre_del_producto'].strip()
    ms=p.get('mensaje_inicial') or []
    for m in ms:
        if m['type']=='mensaje_inicial_espera' and str(m['content']).isdigit() and int(m['content'])>10:
            print(nom,': espera',m['content'],'-> 5');m['content']='5'
    if nom in PRECIO and not any(m['type']=='mensaje_inicial_texto' and ('$' in m['content']) for m in ms):
        # antes de la última pregunta (ciudad/pack)
        k=max(i for i,m in enumerate(ms) if m['type']=='mensaje_inicial_texto')
        n+=1;ms.insert(k,{'type':'mensaje_inicial_texto','content':PRECIO[nom],'id':base+n})
        print(nom,': precio agregado antes de «',ms[k+1]['content'][:40],'»')
if '--aplicar' in sys.argv:
    v=urllib.parse.urlencode({'value':json.dumps(d,ensure_ascii=False)}).encode()
    print(urllib.request.urlopen(urllib.request.Request(API+'/accounts/bot_fields/332832',data=v,method='POST',headers={**H,'Content-Type':'application/x-www-form-urlencoded'}),timeout=60).status)
    d2=json.loads(get('/accounts/bot_fields/332832')['value'])
    print('verifica',sum(1 for p in d2['mensajes_iniciales'] for m in p.get('mensaje_inicial') or [] if m['type']=='mensaje_inicial_texto' and 'pagas al recibir*.' in m['content']))
