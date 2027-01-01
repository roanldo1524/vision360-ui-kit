# Innovaciones del equipo de tecnología (meta de Ronald: mínimo 3 por semana, probadas y con resultado medido)

## Semana 23 al 29 de noviembre de 2026
| # | Innovación | Problema que resuelve | Prueba | Estado | Resultado |
|---|---|---|---|---|---|
| 1 | Validación automática de más de 4 L (entregas ÷ pedidos ≥ 70 %) | Antes una persona revisaba a mano los pedidos grandes | Probada con los pedidos reales del 25 y 26-11 | Activa | Se mide en la reunión del lunes |
| 2 | Direcciones rurales o sin nomenclatura → oficina de Interrapidísimo, con aviso automático al cliente | Pedidos frenados por direcciones sin número | Probada con los pedidos pendientes | Activa | Se mide en la reunión del lunes |
| 3 | Garantías: se comprueba en Dropi que la persona sí nos compró (pedido ENTREGADO). Si tiene varios pedidos, se le pregunta cuál falló | Reclamos de gente que nunca compró (posible estafa) | Búsqueda en Dropi por celular en 5 tramos de 90 días | Activa | Pendiente: casos sin compra detectados |
| 4 | Pantalla de novedades: resueltas por el bot y por humano, y % entregado de cada grupo | No se sabía si el bot resuelve bien las novedades | — | En cola | — |
| 5 | Recompra del día 30 por código (recompra.py) | Solo 8,1 % vuelve a comprar en 45 días. Causa de raíz: el flujo «RC S4 - Dia 30 otro lote» casi no sale (de 60 clientes con 32-45 días, solo 3 recibieron algo después del día 25) | Modo prueba con datos reales: 1.533 entregados en el día 20-45 sin volver a pedir; 551 en el día 28-35 (sin poma); 80 aptos hoy | Modo prueba: falta que Ronald confirme que RC S4 no lleva descuento | Estimado: si 4 % de los que reciben el mensaje compra, ~70 pedidos y ~$13 millones más al mes |
| 6 | Lector automático de comprobantes (leer_comprobante.py): banco, cuenta destino, titular, monto, fecha, referencia; alerta si la referencia ya pagó otro pedido | Esta semana 6 comprobantes llegaron al grupo y solo 1 se procesó (y mal: se aprobó sin valor y se hizo a mano). Causa de raíz: el equipo tenía que escribir «aprobado VALOR BANCO» mirando la foto; si no lo escribía, el pedido quedaba frenado | 4 fotos reales: 4 de 4 leídas bien (banco, monto, cuenta y referencia); detectó que la misma referencia M06465472 entró 2 veces (mismo pedido 98403862, no fraude) | Activa | Ahora basta un «sí» citando el mensaje. Ahorro estimado ~2 min por comprobante y pedidos con abono que ya no se quedan frenados |
| 7 | Alarma «Lucid no pasa a Dropi» (alarma_subida.py): cada vuelta compara la hora del último pedido creado en Dropi con los pedidos que Lucid ya marca como subidos | El 29-11 se agotó el stock a las 8:35 a. m. y ningún pedido pasó a Dropi por horas: 173 pedidos de Black Friday represados, y al principio se creyó que «los clientes no confirman». Causa de raíz: nadie comparaba lo que Lucid da por subido con lo que de verdad llega a Dropi | Repaso con datos reales del 15 al 29-11 (3.104 oportunidades de Lucid, 3.833 pedidos de Dropi): con 6 pedidos y 45 min suena el 28-11 a las 3:30 p. m. (7 pedidos frenados; ese día se subieron 2 a mano) y el 29-11 a las 6:00 a. m. (34 frenados). El 24-11 con 5 sonaba por pedidos de la noche: por eso el mínimo quedó en 6 | Activa (en el bucle, de 6 a. m. a 9 p. m.) | Hoy habría avisado a las 9:20 a. m., con 42 pedidos frenados, en vez de enterarnos en la tarde con más de 130. Cada hora frenada en Black Friday son ~25 pedidos que se enfrían |
| 8 | Candado de precio en Dropi (semana 30-11, 1/3): ui_editar3.js lee cuántas unidades trae el pedido antes de poner el precio (los de 2 L vienen como 2 × 1 L) y solo guarda si el total queda EXACTO; confirmar.js no corre mientras exista PAUSA_CONFIRMAR | Los represados BF subieron a Dropi con precio normal porque el resumen de Lucid trae el precio de catálogo: 284 pedidos iban a salir cobrando de más ($19.100 a $95.100 por pedido) → rechazo en puerta y devoluciones. Causa de raíz: nadie comparaba el precio prometido (lista BF) con el de Dropi, y el editor asumía 1 unidad | Con datos reales: antes del arreglo 41 de 80 pedidos de 2 L no se dejaban corregir (total salía $299.800 y el candado no guardó ninguno mal); después, los 2 L se guardan al primer intento en $149.900. Los 3 de 2 galones quedan forzados a $479.800 | Activa (corrección en curso) | Evita ~284 cobros de más en la puerta; con ~30 % de rechazo por precio distinto serían ~85 devoluciones (≈ $2,5 M en fletes de ida y vuelta) |

