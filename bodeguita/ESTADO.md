# La Bodeguita — Casino (copia del de Toro Verde)

Base: `toro-verde/casino/` (ver `COMO-COPIARLO.md`). Misma máquina, misma secuencia y misma medición;
solo cambian marca, bot de Lucid y tienda de Shopify.

## Dónde vamos (2026-11-23)
- [x] Leída la guía y los archivos del casino de Toro Verde.
- [x] Revisado: la tienda de Shopify conectada hoy es **Toro Verde**, no La Bodeguita.
- [x] Revisado: no hay clave del bot de Lucid de La Bodeguita.
- [ ] **Esperando a Ronald** (lista pedida):
  1. Clave API del bot de Lucid de La Bodeguita, en `lucidbot.key` o como secreto del entorno (nunca en el chat ni en el repo).
  2. Número de WhatsApp de ese bot.
  3. Los 3 productos con su precio normal.
  4. El regalo.
  5. Palabras prohibidas de la marca.
  6. Conectar la tienda de Shopify de La Bodeguita en los conectores de claude.ai.

## Novedades 2026-11-23 (tarde)
- Ronald entregó las claves de Lucid de La Bodeguita. Están guardadas en archivos privados que NO se suben.
  OJO: las pegó en el chat, así que conviene cambiarlas en Lucid cuando todo esté montado.
- PROBLEMA: el espacio de trabajo actual («EDITOR DE VIDEO DE DOPSHIPING») inyecta la clave de Lucid de
  Toro Verde y la pone encima de la nuestra (la prueba devolvió la cuenta «Toro Verde»). No usar Lucid desde ahí.
- Creado el espacio de trabajo **«La Bodeguita»** (env_01SufUksUbhMyKsHmPfdYyy1). Esta sesión no se puede
  mover a ese espacio, así que hay que abrir una sesión nueva en él y guardar ahí la clave de Lucid de
  La Bodeguita como secreto de red (panel.lucidbot.co, cabecera X-ACCESS-TOKEN).
- CAMBIO DE RONALD: cada producto ya tiene su premio listo, así que el descuento es VARIABLE según el
  producto por el que el cliente escribió. El casino debe mostrar el premio de ESE producto (tope del 10 %).
  Falta: la lista de productos con su premio y saber en qué campo de Lucid queda el producto de interés.

- Ronald confirma: la tienda de Shopify de La Bodeguita es la de **«alcomprar»**. Él la va a conectar.

- La cuenta de Lucid Sales de La Bodeguita se llama **«Master Importer»**.
- WhatsApp del bot de La Bodeguita: **+57 323 308 0393** (en la página: W=573233080393).
- CAMBIO DE RONALD: el casino de La Bodeguita se aloja en la tienda de **Toro Verde** (toroverde.co),
  en una página aparte, SIN menú ni pie: la gente no puede navegar la tienda, solo ve el casino.
  - En el tema vivo «TORO VERDE PLANTILLA ULTIMA» se prepararon: `layout/casino.liquid` (limpio, sin marca
    Toro Verde, noindex) y `templates/page.casino-bodeguita.json` (usa ese layout).
  - No toca la página principal ni el casino de Toro Verde (/pages/premios sigue igual).
  - Falta: guardar (commit), crear la página `/pages/premios-bodeguita` con los productos y premios de
    La Bodeguita, y publicar el tema SOLO con el sí de Ronald.

- PENDIENTE DE CONFIRMAR CON RONALD (2026-11-23): el chat de Toro Verde dice que Ronald cambió la regla:
  el casino SÍ iría a clientes que ya compraron y recibieron (recompra), y se excluye solo a quien tenga un
  pedido en los últimos 15 días (posventa o pedido reciente). Eso ya está así en Toro Verde (commit d5fb3c1).
  Choca con la regla escrita en CLAUDE.md y en la tarea («descuento solo para quien nunca ha compró»).
  Para La Bodeguita NO se aplica hasta que Ronald lo confirme directamente.

## Novedades 2026-11-23 (noche)
- Nueva sesión en el espacio «La Bodeguita». Ronald guardó la clave de Lucid de Master Importer como
  secreto de red (panel.lucidbot.co, X-ACCESS-TOKEN). Comprobado: `/api/accounts/me` responde
  **«La bodeguita»** (no Toro Verde). Ya se puede usar Lucid desde este espacio.
- Falta de Ronald: lista de productos con precio y premio de cada uno (máx. 10 %), el regalo, palabras
  prohibidas, a quién va el casino (¿solo quien nunca compró o también recompra?) y si se publica la
  plantilla page.casino-bodeguita del tema de Toro Verde.

## Datos de Lucid de La Bodeguita (encontrados 2026-11-23)
- Embudo de pedidos: **705299 «Pedidos - Chat»** (3.130 pedidos del 29-sep al 23-nov; ~50 por día).
  Otros: 259585 Pedidos - Landing (vacío), 967216 Estados de pedido, 573645 Carritos Landing.
- Campos: 728462 «Anuncio Facebook» (ad id), 116501 «Producto Interesado _ Ad ID» (nombre del producto de
  interés), 892889 mapa anuncio→producto, 312704 catálogo del bot, 330538 preguntas frecuentes,
  677316 / 456432 reglas adicionales, 764680 políticas.
- `find_by_custom_field` devuelve máximo 100 contactos por anuncio (sin páginas): los conteos son aproximados.
- Lucid frena con error 429 si se hacen muchas consultas seguidas: ir despacio (≈4 por segundo).
- Errores ya vistos en el catálogo del bot: IMÁN «2 unidades 94.500» choca con su regla «2 unidades 189.000»;
  «GOMAS ADIOS VARICES» y «Duo pelador» repetidos; «Chaleco con luces» sin ficha; muchos productos sin
  preguntas frecuentes; cuando el cliente manda video, el bot reinicia todo el flujo (ej. IMÁN).

## Conversión aproximada por producto (contactos de anuncios vs. pedidos en 705299)
Afilador de cadena 45 % (1.166 contactos) · Detector de metales 50 % (795) · Imán 40 % (562) ·
Dúo pelador 40 % (338) · Ventilador solar 58 % (278) · Tensor de cadena 53 % (261) · Cubre canas 34 % (138) ·
Luces mandala 19 % (120) · Yunabi 19 % (101) · Afilador de brocas 67 % (66) · Luz bici 68 % (57) ·
Taloneras 9 % (11) · Paraguas 0 % (11) · Chaleco 0 % (7).

- Ronald (2026-11-23): **los precios válidos son los del catálogo del bot** (campo 312704). No pedirlos de nuevo.
  Ojo Imán: en pedidos reales se cobró 1 und a 109.000 (13 pedidos) y 2 und a 199.000, aunque el catálogo dice
  1 und 99.000. Revisar si fue un cambio de precio.

## En curso: objeciones por producto
- Leídos 388 chats de quienes escribieron desde el 2-nov y no compraron. Resultado → `bodeguita/objeciones.md`
  (motivos por producto, frases de clientes, errores del bot, preguntas y reglas listas para pegar, ventas recuperables).
- Fallas que se repiten en casi todos los productos:
  1. El bot NO da el precio en texto cuando lo preguntan («a cómo», «cuánto vale»): Imán, Mandala, Yunabi, Afilador, Pelador.
  2. Reinicia el guion completo si el cliente manda video, enlace o vuelve a escribir.
  3. Precios que cambian según el chat (Afilador 129.000 vs 129.900; Mandala 109.000/109.900/129.900; Imán 99.000/99.900).
  4. Inventa o se contradice (Mandala: «sí/no se pegan a la pared»; «revisas antes de pagar», lo contrario de la política).
  5. Ofrece descuentos de $5.000 por su cuenta, y las reglas 24 y 96 de descuentos se contradicen.
  6. No cierra: pregunta «¿cuántas unidades?», «¿qué color?», pide datos uno por uno o datos que ya tiene.
  7. Promete «una asesora te contacta en minutos» y nadie aparece.
- ESPERANDO el sí de Ronald para pegar los arreglos en Lucid y para escribirle a las ventas recuperables.

## Casino La Bodeguita — armado (2026-11-23 noche)
- `bodeguita/casino/pagina-premios-bodeguita.html`: misma máquina de Toro Verde (foto sin marca, sonidos ya en Shopify).
  El premio sale del producto del enlace (`?p=afilador|detector|iman|pelador|ventilador|tensor|canas|mandala|brocas|bici|yunabi`),
  10 % sobre el precio del catálogo, redondeado hacia arriba para no pasar nunca del 10 %. Código BODEGUITA10. Sin regalo.
  WhatsApp 573233080393. Probado con Playwright (mandala, imán, producto desconocido → afilador): sin errores.
