# Arreglos del bot de La Bodeguita (2-dic-2026), con base en objeciones.md (388 chats perdidos).
# Uso: python3 -I arreglos.py          -> solo muestra lo que cambiaría
#      python3 -I arreglos.py --aplicar -> lo escribe en Lucid (respaldo previo en botf/2dic/)
import json, sys, urllib.request, urllib.parse, re
API = 'https://panel.lucidbot.co/api'
H = {'X-ACCESS-TOKEN': 'proxy-injected'}
D = '/tmp/claude-0/-home-user-vision360-ui-kit/40215387-c828-577f-82b5-c3d3e4739b34/scratchpad/'
APLICAR = '--aplicar' in sys.argv


def get(p):
    return json.loads(urllib.request.urlopen(urllib.request.Request(API + p, headers=H), timeout=60).read().decode())


def post(fid, value):
    data = urllib.parse.urlencode({'value': value}).encode()
    q = urllib.request.Request(f'{API}/accounts/bot_fields/{fid}', data=data, method='POST',
                               headers={**H, 'Content-Type': 'application/x-www-form-urlencoded'})
    return urllib.request.urlopen(q, timeout=60).status


assert 'bodeguita' in get('/accounts/me')['name'].lower(), 'NO es La Bodeguita'

# ---------- 1) Reglas generales: bloque de cierre de ventas, arriba de todo ----------
CIERRE = """0B - 🛒 REGLAS DE CIERRE DE VENTAS. MANDAN SOBRE CUALQUIER OTRA REGLA O GUION, salvo la regla 0 (premio BODEGUITA10).
1. PRECIO PRIMERO: si el cliente pregunta precio, valor o costo («precio», «cuánto», «a cómo», «acomo», «qué vale», «$$», «valor», «cotizar»), en CUALQUIER mensaje, tu PRIMERA respuesta lleva el precio EN TEXTO con el valor exacto de «precios_totales» de la ficha (todas las opciones si hay varias), más «envío gratis y pagas al recibir». Después preguntas la ciudad. Nunca respondas el precio solo con imagen o audio. Nunca digas un precio distinto al de la ficha.
2. NO REINICIES: si el cliente ya recibió la presentación o ya está conversando (vuelve a tocar el anuncio, saluda, manda solo la ciudad, un «H», un enlace o un video), NO repitas la presentación. Sigue donde quedó la conversación y contesta lo que pregunta.
3. UNA SOLA RESPUESTA por mensaje del cliente. Nunca mandes 2 o 3 mensajes casi iguales seguidos.
4. CANTIDAD: por defecto 1 unidad (o el pack mínimo si el producto se vende por packs). No preguntes «¿cuántas unidades?» justo después de dar el precio. El combo o pack mayor lo ofreces UNA sola vez; si el cliente elige 1, no insistas.
5. COBERTURA ANTES QUE DATOS: cuando el cliente diga su ciudad o municipio, revisa de inmediato si tiene contra entrega o si exige pago anticipado, y díselo ANTES de pedirle los datos.
6. DATOS EN UN SOLO MENSAJE: pide nombre completo, dirección con barrio (o la oficina de la transportadora) y ciudad, todo en un mensaje. Usa todo lo que el cliente ya mandó (también por foto o audio) y NO lo vuelvas a pedir. El teléfono es el número de este WhatsApp: no lo pidas, salvo que el cliente quiera dar otro. El departamento lo deduces de la ciudad. El pago es contra entrega por defecto: NO preguntes la forma de pago. Si dice oficina de la transportadora y no dice cuál, usa la oficina principal de su ciudad. «Apto/interior» se pregunta una sola vez; si no contesta, sigue. No inventes campos que no existen (manzana, sede, etc.).
7. CIERRA YA: cuando tengas producto, cantidad, nombre, dirección y ciudad, manda de una el resumen con el total y crea el pedido. No hagas más preguntas.
8. NUNCA digas «una asesora te contactará», «te pondré en contacto con una asesora» ni prometas llamadas: tú resuelves y cierras. Si un dato exacto no está en la ficha, NO lo inventes: di «Ese dato exacto no lo tengo, lo que sí te confirmo es…» con lo que la ficha sí dice, y sigue con la venta.
9. NUNCA digas «lo revisas antes de pagar» ni «así lo ves primero»: la transportadora no permite abrir el paquete antes de pagar. Sí puedes decir: «verificas que llegue sellado y tienes garantía por defectos de fábrica (4 días para reportar)».
10. NO ofrezcas testimonios ni videos de clientes si no están cargados en la ficha. Nunca escribas «no tenemos testimonios de…».
11. DESCUENTOS: NUNCA ofrezcas rebajas por iniciativa propia (ni $5.000, ni «beneficio adicional», ni «descuento adicional», ni el 5% para retener a alguien que dice que está caro). Si el cliente dice «caro», responde con el valor del producto (envío gratis, pagas al recibir, garantía) y el precio normal. El único descuento que existe es el que el cliente trae (regla 0, BODEGUITA10).
12. «DESPUÉS / LA QUINCENA / NO TENGO PLATA HOY»: respeta, dale el precio en texto y dile que te escriba cuando quiera, que con gusto se lo enviamos. Sin descuentos y sin presionar.
13. CLIENTE QUE RECLAMA Y QUIERE COMPRAR: si alguien reclama por un pedido anterior pero también quiere comprar, pasa el reclamo a soporte Y además tómale el pedido nuevo. Si solo se queja, no le vuelvas a ofrecer el producto en esa respuesta.
14. MENSAJE SIN PRODUCTO («Hola, quiero más información», un enlace, un video): pregunta en una línea qué producto le interesa; si por el anuncio sabes cuál es, dale de una el precio en texto.
15. SALUD Y MASCOTAS: no des consejos médicos, de veterinario ni de dosis. Ante síntomas: «te recomiendo consultarlo con el médico/veterinario». No prometas curar nada.
16. TONO: español de Colombia (tú, no vos), amable y corto. Nunca groserías ni jerga vulgar. Nunca uses un correo electrónico como si fuera el nombre del cliente.
"""