## Cola de tecnología para Confirma+ (Ronald 27-11: «la gente de tecnología también propone»)
1. **Confirmar en lote**: botón «Confirmar todos los que ya dijeron SÍ» con un solo resumen para revisar.
2. **Plantilla si el chat está cerrado**: cuando «Enviar por Lucid» falla por las 24 h, mandar sola la plantilla «aclarar_dato_pedido_tv» o la de confirmación.
3. **Tiempo de respuesta**: mostrar hace cuánto el cliente no contesta y ordenar primero los más viejos (los que más se enfrían).
4. **Contador del día por persona**: cuántos confirmó cada quien desde la extensión (sale de las notas «✋ … desde el Confirmador»).
5. **Aviso de sonido** cuando entra un pedido nuevo para resolver.

## Análisis 27-11 (Santiago): ¿dónde se pierde más plata?
1. **Recompra** (la más grande): 1.533 clientes entregados en el día 20-45 no han vuelto. Recompra a 45 días: 8,1 % (62 de 762). Ticket promedio $197.687.
2. **Causa de raíz**: los flujos RC S3 (día 25) y RC S4 (día 30) existen en Lucid pero casi no se disparan: 57 de 60 clientes no recibieron ningún mensaje después del día 25.
3. **Arreglo**: recompra.py dispara RC S4 por API una vez al día a quien recibió hace 28-35 días, no volvió a pedir, no tiene queja ni chat en humano, y no compró poma. Precio normal.

## Análisis 28-11 (Santiago): comprobantes
1. **Dónde se pierde**: de 6 comprobantes que llegaron al grupo esta semana, solo 1 se procesó (y a mano). Los otros quedaron esperando que alguien escribiera «aprobado VALOR BANCO».
2. **Causa de raíz**: el robot no sabía leer la foto; todo dependía de que una persona copiara el valor y el banco.
3. **Arreglo**: leer_comprobante.py (IA de imágenes, una llamada por foto) + basta un «sí». Bonus: control de referencia repetida contra fraude y aviso si la plata fue a una cuenta que no es nuestra.

## Análisis 29-11 (Santiago): pedidos que no llegan a Dropi
1. **Dónde se pierde**: el 29-11 (Black Friday) se frenaron 173 pedidos de Lucid sin llegar a Dropi desde las 8:35 a. m. Es la venta más grande de la semana parada.
2. **Causa de raíz**: el stock se acabó en Dropi y Lucid igual marcaba «Pedidos Subidos». Ningún programa comparaba lo de Lucid con lo de Dropi, así que nadie lo vio a tiempo.
3. **Arreglo**: alarma_subida.py (solo código, cero IA) compara las dos cosas cada vuelta y deja el aviso. Lo represado se migra con migrar_represados.py cuando haya stock.

## Antes y después de la semana (23 al 29-11)
| Número | Antes (23-11) | Después (29-11) |
|---|---|---|
| Innovaciones | 0 | 7 (meta 3): 5 activas, 1 en prueba, 1 en cola |
| Confirmados por el robot sin persona | a mano casi todo | 80 % (76 de 94, 28-11) |
| Entrega de lo confirmado por el robot | sin medir | 97 % |
| Comprobantes procesados sin escribir el valor | 1 de 6 | basta un «sí» (lector activo) |
| Pedidos que Lucid no sube a Dropi | nadie lo veía | alarma activa; 173 represados listos para migrar el 30-11 |
| Recompra a 45 días | 8,1 % | 8,1 % (recompra.py en prueba: falta el sí de Ronald a RC S4) |
| Servidor apagado | se duerme cada hora | igual (falta VPS: decisión de Ronald) |

## Innovación 2-12 (Santiago): auditoría de devoluciones y casa primero