- Ronald pidió que la máquina se vea real como la imagen: rodillos tipo tambor con borde dorado, 7 rojos con filo
  dorado y línea verde de neón sobre la foto real de la máquina (vistas: `casino/vista-antes.png`, `casino/vista-gana.png`).
- `bodeguita/casino/casino-wa-bodeguita.jpg`: imagen de WhatsApp («Gana hasta 10 % de descuento en tu pedido»).
- `bodeguita/casino/casino_envio.py`: 6–23 h callado, nunca compró (todo 705299), 3 días sin repetir, revisa justo antes
  de enviar, comprueba que la cuenta sea La Bodeguita. Modos: contar (por defecto), `--prueba <número>`, `--enviar`.
  Conteo de prueba 23-nov: 349 para enviar (afilador 151, canas 46, pelador 41, detector 37, tensor 34, mandala 28, imán 12).
- FALTA (con el sí de Ronald): subir imagen a Shopify Archivos; crear la página /pages/premios-bodeguita con la plantilla
  page.casino-bodeguita; publicar el tema; que el bot reconozca «gané en el casino … BODEGUITA10» y aplique el 10 %;
  número de WhatsApp de Ronald para la prueba; programar 10 a. m. / 4 p. m.

## Prueba del mensaje (2026-11-23)
- Números para la prueba: Ronald 573218940042; Sandra (administra el bot) 573146851127.
- Ninguno ha escrito al bot en las últimas 24 h (Ronald hace 137 h, Sandra hace 53 días): WhatsApp no deja
  mandarles mensaje libre. Tienen que escribir «hola» al bot +57 323 308 0393 y ahí se manda la prueba.
- La prueba completa también necesita la imagen en Shopify y la página publicada (falta el sí de Ronald).

## CAMBIO DE RONALD (2026-11-23 noche): el casino NO puede mostrar nada de Toro Verde
- La prueba a Ronald (solo texto, enlace toroverde.co/pages/premios-bodeguita) lo llevó al inicio de Toro Verde
  porque la página no existía. Ronald: nada de Toro Verde, ni banner; pantalla completa; el mensaje va con foto.
- Nueva versión: `bodeguita/casino/web/` (index.html a pantalla completa + casino-wa.jpg liviana). Se publicará en
  Vercel como proyecto propio «casino-labodeguita» (casino-labodeguita.vercel.app), no en Shopify.
  Fotos de la máquina y sonidos siguen en cdn.shopify.com (dirección genérica, no muestra marca).
- Vercel pidió permiso para el equipo «matrix-ops»: se le pasó el enlace a Ronald. Después: publicar, cambiar
  PAGINA e IMAGEN en casino_envio.py a la dirección nueva y mandar la prueba completa a Ronald.
- Ya no hace falta publicar el tema de Toro Verde para La Bodeguita.

## PUBLICADO (2026-11-23 noche)
- Casino en **https://casino-labodeguita.vercel.app/** (Vercel, equipo matrix-ops, proyecto casino-labodeguita).
  Pantalla completa, sin nada de Toro Verde. Protección de Vercel solo en vistas previas (la principal es pública).
  Se publicó pasando el archivo directo (GitHub frenaba a Vercel). Para cambios: volver a publicar web/index.html.
- Foto del mensaje: raw.githubusercontent.com/…/88206144…/bodeguita/casino/web/casino-wa.jpg (repo público).
- casino_envio.py ya usa esas direcciones. Prueba completa (foto + texto + enlace) enviada a Ronald: OK.
- Falta: visto bueno de Ronald; que el bot de Lucid reconozca BODEGUITA10 (su sí); programar envíos (su sí).

## Casino automático por producto (2026-11-23 noche)
- Ronald: el premio va sobre el ÚLTIMO producto por el que el cliente entró o preguntó, y los productos nuevos del
  catálogo deben entrar solos. Hecho:
  - casino_envio.py lee el catálogo del bot (312704) en cada envío: producto, cantidades y precios (34 productos hoy).
    Filtra precios mal cargados (ej. imán «2 unidades 94.500») y repetidos (mandala 1 und = 3 und → 3 unidades).
  - Lucid NO actualiza el campo 116501 (se queda con el producto del primer anuncio). Por eso el script lee los
    últimos 40 mensajes del chat y toma el último producto mencionado (palabra completa; desempata productos
    parecidos como «detector» vs «detector disco»). Si no encuentra ninguno, usa el del anuncio.
    Prueba con 8 clientes que cambiaron de producto: acierta en todos (los 2 «raros» de verdad preguntaron otro al final).
  - La página recibe el producto y sus precios en el enlace (`t=` nombre, `o=` «2 unidades~219900|1 unidad~129900»).
    Republicada en Vercel (pasando el archivo directo: GitHub sigue frenando a Vercel).
- Prueba de foto con texto en un solo mensaje (pie de foto «caption») enviada a Ronald: Lucid respondió success;
  falta que Ronald confirme si se ve el texto debajo de la foto.
- HALLAZGO: el bot de posventa responde «mi función es el seguimiento de tu pedido y no gestiono ventas» cuando un
  cliente que ya compró pregunta por otro producto (ej. …9410 pidió info del detector). Venta perdida: arreglar.

## ARRANCÓ (2026-11-23 8:40 p. m. Bogotá) — Ronald: «sí, empecemos, full al casino»
- Ronald aprobó la foto con texto en un solo mensaje → casino_envio.py manda 1 mensaje (imagen con pie de foto).
- Bot: nueva regla «0 - CASINO LA BODEGUITA (BODEGUITA10)» al inicio de Reglas_adicionales2_LucidSales (bot field 456432).
  Manda sobre las reglas de descuento 14, 24, 86 y 96; 10 % solo sobre lo que trae el mensaje; nota «CASINO BODEGUITA10».
  Lectura: GET /accounts/bot_fields/456432. Escritura: POST /accounts/bot_fields/456432 con FORMULARIO (value=…);
  con JSON da 400. Respaldo: scratchpad bdg/botf/456432_antes_casino_*.json. Las otras 109 reglas quedaron iguales.
- Primer envío real 23-nov 8:40 p. m.: 445 tibios de 6–23 h, 61 ya habían comprado (fuera) → **384 enviados, 0 fallos**.
- Tarea programada «Casino La Bodeguita 10 a. m. y 4 p. m.» (trig_01G3woJafayZRfv8QHcMHaD6, 10:07 y 16:07 Bogotá):
  envía, mide con casino_medir.py, anota aquí y le reporta a Ronald.
- casino_medir.py: pedidos de 705299 creados después del envío (hasta 3 días). created_at de Lucid viene en UTC.
- RIESGO: enviados.json (a quién y cuándo se mandó) vive solo en el contenedor y NO se sube (tiene teléfonos y el
  repo es público). Si el contenedor se borra se pierde el «no repetir en 3 días» y la medición. Pendiente: guardarlo
  en Lucid (etiqueta o campo por contacto).
- Pendiente: aviso de las 9 p. m. («vence a medianoche») para La Bodeguita; arreglar la posventa que dice «no gestiono ventas».

## Resultados del casino
- 24-nov 10:09 a. m. — Envío del 23-nov (8:48 p. m., 384): 377 no respondieron, 6 respondieron (2 «¿cómo se juega?»,
  1 «¿qué es eso?», 1 «hasta el 5 no me pagan», 1 pidió info, 1 automático). 0 escribieron «gané». 1 pedido después
  (1 afilador, sin código: no se sabe si vino del casino). El mensaje del casino sale en Lucid como «[Complex Message]».
- Cambio 1 (24-nov 10:15): mensaje v2 que explica en una línea y da 2 caminos: jugar en el enlace o responder
  «QUIERO MI PREMIO». Bot (regla 0, campo 456432) reconoce «QUIERO MI PREMIO» / «cómo se juega» y da el 10 % del último
  producto con el precio. Respaldo: bdg/botf/456432_antes_quieropremio_*.json.
- Envío 24-nov 10:15 a. m. (mensaje v2): 482 tibios, 93 ya compraron, 146 ya lo recibieron en 3 días → 243 para enviar,
  **242 enviados, 0 fallos** (1 escribió en las últimas 6 h y se saltó).
- 24-nov 11:00: 626 recibieron (384 + 242); 1 pedido posible (afilador, sin código). De los 242 de hoy, 1 respondió
  «¿cómo hago para jugar?» y el bot le explicó el USO del afilador: el bot NO puede leer el texto debajo de la foto
  (para él es solo una imagen). Arreglo: regla 0 ahora reconoce «jugar / casino / ruleta / tiros / premio / el 10%»
  y sabe que una imagen enviada + esas palabras = casino. Respaldo bdg/botf/456432_antes_jugar_*.json.