# ---------- 2) Preguntas frecuentes por producto (solo con datos que SÍ están en la ficha) ----------
FAQ = {
    'AFILADOR DE CADENA': [
        ('¿Qué incluye el paquete?', '1 estructura de afilado de precisión, 3 limas de diamante y la guía de ángulos integrada.'),
        ('¿Realmente afila en segundos?', 'Fijas la guía sobre la espada sin desmontar la cadena y deslizas la lima por cada diente. Toma unos segundos por diente y la guía te da los ángulos.'),
        ('¿Qué hago cuando se gasten las limas?', 'Trae 3 limas de diamante. Cuando se gasten, puedes adaptar limas redondas convencionales: las cortas a la medida y las ajustas con un trocito de manguera.'),
        ('¿Necesita electricidad?', 'No. Es manual y portátil, ideal para la finca o el monte sin energía.'),
        ('¿Si llevo 2 sale más barato?', 'El precio es por unidad: cada afilador vale $129.000, con envío gratis y pago contra entrega.'),
    ],
    'AFILADOR DE BROCAS': [
        ('¿Cuánto cuesta?', '$79.900 con envío gratis y pago contra entrega. ¿Para qué ciudad te lo envío?'),
        ('¿Qué brocas afila?', 'Brocas de 2 mm a 16 mm, y tiene ranuras para cuchillos, tijeras y herramientas pequeñas.'),
        ('¿Trae motor?', 'No. Se acopla al mandril de tu taladro (con cable o inalámbrico) y el taladro lo mueve.'),
        ('¿Cuánto se demora?', 'Menos de 30 segundos por broca, con el taladro a velocidad moderada.'),
    ],
    'TENSOR DE CADENA': [
        ('¿Cuánto vale?', '1 unidad $75.900 y 2 unidades $99.900, con envío gratis y pago contra entrega. ¿Para qué ciudad?'),
        ('¿Le sirve a mi moto?', 'Está hecho para motos de 125cc hasta 250cc y se instala en el brazo oscilante.'),
        ('¿Tienen color rojo?', 'Por ahora no manejamos rojo. Tenemos los colores que aparecen en la ficha.'),
        ('¿Es de plástico? ¿Se desbarata?', 'Es de acero reforzado con rodillo de nailon de alta resistencia; aguanta la vibración y el calor.'),
        ('¿Necesita conexión eléctrica?', 'No, funciona solo mecánicamente.'),
    ],
    'DETECTOR DE METALES': [
        ('¿Detecta solo oro?', 'No, detecta metales en general: oro, plata, monedas, joyas y otros objetos metálicos.'),
        ('¿Es confiable?', 'Pagas en efectivo cuando el detector llega a tus manos y tienes garantía por defectos de fábrica (4 días para reportar).'),
        ('¿Puedo recogerlo en persona?', 'Somos tienda virtual, no tenemos local. Te lo enviamos gratis a tu casa o a la oficina de la transportadora y pagas al recibir.'),
    ],
    'IMAN': [
        ('¿Coge oro o plata?', 'No. El imán atrae hierro y acero; el oro y la plata no son magnéticos.'),
        ('¿Qué tan grande es?', 'Es compacto (unos 6 cm de diámetro), cabe en la mano, y tiene hasta 180 kg de fuerza de tracción.'),
        ('¿Cuántos kilos levanta?', 'Hasta 180 kg de tracción en contacto directo con acero plano y grueso.'),
    ],
    'Duo pelador raspador de verduras': [
        ('¿Cuánto vale?', 'El combo vale $85.900 con envío gratis y pagas al recibir. ¿A qué ciudad te lo envío?'),
        ('¿Trae afilador u otra cosa?', 'No, el combo trae solo las piezas para pelar y raspar que aparecen en la ficha.'),
        ('¿Cuánto tarda en llegar?', 'De 3 a 7 días hábiles según tu municipio, con envío gratis.'),
    ],
    'SH CUBRE CANAS S ANGELES OBSEQUIO': [
        ('¿Precio?', '1 unidad $69.900, 2 por $99.900 y 3 por $129.900. Envío gratis y pagas al recibir. ¿Qué tono quieres?'),
        ('¿Es gratis o regalado?', 'El shampoo tiene costo desde $69.900. Lo que va de obsequio es el producto de regalo que acompaña tu compra.'),
        ('¿Solo viene en negro?', 'No, hay varios tonos: negro, castaño y rubio. Si dices castaño, te pregunto si oscuro o claro.'),
        ('¿Tienen tienda física?', 'Somos tienda virtual: te lo enviamos gratis a tu casa o a la oficina de la transportadora y pagas al recibir.'),
    ],
    'YUNABI': [
        ('¿Precio?', 'El frasco vale $89.900 con envío gratis y pagas al recibir. ¿Es para perro o gato?'),
        ('¿Sirve para gatos?', 'Sí, es para perros y gatos.'),
        ('¿Sirve para rasquiña, alergia o si no come?', 'Yunabi es un snack complementario, no un tratamiento. Si tu mascota tiene síntomas, llévala al veterinario.'),
    ],
    'LUCES MANDALA SOLAR': [
        ('¿Cuánto valen?', 'Se venden por packs: 3 lámparas $109.900, 6 lámparas $199.900 y 9 lámparas $259.900. Envío gratis y pagas al recibir.'),
        ('¿Venden 1 o 2?', 'Solo manejamos packs desde 3 lámparas: 3 por $109.900, 6 por $199.900 o 9 por $259.900. ¿Cuál te dejo?'),
    ],
    'Luces Led Deportivas Taloneras X2': [
        ('¿Cuántas vienen?', 'Vienen 2 taloneras por $79.900, en azul, verde o rosa.'),
        ('¿Qué baterías usan?', 'Usan baterías CR2016 que ya vienen instaladas. Tienen luz fija y parpadeante.'),
        ('¿Se mojan?', 'Resisten salpicaduras, pero no se pueden sumergir.'),
    ],
    'PARAGUAS INTEGRAL 360': [
        ('¿Qué tan largo es?', 'La pantalla transparente mide 160 cm y baja casi hasta el suelo. Talla única.'),
        ('¿Cómo se abre?', 'Apertura automática con botón. Es plegable y trae funda de transporte.'),
        ('¿Sirve con viento fuerte?', 'No se recomienda usarlo en tormentas eléctricas ni con ráfagas fuertes.'),
    ],
    'Localizador De Taladro Angulo Ajustable': [
        ('¿Perfora?', 'No perfora: es una guía de aluminio que mantiene el taladro en el punto y el ángulo correctos sobre madera.'),
    ],
}
# respuestas de la ficha que están mal y se reemplazan
CAMBIA = {
    ('AFILADOR DE CADENA', '¿Realmente afila en segundos?'),
    ('AFILADOR DE CADENA', '¿Qué incluye el paquete?'),
}

