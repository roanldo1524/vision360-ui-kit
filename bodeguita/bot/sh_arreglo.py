# Arreglos del SH Cubre Canas (2-dic). Solo datos de la ficha. --aplicar para escribir.
import json,sys,urllib.request,urllib.parse
API='https://panel.lucidbot.co/api';H={'X-ACCESS-TOKEN':'proxy-injected'}
def get(p): return json.loads(urllib.request.urlopen(urllib.request.Request(API+p,headers=H),timeout=60).read().decode())
assert 'bodeguita' in get('/accounts/me')['name'].lower()
f=get('/accounts/bot_fields/312704');cat=json.loads(f['value'])
json.dump(f,open('/tmp/claude-0/-home-user-vision360-ui-kit/40215387-c828-577f-82b5-c3d3e4739b34/scratchpad/botf/2dic/312704_antes_sh.json','w'),ensure_ascii=False)
p=[x for x in cat['catalogo_de_productos'] if x['nombre_del_producto'].startswith('SH CUBRE')][0]
FAQ=[
 ('¿Cuánto vale?','1 shampoo $69.900, 2 por $99.900 y 3 por $129.900. Envío gratis y pagas al recibir en tu casa. ¿Qué tono necesitas: negro, castaño oscuro, castaño claro o rubio?'),
 ('¿De verdad cubre las canas? Compré otro y no me funcionó','Te entiendo. Este no es un tinte de un solo uso: el color es progresivo. Lo aplicas con el cabello húmedo, desde la raíz hasta las puntas, y lo dejas actuar de 5 a 10 minutos en cada lavado; con cada aplicación el tono se va fijando. Además pagas solo cuando te llega y tienes garantía por defectos de fábrica.'),
 ('¿Cada cuánto lo uso? ¿Tengo que dejar mi shampoo?','Lo usas en tus lavados para ir cubriendo y mantener el color; puedes seguir con tu shampoo de siempre los otros días. Siempre déjalo actuar de 5 a 10 minutos.'),
 ('¿Cuánto trae?','Cada shampoo trae 250 ml.'),
 ('¿Tiene amoníaco? ¿Daña el cabello?','No tiene amoníaco ni parabenos y es apto para todo tipo de cabello, en hombres y mujeres.'),
 ('¿Tienen rojo, borgoña o cobrizo?','Esos tonos no los manejamos. Tenemos negro, castaño oscuro, castaño claro y rubio.'),
 ('¿Me deja el pelo rojizo?','Elige el tono más parecido a tu color natural (negro, castaño oscuro, castaño claro o rubio) para que el resultado se vea parejo.'),
 ('¿Es gratis o regalado?','El shampoo tiene costo desde $69.900. El obsequio es el colágeno capilar que va incluido con tu compra.'),
 ('Está caro','Te entiendo. Piensa que es un shampoo que usas en casa, sin pagar salón ni tintes que maltratan, con envío gratis y pago al recibir. Y si llevas 2 te quedan en $99.900 (cada uno sale a $49.950).'),
 ('¿Dónde están ubicados? ¿Tienen tienda?','Somos tienda virtual: te lo enviamos gratis a tu casa o a la oficina de la transportadora y pagas al recibir.'),
]
ya={x.get('pregunta','').strip().lower() for x in p['preguntas_frecuentes']}
p['preguntas_frecuentes']=[x for x in p['preguntas_frecuentes'] if x.get('pregunta','').strip().lower()!='hay color cobrizo?']
for q,r in FAQ:
    if q.lower() not in ya: p['preguntas_frecuentes'].append({'pregunta':q,'respuesta':r})
p['reglas']['regla_6']=("🛒 CIERRE DEL SHAMPOO CUBRE CANAS (manda sobre el guion):\n"
 "1. Si preguntan precio: responde en texto «1 shampoo $69.900, 2 por $99.900, 3 por $129.900, envío gratis y pagas al recibir» y pregunta el tono. Nunca respondas el precio con «¿Te gustaría 1 combo o 2 combos para regalo?».\n"
 "2. En la conversación llámalo «shampoo cubre canas Secreto de Ángeles». El nombre «SH CUBRE CANAS S ANGELES OBSEQUIO» va SOLO en el resumen del pedido y en Dropi (regla 5).\n"
 "3. Si dice «castaño», pregunta «¿oscuro o claro?». Si manda foto de su cabello, pregúntale cuál de los 4 tonos se parece más.\n"
 "4. Apenas tengas tono y cantidad, pide en ESE mismo mensaje: nombre completo, dirección con barrio y ciudad. Si ya los dio, NO los vuelvas a pedir: haz el resumen con el total y crea el pedido.\n"
 "5. Si el cliente desconfía porque otro shampoo no le funcionó: explica que el color es progresivo (5 a 10 minutos en cada lavado, de raíz a puntas), que paga al recibir y tiene garantía. No prometas resultados en un solo lavado ni un número de días.\n"
 "6. No digas que tenemos testimonios ni videos de clientes. No digas «orgánico» ni hables de daños a la salud de otros shampoos.\n"
 "7. Si dice que no tiene plata o que le consulta al esposo: dale el precio, dile que con gusto se lo enviamos cuando quiera y que paga al recibir. Sin descuentos.")
print(len(p['preguntas_frecuentes']),'preguntas')
if '--aplicar' in sys.argv:
    d=urllib.parse.urlencode({'value':json.dumps(cat,ensure_ascii=False)}).encode()
    print(urllib.request.urlopen(urllib.request.Request(API+'/accounts/bot_fields/312704',data=d,method='POST',headers={**H,'Content-Type':'application/x-www-form-urlencoded'}),timeout=60).status)
    c2=json.loads(get('/accounts/bot_fields/312704')['value'])['catalogo_de_productos']
    q=[x for x in c2 if x['nombre_del_producto'].startswith('SH CUBRE')][0];print('verifica',len(q['preguntas_frecuentes']),'regla_6' in q['reglas'],len(c2))