- 24-nov 11:05: con el sí de Ronald se le mandó a …4009 el premio directo (afilador $116.100 en vez de $129.000). Revisado antes: no tiene pedidos.
- Ronald (24-nov): en los pedidos del casino el valor debe quedar CON el descuento (para que la asesora lo vea y a Dropi
  suba ese valor). Regla 0, punto 5: precio, subtotal y «Total pedido» siempre con el 10 % descontado + nota
  «CASINO BODEGUITA10 – precio con 10%: $X (normal $Y)». Respaldo bdg/botf/456432_antes_preciodropi_*.json.
  Falta comprobarlo con el primer pedido real del casino. Para que yo suba o confirme en Dropi hace falta acceso a la
  cuenta de Dropi de La Bodeguita (aún no lo hay).
- 24-nov 4:07 p. m.: 332 tibios, 55 ya compraron → **95 enviados, 0 fallos**. Total casino: 721 recibieron.
  Ventas después del casino: 2 pedidos a precio normal (afilador $129.000 y cubre canas $69.900 = $198.900), 0 con el
  código. Respuestas: casi ninguna (7 de 626). casino_medir.py marca $0 porque esos pedidos no traen «Total» en el título.
  Propuesta a Ronald: cambio 2 = premio directo sin juego («hoy en $X en vez de $Y, responde SÍ»).
- 25-nov 10:33 a. m.: 466 tibios, 77 ya compraron → **378 enviados, 0 fallos**. Total casino: 1.099 recibieron.
  Pedidos después del casino: 4 (afilador $129.000, cubre canas $69.900, imán y mandalas el 24-nov ~6:40 p. m.,
  títulos sin total), NINGUNO usó el premio. Ronald aún no responde a la propuesta del premio directo sin juego.
- 25-nov 4:22 p. m.: 386 tibios, 49 ya compraron → **127 enviados, 0 fallos**. Total casino: 1.226 recibieron.
  Pedidos después del casino (medidor): 4 a precio normal — afiladores $129.000 x3 (…1437 el 24, …8645 y …1527 hoy) y
  cubre canas $69.900 = **$456.900**; 0 con el premio. Los pedidos de imán y mandalas de anoche ya no aparecen en 705299.
- 25-nov 8:32 p. m.: hoy 42 pedidos en total en La Bodeguita; 4 de gente que recibió el casino (4 afiladores x $129.000 = $516.000), 0 con el premio.
- 26-nov 10:30 a. m.: 400 tibios, 75 ya compraron → **304 enviados, 0 fallos**. Total casino: 1.530 recibieron.
  Pedidos de gente que recibió el casino: 7 (6 afiladores + 1 cubre canas) = **$843.900**, todos a precio normal,
  0 con el premio. Hoy 7:35 a. m. entró 1 afilador (…0346). Ronald sigue sin responder al cambio «premio directo».
- 26-nov 2:16 p. m.: hoy 35 pedidos en total. Del casino hoy: 3 pedidos a precio normal (afilador $129.000, imán $99.900,
  cubre canas $69.900) = $298.800; 0 con el premio.
- ⚠️ 26-nov: 4 pedidos NO subieron a Dropi («Producto 1/2: El producto no existe o no pertenece a esta tienda»), los 4 de
  SH CUBRE CANAS color NEGRO ($99.900, $69.900, $129.900, $99.900 = $399.600): …8588, …6017, …1892, …7819
  (Lucid 146647, 177239, 179328, 763029). Hoy sí subieron 7 de cubre canas de otros colores → probablemente la variante
  NEGRO cambió o se borró en Dropi. Avisado a Ronald/Sandra; hay que corregir el producto en Lucid/Dropi y subirlos a mano.
- 26-nov 4:21 p. m.: 327 tibios, 57 ya compraron → **83 enviados, 0 fallos**. Total casino: 1.613 recibieron.
  Acumulado de pedidos de gente que recibió el casino: 10 = **$1.142.700**, todos a precio normal, 0 con el premio.
  Errores de Dropi de hoy: queda 1 (de 4; parece que 3 ya se corrigieron).
  Propuesta pendiente de Ronald: (1) arreglar el bot con objeciones.md, (2) premio directo con foto de «fuente de los
  deseos» y respuesta «SÍ» en vez del juego, (3) acceso a Dropi.
- 27-nov 10:34 a. m.: 475 tibios, 58 ya compraron → **400 enviados (tope), 0 fallos**. Total casino: 2.013 recibieron.
  Pedidos de gente que recibió el casino: 13 = **$1.398.400** (ayer 26-nov: 5 = $497.700), 0 con el premio.
  Dropi: sigue fallando el cubre canas NEGRO («Producto 2 no existe»): hoy …9262 (Lucid 230506, $69.900) y queda …7819
  del 26-nov. El error no está arreglado de raíz.
- 27-nov 4:25 p. m.: 419 tibios, 46 ya compraron → **165 enviados, 0 fallos** (hoy 565). Total: 2.174 personas.
  Pedidos de gente que recibió el casino: 16 = **$1.637.300** (hoy 5 = $424.700), 0 con el premio. Hoy 43 pedidos en total.
  Dropi: el pedido trabado de hoy (…9262) ya no aparece con error.
- 28-nov 10:33 a. m.: 540 tibios, 70 ya compraron → **400 enviados (tope; 51 quedaron), 0 fallos**. Total: 2.569 personas.
  Pedidos de gente que recibió el casino: 20 = **$2.134.200** (ayer 27-nov: 7 = $682.700, de 71 pedidos del día), 0 con
  el premio. Sin errores de Dropi desde ayer.
- 28-nov 4:23 p. m.: 454 tibios, 40 ya compraron → **158 enviados, 0 fallos** (hoy 558). Total: 2.720 personas.
  Pedidos de gente que recibió el casino: hoy 3 = $367.900; acumulado 20 = **$2.153.300**; 0 con el premio.
  Hoy 31 pedidos en total. 1 pedido con error de Dropi hoy (…1126).
- 29-nov 10:33 a. m.: 419 tibios, 52 ya compraron → **354 enviados, 1 fallo**. Total: 3.067 personas.
  Pedidos de gente que recibió el casino: 28 = **$3.105.800** (ayer 28-nov: 9 = $1.082.400, de 43 del día); 0 con el premio.
- ⚠️⚠️ 29-nov: TODOS los pedidos de SH CUBRE CANAS fallan al subir a Dropi («Producto 2 no existe»), de todos los colores
  (negro, rubio, castaño claro, castaño oscuro). Producto 2 = el OBSEQUIO que el bot agrega. 7 trabados desde el 28-nov
  ≈ $549.300 (Lucid 8022224, 345044, 868743, 227697, 9607962, 489717, 340484). Urge corregir el obsequio en Lucid/Dropi.
- 29-nov 4:23 p. m.: 350 tibios, 33 ya compraron → **129 enviados, 0 fallos** (hoy 483). Total: 3.192 personas.
  Pedidos de gente que recibió el casino: hoy 4 = $496.000; acumulado 30 = **$3.363.800**; 0 con el premio. Hoy 29 pedidos.
  Dropi: 8 pedidos trabados desde el 28-nov (cubre canas, obsequio). Sin nuevos desde las 10:30.
- 30-nov 10:34 a. m.: 531 tibios, 37 ya compraron → **399 enviados (tope; 81 quedaron), 0 fallos**. Total: 3.585 personas.
  Pedidos de gente que recibió el casino: 36 = **$3.621.800** (ayer 29-nov: 5 = $625.000, de 45 del día); 0 con el premio.
  Dropi: los 8 cubre canas trabados ya no aparecen con error (alguien los corrigió). Queda 1 nuevo (…2177).
- 30-nov: Ronald avisa que NO se está viendo el enlace del casino. La foto con pie de foto (caption) sale en Lucid como
  «[Complex Message]» y no hay forma de confirmar que el texto llegue. Cambio: casino_envio.py vuelve a mandar
  2 mensajes (foto + texto con el enlace). Posible causa de 0 jugadas desde el 24-nov. Pendiente: decidir si se reenvía
  el texto a los 399 de hoy.
- 30-nov: Ronald aprueba cambiar el casino por un BONO EN PLATA según el producto, que se actualice solo con el catálogo.
  Hecho: `bodeguita/bono/` (plantilla.html + foto.js); casino_envio.py tiene `--modo bono` (foto del bono del último
  producto preguntado + texto «Tienes un BONO de $X… responde SÍ») y `--solo-fotos`. Si un producto es nuevo o cambia de
  precio, crea su foto, la sube al repo y la usa (raw.githubusercontent …/claude/casino-bodeguita/bodeguita/bono/img/).
  34 fotos creadas. Bot: regla 0 punto 9 «BONO LA BODEGUITA» (respaldo bdg/botf/456432_antes_bono_*.json).
  FALTA: prueba a Ronald (tiene que escribir «hola» al bot) y su visto bueno → cambiar la tarea programada a `--modo bono`.
  Catálogo: IMÁN «1 unidad = 0 pesos» (error; solo 2 und $129.900). El shampoo ahora se llama «SH CUBRE CANAS S ANGELES OBSEQUIO».