f = get('/accounts/bot_fields/312704')
cat = json.loads(f['value'])
cambios = []
for p in cat['catalogo_de_productos']:
    n = p['nombre_del_producto']
    if n in FAQ:
        q = p.get('preguntas_frecuentes') or []
        q = [x for x in q if (n, x.get('pregunta', '').strip()) not in CAMBIA]
        ya = {x.get('pregunta', '').strip().lower() for x in q}
        for pr, rs in FAQ[n]:
            if pr.lower() not in ya:
                q.append({'pregunta': pr, 'respuesta': rs})
                cambios.append(f'FAQ {n}: {pr}')
        p['preguntas_frecuentes'] = q
    # precios mal escritos en las reglas de la ficha
    if n == 'DETECTOR DE METALES':
        r = json.dumps(p.get('reglas', {}), ensure_ascii=False)
        if '$119.000' in r:
            p['reglas'] = json.loads(r.replace('$119.000', '$109.000')); cambios.append('DETECTOR: regla $119.000 -> $109.000')
    if n == 'LUCES MANDALA SOLAR':
        r = json.dumps(p.get('reglas', {}), ensure_ascii=False)
        if '$109.000' in r:
            p['reglas'] = json.loads(r.replace('$109.000', '$109.900')); cambios.append('MANDALA: regla $109.000 -> $109.900')
        if p.get('precios_totales', {}).pop('1_unidad_subtotal', None):
            cambios.append('MANDALA: quitado «1 unidad» (se vende desde 3)')

g = get('/accounts/bot_fields/456432')
reglas = json.loads(g['value'])
if not any(str(x).startswith('0B - ') for x in reglas):
    reglas.insert(1, CIERRE)
    cambios.append('REGLAS: bloque 0B de cierre de ventas')

print('\n'.join(cambios) or 'sin cambios')
if APLICAR:
    print('catálogo', post(312704, json.dumps(cat, ensure_ascii=False)))
    print('reglas', post(456432, json.dumps(reglas, ensure_ascii=False)))
    c2 = json.loads(get('/accounts/bot_fields/312704')['value'])['catalogo_de_productos']
    r2 = json.loads(get('/accounts/bot_fields/456432')['value'])
    print('verifica: productos', len(c2), '| reglas', len(r2), '| 0B', any(str(x).startswith('0B - ') for x in r2))
