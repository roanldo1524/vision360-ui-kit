# Vuelve a poner la regla 0 (premio BODEGUITA10 del casino y la fuente), la 0B (cierre) y las reglas 24 y 96 anuladas
# en Reglas_adicionales2 (456432), cuando Lucid las borra. Después correr faq_en_reglas.py para la 0C.
import json,urllib.request,urllib.parse,os,time
API='https://panel.lucidbot.co/api';H={'X-ACCESS-TOKEN':'proxy-injected'}
S='/tmp/claude-0/-home-user-vision360-ui-kit/40215387-c828-577f-82b5-c3d3e4739b34/scratchpad/botf'
def get(p): return json.loads(urllib.request.urlopen(urllib.request.Request(API+p,headers=H),timeout=60).read().decode())
def L(p):
    b=json.load(open(p));b=b.get('value',b) if isinstance(b,dict) else b;return json.loads(b) if isinstance(b,str) else b
assert 'bodeguita' in get('/accounts/me')['name'].lower()
g=get('/accounts/bot_fields/456432');cur=json.loads(g['value'])
json.dump(g,open(f'{S}/456432_antes_restaurar_{int(time.time())}.json','w'),ensure_ascii=False)
viejo=L(f'{S}/456432_antes_fuente.json'); r0=[r for r in viejo if r.startswith('0 - ')][0]
r0=r0.replace('ESTA REGLA MANDA SOBRE LAS DE DESCUENTOS (14, 24, 86 y 96).','ESTA REGLA MANDA SOBRE LAS DE DESCUENTOS (14, 24, 86 y 96): el premio SÍ se aplica con pago contra entrega.')
r0+=('10. 🪙 FUENTE DE LOS DESEOS: funciona igual que el casino. Si el cliente escribe «Pedí mi deseo en la fuente de La Bodeguita», '
     '«fuente de los deseos», «monedas», «mi deseo» o trae BODEGUITA10, felicítalo con «¡Tu deseo se cumplió! ✨ Tu 10% ya quedó apartado» '
     'y aplica los puntos 2 a 8. En la nota del pedido escribe «FUENTE BODEGUITA10 – precio con 10%: $X (normal $Y)».\n'
     '11. NUNCA digas que BODEGUITA10 es un código externo o que no es nuestro: es el premio oficial de La Bodeguita.\n')
d8=L(f'{S}/2dic/456432_antes_0C.json')
r0B=[r for r in d8 if r.startswith('0B - ')][0]
an={r[:3]:r for r in d8 if r.startswith(('24 -','96 -'))}
new=[r for r in cur if not r.startswith(('0 - ','0B - '))]
new=[an.get(r[:3],r) if r.startswith(('24 -','96 -')) else r for r in new]
new=[r0,r0B]+new
data=urllib.parse.urlencode({'value':json.dumps(new,ensure_ascii=False)}).encode()
print(urllib.request.urlopen(urllib.request.Request(API+'/accounts/bot_fields/456432',data=data,method='POST',headers={**H,'Content-Type':'application/x-www-form-urlencoded'}),timeout=60).status)
v=json.loads(get('/accounts/bot_fields/456432')['value'])
print('verifica: regla0',v[0][:40],'| 0B',v[1][:20],'| 24 anulada',any(r.startswith('24 - (ANULADA') for r in v),'| 96 anulada',any(r.startswith('96 - (ANULADA') for r in v),'| total',len(v))