- 30-nov 4:29 p. m.: con foto + texto en 2 mensajes: 536 tibios, 54 ya compraron → **193 enviados, 0 fallos** (hoy 592).
  El enlace ahora SÍ se ve en el chat (190 de 193). **PRIMERA VENTA CON EL CASINO**: Agustín, Medellín (…9623, Lucid 621864),
  1 Tensor de cadena gris a $68.400 (normal $75.900), 7 min después del envío; el bot aplicó bien el 10 % y el resumen
  salió con el precio con descuento. Confirma que el pie de foto ocultaba el texto (causa de 0 jugadas del 24 al 30-nov).
  Hoy 62 pedidos en total; 14 de gente que recibió el casino ($1.215.410). Acumulado 45 = $4.598.310.
- 30-nov: Ronald pide que los clientes del casino queden ETIQUETADOS. Creadas en Lucid: «CASINO ENVIADO» (id 164228) y
  «CASINO BODEGUITA10» (id 507846). Crear: POST /accounts/tags (formulario name=…). Poner: POST /contacts/{id}/tags/{tag_id}.
  casino_envio.py pone «CASINO ENVIADO» a cada envío exitoso; casino_medir.py pone «CASINO BODEGUITA10» a quien compra con
  el premio (lo detecta en el chat, porque el título del pedido NO trae la nota). Agustín (…9623) ya etiquetado.
  Se etiquetan con «CASINO ENVIADO» los ~3.776 que ya lo recibieron. Tabla de precios: bodeguita/casino/precios-casino.md.
- 30-nov 7:34 p. m.: nueva etiqueta «CASINO COMPRO» (id 877488) a todo el que compra después de recibir el casino;
  «CASINO BODEGUITA10» solo a quien compra CON el premio (detectado solo en mensajes del CLIENTE; nuestro texto también dice
  «QUIERO MI PREMIO»). Con el formato nuevo (foto + texto): enlace visible en 192 de 193 chats; 4 volvieron con «gané».
  **3 ventas con el premio hoy**: …9623 tensor gris $68.400, …9416 2 tensores gris $90.000, …5145 afilador $116.100 = $274.500.
- Ronald (24-nov): en este chat SOLO datos de La Bodeguita; no compararla ni mencionar Toro Verde.
- Pendiente técnico: la foto de la máquina y los sonidos del casino todavía se cargan desde el almacenamiento de
  Shopify de otra tienda (no se ve marca). Pasarlos a un alojamiento propio de La Bodeguita.

## Lo que sigue (cuando llegue lo anterior)
2. Buscar en Lucid el embudo de pedidos y el campo del anuncio de La Bodeguita.
3. Página `/pages/premios` en la tienda de La Bodeguita + subir foto y sonidos.
4. Imagen de WhatsApp con el premio en plata («gana hasta $X»).
5. Código de descuento del 10 % (Shopify y bot).
6. Prueba con Playwright.
7. Mensaje de prueba a Ronald → **esperar su visto bueno** antes de enviar a clientes.
8. Programar envíos 10 a. m. y 4 p. m. + recordatorio 9 p. m.
9. Revisar que el bot tome los pedidos con «gané en el casino».

## Reglas fijas
- Descuento máximo 10 %, solo para quien nunca ha comprado (revisar el historial completo del embudo).
- Nunca enviar a quien escribió hace menos de 6 h.
- Nada de rifas (Coljuegos).
- Las claves nunca se imprimen ni se suben al repo.

## Aprendido de Toro Verde (lo pasó el chat de Toro Verde, 2026-11-23)
- Lucid: imagen + texto como DOS mensajes en un solo `POST /contacts/{id}/send_content`
  (el pie de foto no está comprobado). `last_interaction` viene en milisegundos en `/contacts/{id}`
  y en fecha ISO en `find_by_custom_field`. Pedidos: `/pipelines/<id>/opportunities?limit=100&offset=N`.
- Enviar solo a quien escribió hace entre 6 y 23 h. No repetir el casino en 3 días. Si ese día va otra
  promo, no mandar las dos.
- Diseño: máquina tragamonedas hiperrealista (gpt-image), con el logo de la marca o símbolos clásicos
  y 7-7-7. Nada de animales «diabólicos». En grande: «Gana hasta $X de descuento» / «juega gratis hoy».
  En el premio: «¡Ganaste hasta $X!», el ahorro por producto y un botón de WhatsApp por producto.
  Sonidos reales, 3 tiros (casi, casi, gana), textos cortos.
- Medir cada día: envíos, pedidos del embudo creados después del envío y plata; dar a Ronald los números de ayer y de hoy.
  Referencia Toro Verde 18–23 nov: 2.523 recibieron, 67 ventas, $11,5 M; el 22 compró el 1,2 %.
- Mejorar con datos, un cambio a la vez: si no juegan → cambiar mensaje/imagen; si juegan y no piden → cambiar premio.
- Las tareas automáticas (10 a. m., 4 p. m. y 9 p. m. de Bogotá) se programan SOLO con la aprobación de Ronald.

### 2026-12-01 10:10 a. m. (Bogotá) — envío automático
- Enviados 312, fallos 0 (401 tibios, 73 ya habían comprado y se sacaron). Total histórico: 4.081 personas.
- Envío del 30-nov: 8 pedidos (≈ $818.710), 4 con premio (…9623 $68.400, …9416 $90.000, …5145 $116.100, …4177 $77.310 = $351.810).
- Envío del 1-dic: aún 0 pedidos (se acaba de mandar).

### 2026-12-01 mediodía — «La fuente de los deseos» (borrador, NO enviado a clientes)
- Idea de Ronald: fuente en un bosque que devuelva a la niñez (público de más de 30 años), hiperrealista.
- Página: https://fuente-labodeguita.vercel.app (proyecto Vercel fuente-labodeguita). Vercel solo carga la página desde `casino/web/fuente/index.html` del repositorio, así que basta con hacer push para cambiarla.
- Foto hiperrealista creada en Canva (fuente con barquitos de papel, canicas, pompas de jabón, ardillas y conejos). Sonidos del bosque (arroyo, pájaros, campanitas) creados en la página. Todos ganan el 10 % (no es rifa) sobre el último producto que preguntó la persona.
- Foto para WhatsApp: casino/web/fuente/fuente-wa.jpg.
- Falta: el visto bueno de Ronald; agregar «deseo/fuente» a la regla del bot; el modo `fuente` en casino_envio.py; y una prueba de 2–3 días con la mitad de las personas en el casino y la otra mitad en la fuente.
- Espacio de trabajo: se permitieron media.canva.com y export-download.canva.com para bajar la foto.
- 2026-12-01 tarde: pedido de Ronald. Ahora son **5 monedas**. Al entrar, la persona elige su deseo (salud, plata, paz en casa o trabajo). Cada moneda suma +2 % en la barra «Poder de tu deseo» (2, 4, 6, 8 y 10 %), con mensajes que crean suspenso y campanitas cada vez más agudas. La quinta moneda da el 10 % y los botones para canjearlo por WhatsApp. Todos llegan al 10 % (no es rifa) y nunca se pasa del 10 %. El progreso se guarda en el celular durante el día.
- 2026-12-01 tarde (2): pedido de Ronald. Ahora son **4 monedas**, con el premio subiendo 3, 5, 7 y 10 %. Al ganar aparece una pantalla «¡GANASTE!» con destello, lluvia de monedas y hojas, fanfarria, vibración y el ahorro en pesos contando hacia arriba. Para canjear: un **botón verde grande de WhatsApp** con «Reclamar mi descuento», los 3 pasos explicados y una cuenta regresiva hasta medianoche. Si el producto tiene varias opciones, se eligen tocándolas. El mensaje lleva el precio con descuento, el precio de antes y el código BODEGUITA10.
- 2026-12-01 tarde (3): **publicado para prueba**. Enlace: https://fuente-labodeguita.vercel.app/?n=Nombre&p=producto. Foto de WhatsApp nueva («Tienes 4 monedas de la suerte»). Regla 0 del bot (campo 456432): ahora también reconoce la fuente (mismo premio BODEGUITA10, felicitación «¡Tu deseo se cumplió!» y nota «FUENTE BODEGUITA10»). Respaldo de la regla en scratchpad/botf/456432_antes_fuente.json. Todavía no se ha enviado a clientes.
- 2026-12-01 tarde (4): casino_envio.py tiene el modo `--modo fuente` (foto fuente-wa.jpg y enlace a fuente-labodeguita). Prueba enviada a Ronald: Lucid respondió que salió. Si su ventana de 24 h está cerrada, puede que no le llegue.
- 2026-12-01 1:50 p. m.: Ronald dio el visto bueno («ya quedó full funcionando, esto mide»). Desde las 4:07 p. m. la tarea programada usa `--modo mitad`: uno recibe la fuente y el siguiente el casino. La versión de cada persona queda en variantes.json (no se sube) y casino_medir.py muestra la tabla «PRUEBA A/B». Meta de Ronald: 100 millones al mes.