1. Dónde se pierde más: 236 devoluciones en 35 días. El 40 % (95) eligió oficina y no la reclamó (unos 10 días en oficina). Hoy hay 225 paquetes en oficina ($43,7 M); 54 con 6+ días.
2. Causa de raíz: el bot de ventas ofrece la oficina a clientes con dirección urbana, y con chat cerrado nadie les recuerda reclamar. Error nuestro de confirmación: 7 % (13 veredas a oficina sin aviso, 2 direcciones genéricas, 1 copiada mal).
3. Cambio: auditar_devoluciones.py (corre cada noche y separa error nuestro del cliente); razonar.py (veredas/fincas siempre a oficina con aviso; dirección urbana genérica a revisión); reporte de las 9 p. m. con «en oficina sin reclamar»; regla 80 de Lucid «casa primero» (lucid-sales/regla-80-casa-primero.md, falta pegarla). Prueba con datos reales: 236 devoluciones clasificadas.
4. Valor: si la regla 80 y el recordatorio de oficina bajan a la mitad las 95 devoluciones de oficina, se recuperan unas 47 ventas al mes (≈ $6,6 M a $140.000 promedio) más los fletes de ida y vuelta.

## Innovación 7-12 (Santiago): lista diaria «LLAMAR OFICINA»

1. Dónde se pierde más: 225 paquetes esperando en oficina ($43,7 M). 54 llevan 6 o más días ($9,98 M por cobrar); el más viejo, 20 días. El 40 % de las devoluciones es de oficina sin reclamar.
2. Causa de raíz: el cliente no va y nadie lo llama; la plantilla de recordatorio para chats cerrados sigue esperando el «sí» de Ronald.
3. Cambio: llamar_oficina.py arma cada día la lista para Karen ordenada por urgencia (días y valor), con celular, guía y la dirección exacta y teléfono de la oficina Interrapidísimo (45 de 54 con dirección). Sale en datos/llamar_oficina.csv y en Drive como hoja «LLAMAR OFICINA 7-12» con columna «Resultado de la llamada».
4. Valor: si las llamadas salvan la mitad de los 54, son unos 27 pedidos y ≈ $5 M cobrados en vez de devueltos, más los fletes de ida y vuelta.

## Innovación 9-12 (Santiago): pedidos de Lucid que se quedaban trabados para siempre

1. Dónde se pierde más: en Lucid había 26 clientes en «Error al subir»; 23 llevaban más de 26 horas y 22 nunca llegaron a Dropi. Los 5 más recientes (3 a 5 días) suman $905.000 en pedidos que el cliente ya había aceptado. Hoy 3 clientes de Isnos (Sandra, Edgar y Edgar) salieron con 4 días de atraso por lo mismo.
2. Causa de raíz: revisar.sh solo miraba las últimas 26 horas. Cuando el servidor estaba apagado (se duerme cada hora) o el primer reintento fallaba, el pedido salía de la ventana y nadie lo volvía a intentar. Además, si el resumen ya estaba corregido, el programa decía «SIN_CAMBIO» y no lo reenviaba.
3. Cambio (código, cero IA): la ventana pasa a 7 días (variable HORAS_ERR), el freno contra duplicados ahora mira Dropi de los últimos 8 días (hoy.json + hoy10.json) y se mantiene el tope de 3 intentos. Si el resumen ya estaba limpio y el error es «Producto 2», se vuelve a mandar solo.
4. Prueba con datos reales: recuperados en esta vuelta 2 pedidos que llevaban 4-5 días trabados: 3128945247 ($169.000) y Abelardo Gómez, Tame ($269.000) = $438.000. Ninguno duplicado (los 2 que ya estaban en Dropi se saltaron: YA_EN_DROPI).
5. Hallazgo para Ronald: 6 pedidos fallan ahora con un error NUEVO de Lucid: «discountPercent debe ser un número positivo» (el flujo de subida manda {{discount_percentage}} vacío). Eso no se arregla por la API: ver toro-verde/lucid-sales/error-descuento-subida.md.

## Innovación 11-12 A (Tecnología): rescate de chats que no cerraron

1. Dónde se pierde más: clientes que recibieron el resumen del pedido en Lucid y nunca dijeron «sí» (etapa «Pendiente por confirmar»). Hoy hay 12; uno ya había comprado por otro lado y se excluye solo.
2. Causa de raíz: el bot de Lucid insiste una vez y se calla; si el cliente mandó datos sueltos (cédula, dirección) sin la palabra «sí», el pedido queda en el aire.
3. Cambio: rescate.py lee el chat completo con la IA económica (Haiku), entiende por qué se frenó y escribe UN mensaje humano. Con el chat cerrado usa la plantilla aprobada «aclarar_dato_pedido_tv». Corre cada hora de 7 a. m. a 7 p. m. Sin descuentos ni precios nuevos, sin stock, nunca a quien ya compró ni a chats con una persona. Dudas técnicas (si quema un cultivo) y garantías abiertas NO se tocan: quedan para el equipo.
4. Prueba en ensayo con datos reales: de 12 chats, 3 mensajes listos (Alcira 2 L Sogamoso $169.000, Libardo galón La Plata $269.000, Beatriz litro Pereira $99.000 = $537.000) y 3 descartes con motivo (duda técnica sobre mora, garantía abierta, datos incompletos). Arranca solo el 11-12 a las 7 a. m. El tablero mide cuántos rescatados terminan comprando.

## Innovación 11-12 B (Tecnología): tablero «Ecommerce automático»

1. Qué es: una sola página con las 9 estaciones del negocio, de la venta en el chat a la plata, con número del día y semáforo: https://claude.ai/artifact/G53TZXGzr1XAy4w2FbHDnW (panel/generar_ecommerce.py, sin IA, se actualiza en cada vuelta).
2. Hallazgo del primer día: 306 pedidos esperan en oficinas de transportadora, $56,2 M por cobrar. Además: 39 pedidos trabados en Lucid («Error al subir»), 38 pedidos con 3 días o más en bodega, 529 clientes listos para recompra esperando el «sí» de Ronald, entrega 93 %, $532 M recaudados en 30 días.

## Innovación 14-12 (Santiago): segunda pasada para destrabar pedidos de Lucid en la misma vuelta
1. **Dónde se pierde:** entre el 13 y el 14-12, 15 pedidos cayeron en «Error al subir». Varios tenían 2 errores seguidos: primero el descuento vacío y, al reenviarlos, la presentación «2 litros», que Lucid Sales no reconoce. Cada uno esperaba otra vuelta (2 horas) para el segundo arreglo, y sin servidor despierto podía quedar trabado medio día.
2. **Causa de raíz:** revisar.sh arreglaba un solo error por pedido en cada vuelta. El segundo error aparecía cuando ya había terminado.
3. **Cambio:** revisar.sh ahora hace una segunda pasada en la misma vuelta. Si sigue el descuento, reintenta (normalmente pasa a la segunda). Si sale el error de presentación, corre fix2.py (que convierte «2 litros» en 2 x LITRO y deja el precio que aceptó el cliente) y vuelve a subir.
4. **Prueba con datos reales (14-12, 2:20 p. m.):** el pedido 1368042716389540 tenía primero el error de descuento y después el de presentación. Quedó en Lucid Sales en la misma vuelta: «Tu pedido se ha actualizado en Lucid sales correctamente».
5. **Resultado:** cada pedido con doble error sube 2 horas antes, sin persona. El equipo no tiene que hacer nada.
6. **Lo que sigue trabado:** «ciudad o departamento no encontrados» (El Santuario, Antioquia). Lucid Sales no reconoce ese municipio y lo sube Karen a mano.

## Innovación 16-12 (Santiago): el robot entiende «4 litros» = 1 galón (2/3 de la semana)
1. **Dónde se pierde:** el día que llegó el stock (16-12) el robot frenó 11 pedidos de galón ($269.000 c/u, unos $2,96 M) con el motivo «en el chat 1 L, en Dropi 4 L». Otros 24 quedaron como duda en revision_auto por la misma razón ({'LITRO':4} contra {'GALON':1}).
2. **Causa de raíz:** el resumen del chat dice «Presentacion 4 litros». El robot buscaba la palabra «LITRO» y contaba 1 litro, sin mirar el número de adelante. En revision_auto se comparaban nombres de presentación y no litros totales.
3. **Cambio:** razonar.py lee el número antes de «litros» (4 litros = 4, 20 litros = 20, «LITRO» solo = 1, «GALON» = 4). revision_auto.py compara los litros totales (1 GALON = 4 x LITRO = 4 L). Una diferencia real de cantidad (4 L contra 2 L) sigue frenando.
4. **Prueba con datos reales:** «1 x Presentacion 4 litros» = 4, «GALON» = 4, «2 x 2 Litros» = 4, «LITRO» = 1, «20 litros» = 20. En la vuelta siguiente, 9 de los 11 pedidos frenados quedaron confirmados (PENDIENTE en Dropi). Los otros 2 siguen por otro motivo.
5. **Resultado:** unos $2,4 M en galones confirmados sin que Karen los revise uno por uno, el mismo día del stock. Cero falsos positivos: el caso real de 4 L contra 2 L (Delfín 101260647) siguió frenado.