### 2026-12-01 4:10 p. m. (Bogotá) — primer envío de la prueba A/B
- Enviados 121 (casino 60, fuente 61), fallos 0. Solo 342 tibios y 55 ya habían comprado; los demás ya lo habían recibido en los últimos 3 días.
- Envío de las 10 a. m.: 1 pedido con premio (…2147, $90.000).
- Prueba A/B: todavía 0 pedidos en las dos versiones (acaba de salir).

### 2026-12-02 mañana — arreglos al bot (pedido de Ronald: «optimízalo para aumentar las ventas»)
- Respaldo de los campos antes del cambio: scratchpad/botf/2dic/ (312704, 456432, 330538, 677316, 892889).
- Reglas (456432): nuevo bloque **0B «Reglas de cierre de ventas»**, arriba de todo. Precio en texto primero; no reiniciar el guion; una sola respuesta por mensaje; 1 unidad por defecto; revisar cobertura antes de pedir datos; datos en un solo mensaje (sin pedir el teléfono ni la forma de pago); cerrar el pedido apenas estén los datos; nunca prometer «una asesora te contacta»; nunca «lo revisas antes de pagar»; sin testimonios inventados; nunca descuentos por iniciativa propia; sin consejos médicos.
- Catálogo (312704): 42 preguntas frecuentes nuevas en 12 productos, solo con datos que están en la ficha. Se corrigieron los precios de las reglas: detector $119.000 → $109.000, mandala $109.000 → $109.900, y en mandala se quitó «1 unidad» (se vende desde 3). Script: bodeguita/bot/arreglos_2dic.py.
- No se puede desde aquí, hay que hacerlo en los guiones de Lucid (Sandra): quitar «una asesora te contactará» de la bienvenida y «beneficio adicional / descuento adicional»; poner el precio en el guion de mandala, tensor y Yunabi; corregir el guion del ventilador (no trae control ni USB); revisar los disparadores que abren el guion equivocado (chaleco, localizador, ventilador).
- Pendiente de Ronald: precio del IMÁN 1 unidad (el catálogo dice $0; 2 unidades $129.900).
- 2026-12-02 10:07 a. m.: envío A/B de 400 (casino 200 y fuente 200), 0 fallos. Prueba acumulada: casino 260 recibieron, 0 pedidos; fuente 261 recibieron, 2 pedidos (1 con premio, $161.100).
- 2026-12-02 mediodía — **SH Cubre Canas** (pedido de Ronald). Se leyeron 140 chats desde el 25-nov: 116 sin pedido, y de esos 43 nunca respondieron.
  - De 53 personas que pidieron el precio, solo 24 lo recibieron en texto. El guion contesta con la presentación, «una asesora te contactará» o «¿1 combo o 2 combos para regalo?».
  - Objeciones: desconfianza porque otro shampoo no les funcionó (unas 8), cada cuánto se usa y cuánto dura (5), tonos rojo, borgoña o cobrizo (3), «caro» o «sin plata» (6), cuánto trae (3), Invima (1).
  - 6 ventas perdidas con tono y datos dados y sin cerrar (…3913, …8353, …5886, …6823, …2646, …9921).
  - Aplicado en Lucid: 10 preguntas frecuentes nuevas, sin la de cobrizo «se nos agotó», y la regla_6 de cierre en la ficha. Script: bodeguita/bot/sh_cubre_canas_2dic.py. Respaldo: scratchpad/botf/2dic/312704_antes_sh.json.
  - Falta en el guion de Lucid (Sandra): mensaje inicial nuevo con el precio en texto, sin «asesora», sin «los shampoo químicos causan daño a la salud», sin «tenemos testimonios reales» y sin «¿1 combo o 2 combos para regalo?».
- 2026-12-02 tarde: Ronald dijo «cámbialo tú todo al máximo». Se anularon en 456432 las reglas 24 (ofrecer $5.000 al cliente tibio) y 96 (5 % al día siguiente a quien dijo que está caro), porque contradecían «el bot nunca ofrece descuento por su cuenta». Respaldo: scratchpad/botf/2dic/456432_antes_24_96.json.
- Guiones (flujos) de Lucid: la API solo da el nombre y el id de los 374 flujos, no deja leerlos ni editarlos. El mensaje inicial del shampoo es el flujo «Mensaje inicial -Shampoo Cubre Canas Secreto de Ángeles» (1741104604459). Hay que cambiarlo en el panel.
- Ojo: el campo 677316 (Reglas_adicionales_LucidSales) está cortado en 10.000 caracteres y no es JSON válido. Revisar si el bot lo usa.
- 2026-12-02 tarde: página con los 10 guiones nuevos para pegar en Lucid: https://claude.ai/artifact/NeE7xkns66iXXG7ipvUvNP (copia en bodeguita/bot/guiones-nuevos.html). Desde esta sesión en la nube no se puede usar la extensión de Chrome.
- 2026-12-02: medición propia de las versiones del mensaje inicial del shampoo (desde el 25-nov, muestra de contactos por anuncio). A «¿Te cansa ver…?»: 80 recibieron, 21 pidieron (26 %). C «¿Y si cubrir las canas…?»: 80 recibieron, 26 pidieron (33 %). B (borrador) no salió. La diferencia todavía es pequeña. El panel de Lucid marca 0 ventas por opción porque no conecta los pedidos con la opción. Script: bodeguita/bot/medir_versiones_sh.py.
- 2026-12-02 4:07 p. m.: envío A/B de 103 (casino 51, fuente 52), 0 fallos. Prueba acumulada: casino 311 recibieron y 1 pedido (con premio); fuente 313 recibieron y 4 pedidos (1 con premio). Pedidos de la prueba: …1265 $161.100, …9307 $109.000, …7345 $109.900, …4341 $109.000.
- 2026-12-03 10:07 a. m.: envío A/B de 328 (casino 164, fuente 164), 0 fallos. Prueba acumulada: casino 475 recibieron y 2 pedidos (1 con premio); fuente 477 recibieron y 5 pedidos (1 con premio).
- 2026-12-03 4:07 p. m.: envío A/B de 118 (casino 59, fuente 59), 0 fallos. Prueba acumulada: casino 534 recibieron, 3 pedidos ($306.310); fuente 536 recibieron, 5 pedidos ($608.900). Se espera el sí de Ronald para mandar solo la fuente.
- 2026-12-04: las preguntas frecuentes que se pusieron el 2-dic aparecieron borradas en el catálogo (312704) y la mandala volvió a tener «1 unidad». Las reglas sí seguían. Seguramente Lucid rehace el catálogo cuando alguien guarda un producto en el panel. Se volvieron a aplicar los dos scripts (arreglos_2dic.py y sh_cubre_canas_2dic.py). Para que queden fijas hay que ponerlas también en el editor de producto de Lucid. Versiones del shampoo: la muestra de la API (máximo 100 contactos por anuncio) da resultados que cambian mucho entre medidas, así que no se puede declarar ganador con confianza.
- 2026-12-04 10:07 a. m.: envío A/B de 266 (casino 133, fuente 133), 0 fallos. Prueba acumulada: casino 667 recibieron, 6 pedidos ($733.310); fuente 669 recibieron, 6 pedidos ($694.800). Empate.
- 2026-12-04: el mensaje del casino y de la fuente ahora lleva el precio con premio en pesos (por ejemplo «te queda en $116.100 en vez de $129.000»; si hay varias opciones, «desde»). Prueba enviada a Ronald en las dos versiones. Se espera su visto bueno: mientras tanto el código ya está, y la tarea programada lo usa desde el próximo envío. Para volver atrás, revertir este commit.
- 2026-12-04 4:07 p. m.: envío A/B de 57 (casino 28, fuente 29), 0 fallos; ya con el precio con premio en pesos. Prueba acumulada: casino 695 recibieron, 8 pedidos ($833.210, 2 con premio); fuente 698 recibieron, 8 pedidos ($998.610, 2 con premio). Empate en pedidos.
- 2026-12-05 10:07 a. m.: envío A/B de 400 (casino 200, fuente 200), 0 fallos. Prueba acumulada: casino 895 recibieron, 10 pedidos ($1.063.010); fuente 897 recibieron, 8 pedidos ($998.610). Siguen parejos.
- 2026-12-05 4:07 p. m.: envío A/B de 246 (casino 123, fuente 123), 0 fallos. Prueba acumulada: casino 1.016 recibieron, 11 pedidos ($1.162.910); fuente 1.017 recibieron, 9 pedidos ($1.098.510). Parejos.
- 2026-12-05 (revisión pedida por Ronald): 60 registros en el embudo 705299. Reales: 51 «Pedidos Subidos» a Dropi y 5 «Pendiente por confirmar». No son pedidos: 2 «Carritos por recuperar» y 2 errores de Dropi «Producto 2 no existe» (…8666 y …7535, el obsequio del cubre canas; hay que subirlos a mano). Casino y fuente hoy: 9 pedidos reales (5 casino, 4 fuente; …6324 quedó duplicado y se contó una vez), unos $886.410.
- 2026-12-06 10:07 a. m.: envío A/B de 400 (casino 200, fuente 200), 0 fallos. Acumulado, sin duplicados: casino 15 pedidos ($1.521.620), fuente 13 ($1.526.310). Empate.
- 2026-12-06 4:07 p. m.: envío A/B de 176 (casino 87, fuente 89), 1 fallo. Hoy: casino 3 pedidos ($514.810), fuente 3 ($298.800). Acumulado sin duplicados: casino 18 ($2.036.430), fuente 16 ($1.845.210); total 34 pedidos y $3.881.640.
- 2026-12-07 10:07 a. m.: envío A/B de 399 (casino 199, fuente 200), 0 fallos. Ayer (6-dic): casino 4 pedidos ($644.710), fuente 5 ($504.810). Acumulado sin duplicados: fuente 19 ($2.167.320), casino 19 ($2.166.330); total 38 pedidos y $4.333.650. Empate exacto.
- 2026-12-07 4:07 p. m.: envío A/B de 308 (casino 154, fuente 154), 0 fallos. Hoy: fuente 2 pedidos ($245.100), casino 1 ($75.900). Acumulado sin duplicados: fuente 20 ($2.296.320), casino 19 ($2.113.230); total 39 pedidos y $4.409.550.
- 2026-12-08: las preguntas frecuentes del catálogo se habían vuelto a borrar (Lucid rehace el catálogo desde su panel). Ahora están en las REGLAS (456432) como bloque «0C»: 45 preguntas de 12 productos. Ese campo no se borra. Script: bodeguita/bot/faq_en_reglas.py (necesita arreglos.py y sh_arreglo.py en la misma carpeta). El IMÁN en el catálogo ahora dice 1 unidad $129.900 y 2 unidades $129.900: hay que confirmarlo con Ronald.