## Innovación 21-12 (Santiago): pedidos sin nombre que no generaban guía se corrigen solos (1/3 de la semana 21-27 dic)
1. **Dónde se pierde**: 14 pedidos confirmados ($3,27 M) estaban trancados sin guía. Interrapidísimo y Envía respondían «NombreDestinatario obligatorio».
2. **Causa de raíz**: Lucid Sales sube algunos pedidos a Dropi con el nombre vacío; el nombre completo queda en el apellido. En Lucid el contacto y el resumen sí tienen nombre. La falla está en la integración Lucid Sales → Dropi, no en el robot.
3. **Arreglo (código, sin IA)**: `nombre_auto.py` + `nombre_lote.js`. Cada 10 min (vigía) y en cada vuelta, busca pedidos sin guía con nombre o apellido vacío y los llena con el Nombre/Apellido del resumen de Lucid, sin tildes ni ñ.
4. **Prueba**: 13 corregidos a mano con la herramienta; el mismo día el vigía corrigió solo el pedido 101903958 (Octavio Andrés Chaparro). 0 falsos positivos.
5. **Resultado**: $3,27 M en pedidos destrabados y ya no se trancan más por esto.
6. **Ese mismo día**: se apagó la cancelación automática de «repetidos» (cancelaba la orden nueva de un pedido editado). Se recrearon 4 ventas perdidas ($636.000) con permiso de Ronald.

## Innovación 23-12 (Santiago): litro agotado sin perder ventas (2/3 de la semana 21-27 dic)
1. **Dónde se pierde:** se agotó el herbicida de 1 litro, que es la puerta de entrada de la mayoría de clientes nuevos ($99.000). Sin control, el bot seguía vendiendo litro y el robot confirmaba pedidos que no se podían despachar, con riesgo de cancelaciones y clientes molestos. La otra opción era perder esas ventas.
2. **Causa de raíz:** el stock no estaba conectado con lo que vende el bot (Lucid), lo que confirma el robot (Dropi) ni lo que muestra la tienda (Shopify). Cada uno vendía por su lado.
3. **Cambio (código, sin IA):**
   - Shopify: LITRO marcado como agotado en los 3 productos. Galón y poma siguen disponibles.
   - `litro_espera.py` dentro de `conf_seguro.sh`: los pedidos de 1 o 2 litros no se confirman ni se cancelan. Quedan en REVISAR HUMANO con nota en Dropi y etiqueta en Lucid «LITRO AGENDADO 10 ENERO».
   - `litro_lucid.py` dentro de `revisar.sh`: si el pedido de litro se queda en Lucid Sales, no se sube a Dropi; queda sin envío.
   - Todo queda anotado en la hoja «Pedidos litro agendados enero 2027», para enviar desde el 10 de enero.
   - Bot: regla nueva de Lucid Sales lista para pegar (`lucid-sales/PEGAR-litro-agotado.md`). Ya no ofrece litro, empuja galón y poma, y agenda el litro solo si el cliente insiste.
4. **Prueba:** datos de prueba (1 L, 2 L, galón, 1 L sin presentación). Frena solo 1 L y 2 L; galón y cebo de hormiga pasan (se ajustó el rango de precio para no confundir el cebo de $109.900). Resumen real de Lucid (Alberto Sarmiento, 1 L) bien leído.
5. **Resultado esperado:** 0 pedidos de litro despachados sin stock. Las ventas de litro quedan guardadas para enero en lugar de perderse. Cada cliente que llega por litro ve primero el galón ($269.000, 2,7 veces el ticket), lo que sube la conversión a ticket alto. Se medirá cuántos pasan de litro a galón cuando la regla esté pegada en Lucid.
6. **Para el equipo:** la hoja de enero y la etiqueta LITRO AGENDADO 10 ENERO en Lucid. Para reactivar el litro: `touch /tmp/dropi/LITRO_HAY` y borrar la regla de Lucid Sales.