### 2026-12-08 — fricciones de todos los productos (828 chats nuevos del 4 al 8 de diciembre; script bodeguita/bot/medir.py)
- Compraron 213 de 828 (26 % en la muestra). Tensor 39 %, detector 36 %, afilador de cadena 29 %, mandala 26 %, duo 26 %, imán 17 %, cubre canas 14 %.
- De los 615 que no compraron:
  - 222 (36 %) nunca respondieron al mensaje inicial.
  - 91 (15 %) pidieron el precio y no lo recibieron en texto: el mensaje inicial salía con 8 a 10 fotos y audios, sin precio.
  - 153 respondieron y se fueron.
  - Objeciones pocas: «caro» 14, desconfianza 14, sin plata 11, cobertura 10, tienda 10, tiempo 7.
- Los mensajes iniciales SÍ se pueden editar por la API (campo 332832 «mensajes_iniciales_lucidsales»). Hecho:
  - Precio en texto agregado a afilador de cadena, tensor, duo y mandala.
  - Esperas de 12 a 35 s bajadas a 5 s en 9 productos.
  - Script: bodeguita/bot/iniciales_precio.py. Respaldo: scratchpad/botf/2dic/332832_8dic.json.
  - El cubre canas ya tenía el mensaje nuevo con precio (Sandra lo pegó).
- Regla 0B.17: cerrar en un solo paso (pedir tono, nombre y dirección en un mensaje; nunca preguntar la cantidad aparte).
- PENDIENTE con Ronald:
  - Detector: el mensaje inicial dice «SOLO $99.900» y el catálogo dice $109.000. ¿Cuál es el precio?
  - Imán: «paga 1 lleva 2 por $129.900» (el catálogo tiene 1 y 2 unidades a $129.900, coherente con la promo).
- Postventa: 33 clientes antiguos escribieron por NOVEDAD de envío y el bot contesta «te escribirá nuestro asesor». Si nadie les escribe, el pedido se devuelve.
- «Beneficio adicional» aparece en 93 chats: viene de otros flujos de Lucid (inactividad o remarketing), que no se pueden editar por la API.
- 2026-12-08 10:07 a. m.: envío A/B de 235 (casino 117, fuente 118), 0 fallos. Ayer (7-dic): fuente 4 pedidos ($430.900), casino 3 ($305.700). Acumulado sin duplicados: fuente 22 ($2.482.120), casino 21 ($2.343.030); total 43 pedidos y $4.825.150.
- 2026-12-08 4:07 p. m.: envío A/B de 88 (casino 44, fuente 44), 0 fallos. Hoy: casino 2 pedidos ($199.800), fuente 2 ($185.800). Acumulado sin duplicados: fuente 24 ($2.667.920), casino 23 ($2.542.830); total 47 pedidos y $5.210.750.

- 9-dic 10:07 a. m. (Bogotá): envío mitad. 233 enviados (fuente 117, casino 116), 0 fallos, 47 excluidos por haber comprado. Acumulado A/B desde 1-dic: casino 1.918 recibieron, 23 pidieron (6 con premio); fuente 1.926, 25 pidieron (7 con premio). Plata sin duplicados: fuente 24 pedidos $2.667.920, casino 24 pedidos $2.671.830. Empate.
- 9-dic 4:07 p. m. (Bogotá): envío mitad. 96 enviados (fuente 48, casino 48), 0 fallos, 33 excluidos por haber comprado. Hoy: fuente 1 pedido ($129.000), casino 1 ($129.000). Acumulado A/B desde 1-dic: casino 1.964 recibieron, 23 pidieron (6 con premio); fuente 1.973, 26 pidieron (7 con premio). Plata sin duplicados: fuente 25 pedidos $2.796.920, casino 24 pedidos $2.462.930 (el casino bajó desde la mañana: algún pedido cambió de estado o se canceló).
- 10-dic: versiones del mensaje inicial del imán (chats de los últimos 7 días, 151 contactos, muestra de la API). A «🧲 ¿Alguna vez te has preguntado…?»: 47 recibieron, 5 compraron (11 %). B «¿QUÉ TESOROS SE ESCONDEN BAJO EL AGUA?»: 50 recibieron, 13 compraron (26 %). C «🔥 Te presentamos nuestro imán…»: 42 recibieron, 7 compraron (17 %). Va ganando B. Script: bodeguita/bot/bajar_iman.py (la versión se detecta por el primer texto del saludo).
- 10-dic: versiones del mensaje inicial del SH cubre canas (últimos 7 días, 154 contactos). C «¿Y SI CUBRIR LAS CANAS…?» (mayúsculas): 53 recibieron, 18 compraron (34 %), 21 no contestaron. «👋 Te saluda La Luisa💛…»: 50, 16 (32 %), 24 no contestaron. B «🖤 ¿Te cubres las canas…?»: 47, 13 (28 %), 23 no contestaron. Casi empate; C un poco arriba. El mayor problema es que cerca de la mitad no contesta el saludo. Script: bodeguita/bot/medir_versiones.py.
- 10-dic: versiones del mensaje inicial del DETECTOR (últimos 7 días, 250 contactos). «¿TE IMAGINAS LO QUE PODRÍA ESTAR ESCONDIDO BAJO TUS PIES?»: 73 recibieron, 18 compraron (25 %), 36 no contestaron. «🔎 ¿ALGUNA VEZ TE HAS PREGUNTADO QUÉ OBJETOS METÁLICOS…?»: 75, 16 (21 %), 40. «💰 Te hago una pregunta…»: 84, 16 (19 %), 52 no contestaron (62 %). Gana «¿TE IMAGINAS…?» por poco. Ninguna dice el precio en el saludo (sigue pendiente: $99.900 o $109.000).
- 10-dic 10:07 a. m. (Bogotá): envío mitad. 363 enviados (fuente 182, casino 181), 0 fallos, 62 excluidos por haber comprado. Ayer (9-dic) cerró: casino 3 pedidos ($324.800), fuente 1 ($129.000). Acumulado A/B desde 1-dic: casino 2.140 recibieron, 25 pidieron (6 con premio); fuente 2.149, 27 pidieron (7 con premio). Plata sin duplicados: fuente 26 pedidos $2.926.820, casino 26 pedidos $2.658.730. Empate en pedidos.
- 10-dic 4:07 p. m. (Bogotá): envío mitad. 128 enviados (fuente 64, casino 64), 0 fallos, 39 excluidos por haber comprado. Hoy: fuente 3 pedidos ($329.700), casino 2 ($152.820). Acumulado A/B desde 1-dic: casino 2.201 recibieron, 26 pidieron (7 con premio); fuente 2.211, 30 pidieron (9 con premio). Plata sin duplicados: fuente 28 pedidos $3.126.620, casino 28 pedidos $2.622.550.
- 11 y 12-dic: los 4 envíos programados no corrieron (la sesión no despertó; las tareas llegaron juntas el 13-dic). No se repitieron porque el juego solo va a quien escribió hace 6 a 23 h.
- 13-dic 10:07 a. m. (Bogotá): envío mitad. 400 enviados (fuente 200, casino 200; tope de 400, quedaron 124 sin enviar), 0 fallos, 74 excluidos por haber comprado. Pedidos de días sin envío (de mensajes anteriores): 11-dic fuente 3 ($228.900); 12-dic casino 2 ($228.900); 13-dic casino 1 ($129.000) hasta ahora. Acumulado A/B desde 1-dic: casino 2.388 recibieron, 30 pidieron (6 con premio); fuente 2.409, 34 pidieron (8 con premio). Plata sin duplicados: fuente 31 pedidos $3.355.520, casino 33 pedidos $3.180.250.
- 13-dic 4:07 p. m. (Bogotá): envío mitad. 307 enviados (fuente 154, casino 153), 0 fallos, 63 excluidos por haber comprado. Hoy: casino 2 pedidos ($228.900), fuente 1 ($129.900). Acumulado A/B desde 1-dic: casino 2.535 recibieron, 31 pidieron (7 con premio); fuente 2.561, 35 pidieron (8 con premio). Plata sin duplicados: casino 34 pedidos $3.280.150, fuente 32 pedidos $3.485.420.
- 14-dic 10:07 a. m. (Bogotá): envío mitad. 399 enviados (fuente 200, casino 199; tope 400, quedaron 269 sin enviar de 668), 0 fallos, 59 excluidos por haber comprado. Ayer (13-dic) cerró: casino 4 pedidos ($427.800), fuente 2 ($229.800). Acumulado A/B desde 1-dic: casino 2.730 recibieron, 34 pidieron (8 con premio); fuente 2.755, 35 pidieron (8 con premio). Plata sin duplicados: casino 36 pedidos $3.479.050, fuente 33 pedidos $3.485.420.
- 14-dic 4:07 p. m. (Bogotá): envío mitad. 363 enviados (fuente 182, casino 181), 0 fallos, 60 excluidos por haber comprado. Hoy: casino 2 pedidos ($171.800), fuente 1 ($99.900). Acumulado A/B desde 1-dic: casino 2.909 recibieron, 35 pidieron (8 con premio); fuente 2.934, 37 pidieron (8 con premio). Plata sin duplicados: casino 38 pedidos $3.650.850, fuente 34 pedidos $3.585.320.
- 15-dic 10:07 a. m. (Bogotá): envío mitad. 400 enviados (fuente 200, casino 200; tope 400, quedaron 447 sin enviar de 847), 0 fallos, 83 excluidos por haber comprado. Ayer (14-dic) cerró: casino 3 pedidos ($281.700), fuente 2 ($199.800). Acumulado A/B desde 1-dic: casino 3.107 recibieron, 36 pidieron (8 con premio); fuente 3.129, 38 pidieron (8 con premio). Plata sin duplicados: casino 39 pedidos $3.760.750, fuente 35 pedidos $3.595.310.
- 15-dic 4:07 p. m. (Bogotá): envío mitad. 398 enviados (fuente 199, casino 199; quedaron 98 sin enviar de 496), 1 fallo, 59 excluidos por haber comprado. Hoy: fuente 2 pedidos ($232.200), casino 1 ($69.900). Acumulado A/B desde 1-dic: casino 3.300 recibieron, 38 pidieron (10 con premio); fuente 3.325, 39 pidieron (9 con premio). Plata sin duplicados: casino 40 pedidos $3.730.750, fuente 37 pedidos $3.827.510 (el total del casino bajó: algún pedido anterior se canceló o cambió de valor).
- 16-dic 10:07 a. m. (Bogotá): envío mitad. 399 enviados (fuente 200, casino 199; quedaron 382 sin enviar de 781), 0 fallos, 72 excluidos por haber comprado. Ayer (15-dic) cerró: casino 4 pedidos ($427.800), fuente 2 ($232.200). Acumulado A/B desde 1-dic: casino 3.494 recibieron, 41 pidieron (11 con premio); fuente 3.516, 39 pidieron (9 con premio). Plata sin duplicados: casino 43 pedidos $4.088.650, fuente 37 pedidos $3.827.510. El casino empieza a sacar ventaja.
- 16-dic: Ronald avisó que el bot le dijo a una clienta (…1385, María Peña, afilador) que BODEGUITA10 «no es de MI BODEGUITA» y le cobró $129.000 en vez de $116.100. Causa: Lucid dejó el campo 456432 (Reglas_adicionales2) como estaba el 2-dic: se borraron la regla 0 (premio), la 0B (cierre) y la 0C (preguntas frecuentes), y volvieron las reglas 24 ($5.000) y 96 (5%). Arreglo: bodeguita/bot/restaurar_regla0.py (regla 0 con la fuente incluida, «sí aplica contra entrega» y «nunca decir que BODEGUITA10 es externo», 0B, 24 y 96 anuladas) + faq_en_reglas.py --aplicar (0C). Verificado: 113 reglas, empiezan con 0, 0B, 0C. Revisión de 103 compradores con juego desde 3-dic: hasta el 15-dic el bot sí aplicaba el premio; solo María quedó mal (Norvey …8421 llegó después de medianoche, eso es correcto). Pendiente: corregir el precio de María en Dropi a $116.100 y su visto bueno para escribirle.
- 16-dic: Ronald corrigió el pedido de María Peña (…1385) y le escribió él mismo. Caso cerrado.
- 16-dic 4:07 p. m. (Bogotá): antes de enviar se revisó que la regla 0 siga en el bot (sí). Envío mitad: 400 enviados (fuente 200, casino 200; quedaron 80 sin enviar de 480), 0 fallos, 48 excluidos por haber comprado. Hoy: casino 5 pedidos ($468.600), fuente 2 ($139.800). Acumulado A/B desde 1-dic: casino 3.687 recibieron, 46 pidieron (11 con premio); fuente 3.707, 41 pidieron (9 con premio). Plata sin duplicados: casino 48 pedidos $4.557.250, fuente 39 pedidos $3.967.310. Casino gana 4 días seguidos.
- 17-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 400 enviados (fuente 200, casino 200; quedaron 207 sin enviar de 607), 0 fallos, 60 excluidos por haber comprado. Ayer (16-dic) cerró: casino 5 pedidos ($468.600), fuente 4 ($338.700). Acumulado A/B desde 1-dic: casino 3.878 recibieron, 47 pidieron (11 con premio); fuente 3.900, 45 pidieron (9 con premio). Plata sin duplicados: casino 50 pedidos $4.643.150, fuente 42 pedidos $4.309.210.
- 17-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 235 enviados (fuente 118, casino 117), 0 fallos, 33 excluidos por haber comprado. Hoy: casino 3 pedidos ($333.900), fuente 3 ($228.900). Acumulado A/B desde 1-dic: casino 3.985 recibieron, 48 pidieron (10 con premio); fuente 4.010, 46 pidieron (9 con premio). Plata sin duplicados: casino 51 pedidos $4.719.050, fuente 43 pedidos $4.309.210.
- 18-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 397 enviados (fuente 199, casino 198; quedaron 282 sin enviar de 679), 0 fallos, 99 excluidos por haber comprado. Ayer (17-dic) cerró: casino 4 pedidos ($433.800), fuente 4 ($345.800). Acumulado A/B desde 1-dic: casino 4.177 recibieron, 50 pidieron (10 con premio); fuente 4.206, 49 pidieron (10 con premio). Plata sin duplicados: casino 53 pedidos $4.818.950, fuente 45 pedidos $4.556.010.
- 18-dic tarde y 19-dic (mañana y tarde): los envíos programados no corrieron (la sesión no despertó). No se repitieron.
- 20-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: solo 24 enviados (12 y 12), 0 fallos: había solo 62 personas que escribieron hace 6 a 23 h (normal: 600 a 900). ALERTA: pedidos en el embudo 705299 por día: 14-dic 111, 15-dic 89, 16-dic 65, 17-dic 89, 18-dic 30, 19-dic 3, 20-dic 0 (último pedido 19-dic 3:11 p. m.). No entran contactos nuevos desde el 17-dic aprox. Posible causa: anuncios de Meta apagados (pago, presupuesto o rechazo) o problema con el número de WhatsApp. Avisado a Ronald. Pedidos del juego: 18-dic casino 5 ($382.000), fuente 5 ($448.510); 19-dic casino 1 ($90.000). Acumulado A/B desde 1-dic sin duplicados: casino 57 pedidos $5.191.050, fuente 49 pedidos $4.874.620.
- 20-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: solo 5 enviados (fuente 3, casino 2), 0 fallos; solo 29 personas escribieron hace 6 a 23 h. Pedidos hoy: 1 (a la 1:14 p. m.). La caída sigue: Ronald aún no responde sobre Meta y WhatsApp.
- 21-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: solo 14 enviados (7 y 7), 0 fallos; 30 personas escribieron hace 6 a 23 h. Pedidos por día: 18-dic 29, 19-dic 3, 20-dic 1, 21-dic 1 (hasta ahora). Sigue sin entrar gente nueva. Ronald aún no responde sobre Meta y WhatsApp.
- 21-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: solo 4 enviados (2 y 2), 0 fallos; 16 personas escribieron hace 6 a 23 h. Pedidos hoy: 3. Sigue sin entrar gente nueva; Ronald aún no responde sobre Meta y WhatsApp.
- 22-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). VOLVIÓ LA GENTE: 839 personas escribieron hace 6 a 23 h. Envío mitad: 400 enviados (fuente 200, casino 200; quedaron 379 sin enviar de 779), 0 fallos, 56 excluidos por haber comprado. Pedidos por día: 19-dic 3, 20-dic 1, 21-dic 43 (se recuperó en la tarde y noche), 22-dic 3 (temprano). Acumulado A/B desde 1-dic: casino 4.330 recibieron, 55 pidieron (12 con premio); fuente 4.357, 53 pidieron (12 con premio).
- 22-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 400 enviados (fuente 200, casino 200; quedaron 44 sin enviar de 444), 0 fallos, 47 excluidos por haber comprado. Pedidos totales hoy: 13. Juego hoy: fuente 3 ($162.900), casino 1 ($117.000). Acumulado A/B desde 1-dic: casino 4.481 recibieron, 57 pidieron (14 con premio); fuente 4.512, 55 pidieron (13 con premio). Plata sin duplicados: casino 58 pedidos $5.308.050, fuente 53 pedidos $5.107.420.
- 23-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 65 enviados (fuente 33, casino 32), 0 fallos; 148 escribieron hace 6 a 23 h (bajo otra vez). Pedidos por día: 21-dic 43, 22-dic 16, 23-dic 2 (temprano). Ayer el juego: fuente 5 ($369.000), casino 2 ($206.900). Acumulado A/B desde 1-dic: casino 4.507 recibieron, 59 pidieron (15 con premio); fuente 4.536, 57 pidieron (14 con premio). Plata sin duplicados: casino 60 pedidos $5.378.050, fuente 55 pedidos $5.313.520. Prácticamente empate.
- 23-dic 4:07 p. m. (Bogotá): el contenedor se renovó y se borraron enviados.json, variantes.json (no se suben: son teléfonos) y plata01.py del scratchpad. Arreglo: casino_envio.py ahora revisa el chat de cada persona y no envía si ya recibió casino, fuente o bono en los últimos 3 días (ya_recibio). Envío: 59 candidatos, 48 saltados por haber recibido ya, 11 enviados (casino 7, fuente 4), 0 fallos. La medición A/B por versión empieza de cero desde aquí; el acumulado hasta el 23-dic en la mañana queda en este registro (casino 60 pedidos $5.378.050, fuente 55 pedidos $5.313.520). Pedidos totales: 22-dic 16, 23-dic 3.
- 24-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 30 candidatos, 24 enviados (fuente 13, casino 11), 0 fallos; 85 escribieron hace 6 a 23 h. Pedidos totales: 22-dic 16, 23-dic 4, 24-dic 0 (temprano). Medición nueva desde el 23-dic tarde: casino 18 recibieron, fuente 17, todavía 0 pedidos.
- 24-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 10 candidatos, 4 enviados (2 y 2), 0 fallos; 43 escribieron hace 6 a 23 h. Pedidos totales hoy: 4. Medición nueva desde el 23-dic tarde: casino 20 recibieron 0 pidieron; fuente 19 recibieron 2 pidieron (sin premio).
- 25-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 17 enviados (casino 9, fuente 8), 0 fallos; 41 escribieron hace 6 a 23 h. Pedidos: 24-dic 4, 25-dic 0 (temprano, Navidad). Medición nueva desde 23-dic tarde: casino 29 recibieron 0 pidieron; fuente 27 recibieron 2 pidieron.
- 25-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 1 enviado (fuente), 0 fallos; solo 19 escribieron hace 6 a 23 h. Pedidos hoy (Navidad): 0. Medición nueva: casino 29 recibieron 0 pidieron; fuente 28 recibieron 2 pidieron.
- 26-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 12 enviados (6 y 6), 0 fallos; solo 15 escribieron hace 6 a 23 h. Pedidos: 25-dic 0, 26-dic 0 (temprano). Medición nueva: casino 35 recibieron 0 pidieron; fuente 34 recibieron 2 pidieron. Sin respuesta de Ronald sobre Meta desde el 20-dic.
- 26-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 3 enviados (fuente 2, casino 1), 0 fallos; 13 escribieron hace 6 a 23 h. Pedidos hoy: 3. Medición nueva: casino 36 recibieron 0 pidieron; fuente 36 recibieron 2 pidieron.
- 27-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 10 enviados (5 y 5), 0 fallos; 39 escribieron hace 6 a 23 h (28 ya habían comprado). Pedidos: 26-dic 3, 27-dic 0 (temprano). Medición nueva: casino 41 recibieron 0 pidieron; fuente 41 recibieron 2 pidieron.
- 27-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 3 enviados (fuente 2, casino 1), 0 fallos; 14 escribieron hace 6 a 23 h. Pedidos hoy: 2. Medición nueva: casino 42 recibieron 0 pidieron; fuente 43 recibieron 2 pidieron.
- 28-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 6 enviados (3 y 3), 0 fallos; 13 escribieron hace 6 a 23 h. Pedidos: 27-dic 3, 28-dic 1 (temprano). Medición nueva: casino 45 recibieron 0 pidieron; fuente 46 recibieron 2 pidieron.
- 28-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 3 enviados (fuente 2, casino 1), 0 fallos; 22 escribieron hace 6 a 23 h (17 ya habían comprado). Pedidos hoy en el embudo: 0 (el que salía en la mañana ya no aparece; puede haberse borrado o movido). Medición nueva: casino 46 recibieron 0 pidieron; fuente 48 recibieron 2 pidieron.
- 29-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 8 enviados (4 y 4), 0 fallos; 29 escribieron hace 6 a 23 h (20 ya habían comprado). Pedidos: 28-dic 1, 29-dic 0 (temprano). Medición nueva: casino 50 recibieron 0 pidieron; fuente 52 recibieron 2 pidieron.
- 29-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 2 enviados (1 y 1), 0 fallos; solo 7 escribieron hace 6 a 23 h. Pedidos hoy: 0. Medición nueva: casino 51 recibieron 0 pidieron; fuente 53 recibieron 2 pidieron.
- 30-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 4 enviados (2 y 2), 0 fallos; 21 escribieron hace 6 a 23 h (16 ya habían comprado). Pedidos: 29-dic 0, 30-dic 0 (temprano). Medición nueva: casino 53 recibieron 0 pidieron; fuente 55 recibieron 2 pidieron. 30-dic: Ronald preguntó por pedidos de «2 litros» deshabilitados en la página; La Bodeguita no tiene productos por litros (parece Toro Verde); se le pidió aclarar.
- 30-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 5 enviados (fuente 3, casino 2), 0 fallos; 16 escribieron hace 6 a 23 h. Pedidos hoy: 1. Medición nueva: casino 55 recibieron 0 pidieron; fuente 56 recibieron 2 pidieron.
- 31-dic 10:07 a. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 5 enviados (fuente 3, casino 2), 0 fallos; 16 escribieron hace 6 a 23 h. Pedidos: 30-dic 1, 31-dic 0 (temprano). Medición nueva: casino 57 recibieron 0 pidieron; fuente 59 recibieron 2 pidieron.
- 31-dic 4:07 p. m. (Bogotá): regla 0 revisada (sí está). Envío mitad: 2 enviados (1 y 1), 0 fallos; 14 escribieron hace 6 a 23 h. Pedidos hoy: 1. Medición nueva: casino 58 recibieron 0 pidieron; fuente 60 recibieron 2 pidieron.