## 25-12 (Santiago): diagnóstico, el robot quedó sin acceso a Dropi (no cuenta como innovación)
1. **Dónde se pierde:** desde el 25-12 a las 5 a. m. el robot no puede iniciar sesión en Dropi. Sin sesión no confirma pedidos, no pone quejas al CAS, no reclama devoluciones y no corrige nombres. Todo eso vuelve a ser trabajo manual.
2. **Causa de raíz (probada):** Dropi cambió su inicio de sesión. Ahora consulta `api.dropi.co/api/captcha/required`, y tanto esa consulta como `api.dropi.co/api/login` responden 403 «Access denied» a nuestro servidor. El resto de la API sí responde (401, token vencido), así que Dropi solo bloquea el inicio de sesión desde servidores. No es la clave.
3. **Qué lo arregla:** necesita a Ronald. Opción A: pedirle a soporte de Dropi un token de integración o API, o que permita el inicio de sesión automático de la cuenta. Opción B: iniciar sesión desde un computador de la oficina y dejar ahí el robot (VPS propio o Remote Control). El robot ya reintenta solo en cada vuelta.

## 28-12 — Ventas del día solo con Lucid (semana 1/3)
- **Problema:** desde el 25-12 Dropi bloquea al robot. No sale el reporte de las 9 p. m. y nadie sabe cuántas ventas entraron ni cuáles faltan por subir.
- **Causa:** todos los números del reporte salen de Dropi.
- **Solución:** `lucid/ventas_lucid.py [días]` lee el embudo 705299 de Lucid, que sí responde. Da por día: pedidos, plata y etapa. Deja la lista para Karen en /tmp/dropi/ventas_lucid.md con hora, cliente, celular, valor y etapa. Solo lee; no escribe nada en Lucid.
- **Prueba con datos reales (5 días):** 28-12: 8 tarjetas, $4.971.000. 27-12: 4, $536.000. 26-12: 7, $1.174.000. 25-12: 6, $1.614.000. 24-12: 8, $1.981.000.
- **Resultado:** hoy aparecieron 4 pedidos en «Corregido - Por Subir» (no están en Dropi), por $3.269.000. Uno puede estar repetido: Silvio Pineda 573046070228 tiene dos pomas de $995.000. Así Karen sabe exactamente cuáles revisar.

## 30-12 — Diagnóstico (no cuenta como innovación)
- Ventas de 7 días por Lucid (ventas_lucid.py 7): 53 tarjetas, unos $16,3 M. 28-12 fue el mejor día: 16 tarjetas, $7,5 M.
- Hay 8 tarjetas en «Corregido - Por Subir» (del 28 al 30-12). Lucid dice «actualizado en Lucid sales correctamente», pero sin Dropi no se puede comprobar que hayan llegado. No se activó ninguna alerta para no dar falsos avisos; queda para revisarlo cuando Dropi vuelva.
- Semana: 1 de 3 innovaciones. El bloqueo de Dropi frena casi todo lo demás.

## 1-1 — Semáforo de llaves en salud.py (semana 29-12 a 4-1: 2/3)
1. **Dónde se pierde:** desde el 31-12 en la tarde el robot no confirma nada, aunque la sesión de Dropi sí entra. El monitor de salud marcaba «Sesión de Dropi ✅», o sea que no daba la alarma. Además, desde el 1-1 a las 9:41 a. m., Lucid rechaza la llave. Cada hora caído son pedidos sin confirmar y trabajo a mano para Karen.
2. **Causa de raíz:** salud.py solo miraba si los archivos se movían y nunca probaba si Lucid y Dropi aceptaban la llave. La falla real era la llave, no la sesión.
3. **Cambio (código, sin IA):** salud.py hace en cada vuelta una consulta real a Lucid y a Dropi. Si falla, marca ⚠️ con el código, **desde cuándo** está caído (guardado en /tmp/dropi/llaves_caida.json) y **qué tocar** para arreglarlo. Cuando vuelve a funcionar, borra la marca sola.
4. **Prueba con datos reales (1-1, 2:15 p. m.):** «Llave de Lucid · responde 401 desde 01-01 09:41 AM» y «Llave de Dropi · responde 401 desde 31-12 tarde», cada una con su arreglo. 0 falsos positivos: las dos fallas son reales.
5. **Resultado:** el panel y el reporte muestran ahora la causa exacta y cuánto tiempo lleva caído. Así se acorta el tiempo hasta que Ronald lo arregla.
6. **Para el equipo:** en la pantalla de salud del panel salen las líneas «Llave de Lucid» y «Llave de Dropi». Si salen en ⚠️, hay que hacer lo que dice «ARREGLO».
