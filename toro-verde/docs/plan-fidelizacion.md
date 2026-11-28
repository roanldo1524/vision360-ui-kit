# Plan de fidelización y recompra — Toro Verde (28-11-2026)

Hecho por el agente de recompra y fidelización. Se apoya en `docs/recompra-lucid-bot.md` (plan día 0-90 de octubre), `lucid-sales/plantilla-entregado.md`, `lucid-sales/plantillas-remarketing-27-11.md`, `lucid-sales/activar-recompra-dia30.md` y `casino/PLANTILLAS-META.md`.

Regla madre: **a quien ya compró, precio normal, nunca descuento.** Al cliente se le gana con valor, acompañamiento, prioridad y regalos que no son descuento (semilla de maíz criollo, consejo de campo, despacho prioritario).

---

## 1. Diagnóstico de hoy

| Dato | Valor | Fuente |
|---|---|---|
| Vuelve a comprar en 45 días | 8,1 % | Medición de Santiago, 27-11 |
| Vuelve a comprar en 90 días (cohortes may-jun) | 12,6 % a 15,9 % | Dropi, 3.738 entregados |
| Días entre compra 1 y compra 2 (mediana) | 33 (la mitad entre el día 20 y el 59) | Dropi |
| Ticket de la recompra | $316.000 (la primera: $183.000) | Dropi |
| El 8 % que recompra genera | 23 % de la facturación | Dropi |
| Entró con 1 litro → recompra | 13,2 % (el que entra con galón: 19-26 %) | Dropi |
| Clientes en el día 28-35 sin volver | 551 | recompra.py, 27-11 |
| Clientes con 60 días o más sin volver | ~1.440 | remarketing 27-11 |

Por qué la recompra está baja (no es el producto, es que nadie les escribe en el momento justo):
1. **La recompra automática está prácticamente apagada.** La secuencia «RC Recompra Toro Verde» se borró el 5 nov; el flujo del día 30 (RC S4, 1791407991298) casi no sale: de 60 clientes de 32-45 días, solo 3 recibieron algo después del día 25. `recompra.py` está listo pero en modo prueba.
2. **Después de 24 h sin hablar, solo llega una plantilla de Meta** y no hay ninguna plantilla de recompra aprobada todavía (`segunda_aplicacion_toroverde` está redactada, falta crearla).
3. **El casino ya no va a clientes** (desde el 27-11 excluye todo el historial del embudo 705299). Está bien: la plantilla `casino_recompra` ofrece descuento a clientes y **choca con la regla madre — no se debe crear ni usar.**
4. **No se verifica el resultado.** El cliente que aplicó menos de 130 ml cree que «no sirve» y no vuelve. El día 3/7 que lo rescataba murió con la secuencia.
5. Queja nueva que toca el regalo: Alberto Figueroa (28-11) recibió **semilla de maíz con gorgojos**. Si la semilla es el regalo de fidelización, hay que revisar ese lote antes de usarla como gancho.

### Meta realista (no 50 %)
El 50 % no es posible sobre toda la base: ninguna marca de contra entrega llega ahí. Donde sí se ve un 40-50 % es **entre los que responden «sí, quiero»** a un mensaje de recompra; por eso se mide así también.

| Indicador | Hoy | Meta a 90 días (cohorte de diciembre, medida en marzo 2027) |
|---|---|---|
| Recompra a 90 días | 12,6-15,9 % | **20-22 %** |
| Recompra a 45 días | 8,1 % | 12 % |
| Pedidos de recompra al mes | ~60-80 estimado | **150-200** |
| De los que responden «sí» → pedido entregado | sin dato | 45 % |
| Bajas «NO» por envío | sin dato | menos de 2 % |
| Calidad del número en Meta | verde | siempre verde |

Cuentas (a $316.000 de ticket): 150 pedidos extra al mes ≈ **$47 millones/mes** sin pauta, menos ~$55 por plantilla enviada.

---

## 2. Segmentos (por días desde la última entrega)

Se arman cada mañana cruzando Dropi (ENTREGADO por teléfono) con el embudo 705299 de Lucid.

| Segmento | Días desde la última entrega | Qué recibe | Plantilla |
|---|---|---|---|
| S1 Recién entregado | 0-2 | ENTREGADO único | `entregado_toroverde` (utilidad, ya redactada) |
| S2 Resultado | 6-8 | «¿Cómo quedó el lote?» + pedir foto | `seguimiento_lote_toroverde` (utilidad) |
| S3 Ventana de oro | 25-35 | Plan Segunda Pasada | `segunda_pasada_toroverde` (marketing) |
| S4 Vencido | 50-75 | Segunda aplicación + temporada | `segunda_aplicacion_toroverde` (marketing, ya redactada) |
| S5 Dormido | 90-180 | Pregunta primero, vende después | `rescate_lote_toroverde` (marketing) |
| S6 Muy dormido | más de 180 | 1 sola vez al año, pregunta de rescate | `rescate_lote_toroverde` |
| VIP | 2+ pedidos o $500.000+ comprados | Lo mismo, pero con audio personal de la asesora y despacho prioritario | — |
| Poma (compró $800.000+) | — | Solo seguimiento de temporada día 90-120 | `rescate_lote_toroverde` |

**Nunca reciben nada:** quien dijo NO / OPT_OUT, quien tiene reclamo, garantía, RESCATE, EVENTO_ADVERSO o NOVEDAD abiertos, quien tiene pedido en camino o sin entregar, quien tiene chat en modo humano, y quien recibió cualquier plantilla de marketing en los últimos 14 días (casino incluido).

---

## 3. Plantillas para crear en Lucid (las crea Ronald; me pasa el número del flujo)

Lucid → Plantillas de WhatsApp → Nueva → idioma Español (COL). Variable {{1}} = nombre (si no hay: «amigo»). Ninguna lleva precio ni descuento: el precio normal lo da el bot cuando el cliente responde.

### A. `seguimiento_lote_toroverde` — Utilidad — día 7
```
Hola {{1}}, ya pasó una semana desde que le llegó su Toro Verde. ¿Cómo quedó el lote?

Si todavía no ha aplicado: agite el envase y use mínimo 130 ml por bomba de 20 litros, en día seco.
```
Botones: `Seca y limpia` · `Amarilla, no muere` · `No he aplicado`
- Seca y limpia → «¡Eso es! ¿Me regala una foto del lote?» Etiqueta SATISFECHO. La foto va al banco de prueba social.
- Amarilla, no muere → 3 preguntas (cuánto echó por bomba, si llovió, qué maleza). Etiqueta RESCATE y pasa a la asesora. Sin ofertas hasta cerrar.
- No he aplicado → reenvía el video y pregunta cultivo y maleza.

### B. `segunda_pasada_toroverde` — Marketing — día 25-35
```
Hola {{1}} 🌱 Por estos días empiezan a salir puntas verdes donde había pasto duro: es la raíz vieja que intenta volver. Si le pega ahora que está tierno, gasta menos producto y menos jornal.

¿Le apartamos su segunda pasada? Paga cuando le llega 📦

Recuerde: agite el envase y mínimo 130 ml por bomba de 20 litros.

Si no quiere recibir mensajes, responda NO.
```
Botones: `Sí, apártemela` · `Todavía no` · `Tengo una duda`
- Sí → el bot ofrece **el siguiente escalón** a precio normal: si compró 1 L, le ofrece 2 L; si compró 2 L, galón; si compró galón, galón o 2 galones. Regalo: semilla de maíz criollo (si el lote está bueno) y despacho prioritario.
- Todavía no → «¿En cuántos días cree que le toca?» 15 · 30 · 45 → se agenda.
- Duda → asesora.

### C. `segunda_aplicacion_toroverde` — Marketing — día 50-75 (ya redactada el 27-11)
Texto en `lucid-sales/plantillas-remarketing-27-11.md`. Se usa tal cual.

### D. `rescate_lote_toroverde` — Marketing — día 90+
```
Hola {{1}}, hace rato no sabemos de su lote. ¿Cómo le fue con Toro Verde?

Si no quiere recibir mensajes, responda NO.
```
Botones (lista): `Me fue bien, quiero más` · `Todavía tengo` · `No me funcionó` · `Compré otro`
- Me fue bien → bot de venta, precio normal, sube de presentación.
- Todavía tengo → recordatorio en 30 días.
- No me funcionó → asesora, sin oferta (casi siempre fue subdosis: se le explica 130 ml y agitar).
- Compré otro → «¿Cuál y cómo le fue?» Se guarda para investigación.

### E. `vecino_toroverde` — Marketing — día 40, solo a SATISFECHO
```
Hola {{1}} 👋 Si algún vecino le ha preguntado por qué su lote quedó así, recomiéndenos.

Cuando el pedido de su vecino quede entregado, a usted le mandamos de regalo una bolsa de semilla de maíz criollo con su próximo pedido.

Si no quiere recibir mensajes, responda NO.
```
Botones: `Quiero recomendar` · `Ahora no`
- Quiero recomendar → el bot le da un mensaje listo para reenviar y le pide el nombre o teléfono del vecino (campo `referidor`).
- El vecino que nunca ha comprado sí puede recibir el precio de primera compra vigente (es cliente nuevo).
- El premio se da **solo cuando el pedido del vecino queda ENTREGADO** (en contra entrega, premiar antes es pagar devoluciones).

---

## 4. Actividades de recompra y números esperados

Supuestos honestos: plantilla de marketing a clientes → 15-25 % responde, 3-6 % hace pedido, ~80 % se entrega. Costo ~$55 por mensaje.

| Actividad | A quién | Volumen | Pedidos esperados | Plata esperada |
|---|---|---|---|---|
| 1. Segunda pasada día 25-35 (automática diaria) | S3 | ~80/día, ~1.800/mes | 55-110/mes | $17-35 M/mes |
| 2. Rescate 60-90+ días (una vez, en tandas) | S4 + S5 | ~1.440 la primera ronda | 40-85 | $13-27 M (una vez) |
| 3. Seguimiento día 7 (no vende; salva la siguiente venta) | S2 | ~40-60/día | sube la recompra 2-4 puntos | — |
| 4. Vecino a vecino (referidos) | SATISFECHO | ~300/mes | 10-25 pedidos nuevos/mes | $2-5 M/mes |
| 5. Club Toro Verde (canal de WhatsApp de clientes) | compradores | gratis | ayuda a 1-3 | — |
| 6. VIP: audio personal de la asesora | VIP del día 25-35 | ~10/día | cierre 2-3 veces mayor | — |

**Club Toro Verde:** lunes consejo de campo en audio (dosis 130 ml, agitar, cuándo aplicar); jueves fotos de lotes de clientes con municipio. Ofertas nunca en el club.

**Sorteos para clientes — ojo legal:** en Colombia un sorteo donde gana el azar es un juego promocional y necesita autorización de Coljuegos. Mientras no se confirme con el contador, la versión segura es **sin azar**: todo el que mande foto del lote recibe semilla de maíz en su próximo pedido, y la mejor foto del mes (la elige el equipo) recibe un regalo. Esto también aplica a la ruleta: no es mío, pero lo dejo anotado para el chat del casino.

**Contenido de valor (sin vender):** audio de 30 s de Jaime «cómo leer el rebrote» y la imagen «Limpio arriba, tierra viva abajo». Se manda dentro de la ventana de 24 h cuando el cliente escribe, no como plantilla aparte.

---

## 5. Calendario

| Cuándo | Qué |
|---|---|
| Hasta dom 30-11 5 p. m. | Black Friday solo para quien nunca compró (lo maneja el otro chat). **No se escribe a clientes**, para que no pidan el precio de Black Friday. |
| Sáb 29 – dom 30 | Ronald crea plantillas A, B y D (C ya está redactada). Yo saco la lista limpia del día 25-35 y de 60+ días en modo prueba. |
| Lun 1-12 | Arranca la segunda pasada diaria (80/día, 7-8 a. m.). Primera tanda de rescate: 300 de 60-90 días. |
| Mar 2 – vie 5 | Rescate: 300/día si la calidad del número sigue verde. Día 7 automático. |
| Lun 8-12 | Primer corte: respuestas, pedidos, bajas. Se ajusta el texto que perdió. Arranca vecino a vecino. |
| Semana 15-19 dic | Mensaje de temporada: «deje el lote limpio antes de fin de año» (precio normal). Club Toro Verde abierto. |
| Enero | Medición de la cohorte de octubre a 90 días. |

Horario de envío: 6-8 a. m. o 6-8 p. m. Una sola plantilla de marketing por persona cada 14 días (sumando el casino). Si la calidad del número baja a amarilla, se frena todo.

---

## 6. Cómo se mide (cada lunes, en ESTADO.md)
- Por envío: enviados, respondieron, dijeron «sí», pedidos, entregados, bajas NO, costo en plantillas.
- Por cohorte: % que volvió a comprar a 30, 45, 60 y 90 días (cruce de teléfonos en Dropi).
- Ticket de recompra y % de recompras que subieron de presentación.
- Fotos de lotes recibidas y casos RESCATE cerrados en 72 h.

---

## 7. Lo que aprendí de los grandes (investigación 28-11)

Pedido de Ronald: «que aprenda de los grandes: referentes de YouTube, y aplique esas estrategias por WhatsApp». Aviso honesto: no puedo ver videos. Trabajé con resúmenes y transcripciones de terceros y con la documentación oficial. Lo marco donde aplica.

| # | Qué enseña el referente | Fuente | Cómo lo aplicamos en Toro Verde |
|---|---|---|---|
| 1 | **El cliente se queda si llega rápido a su primer resultado («punto de activación»).** El primer mes decide: acompañar, fijar expectativas y cumplir lo prometido en la venta. | Alex Hormozi, video «How to Get Your Customers to Stay FOREVER» (YouTube -j8_YCWZ05Q, resumen de SozAI) y su lista de 14 estrategias contra la baja de clientes (resumen en Skool) | El «aha» de Toro Verde es **ver la maleza seca al día 3-7**. Por eso el mensaje del día 7 es lo primero que se prende y no vende: verifica 130 ml, agitar y día seco, y rescata al que echó poco. |
| 2 | **Preguntar a los que se van por qué se van, y a los fieles por qué se quedan, y copiar lo segundo.** | Hormozi (mismos resúmenes) | La plantilla de rescate del día 90 pregunta antes de vender («Me fue bien / Todavía tengo / No me funcionó / Compré otro»). Las respuestas se guardan y se leen cada lunes. A los VIP se les pregunta qué los hace volver: eso va a los anuncios y al bot. |
| 3 | **Bono de continuidad:** un regalo que vale más que lo que paga, solo para quien se compromete a seguir. | Hormozi, «$100M Money Models», parte 7: Continuity Offers (resúmenes de Shortform y Margin Notes) | **Reserva de Temporada** (sin descuento): quien aparta hoy su segunda pasada recibe despacho prioritario, semilla de maíz y calendario de pasadas de su cultivo. El precio es el normal; lo que se premia es el compromiso, no se baja el precio. |
| 4 | **El recordatorio de reposición se manda según cuánto dura el producto: muy temprano lo ignoran, muy tarde ya compró en otra parte.** El flujo se corta solo cuando el cliente vuelve a comprar. | Klaviyo, plantilla «Repeat purchase / Replenishment» y ayuda de SMS; agencia Flowium | Lo ponemos con fecha: día 25-35 (nuestra mediana es 33 días) y día 50-75. **Regla nueva del robot:** quien hizo un pedido nuevo sale de toda la secuencia ese mismo día. |
| 5 | **Mensaje antes de que llegue el pedido** para que el cliente lo reciba con ganas y no se arrepienta. | Ezra Firestone (citado en guía de Retently sobre correos post-compra) | Mensaje de «va en camino» con los 3 errores que hacen que un herbicida no funcione (dosis 130 ml, agitar el envase, no aplicar con lluvia). Es de utilidad y además baja los rechazos en puerta. Lo coordino con el robot de despacho, que maneja los mensajes de guía. |
| 6 | **Sorpresa sin condiciones** (un regalo inesperado, una nota personal) y **pedir referidos solo después de una buena experiencia.** | Recharge, guía «Surprise and delight»; Privy, «engage customers post-purchase» | A quien responde «Seca y limpia» en el día 7: audio corto de agradecimiento de la asesora. El mensaje de referidos «vecino a vecino» solo va a quien tiene la etiqueta SATISFECHO, nunca a todos. |
| 7 | **Fidelizar por WhatsApp no es mandar promociones a todos:** mensajes personales, a tiempo, por segmento. | Wati, «10 estrategias de retención»; Zenvia, «Cómo aumentar la tasa de recompra» | Cada plantilla va a un segmento con su motivo (día exacto, cultivo, lo que compró). Nada de envíos a toda la base. |
| 8 | **Una encuesta por WhatsApp que se convierte en mejoras visibles sube la recompra** (Infobip reporta un caso con +11 % en dos semanas; dato del proveedor, sin verificar). | Infobip, «Cómo crear una encuesta en WhatsApp y fidelizar» | Encuesta de 1 pregunta con botones en el día 14 («¿Cuántas bombas le quedan?»). Quien dice «ya se me acabó» salta directo a la oferta de segunda pasada. |
| 9 | **Meta limita cuántas plantillas de marketing le llegan a cada persona**, y los bloqueos y reportes de los últimos 7 días bajan la calidad del número y pueden pausar una plantilla. Si la persona responde, se abre la ventana de 24 h y ahí los mensajes no cuentan contra el límite. | Meta, documentación oficial «Per-user marketing template message limits» y calidad del número | Ya está en las reglas: 1 plantilla de marketing cada 14 días por persona (casino incluido), tandas de 300, frenar si el número baja a amarillo. Truco: **toda plantilla termina en pregunta con botón**, porque la respuesta abre las 24 h para seguir conversando gratis. |
| 10 | **En Colombia, el sorteo donde gana el azar es juego promocional y necesita autorización previa** de Coljuegos si es en 2 o más departamentos (póliza, plan de premios, respuesta en unos 15 días). Las redes sociales también entran. | Coljuegos, Decreto 1068 de 2015 y comunicados de 2021 (Portafolio, Noticias RCN) | El club de clientes usa **premios sin azar** (todo el que mande foto recibe semilla; la mejor foto la elige el equipo) hasta que se tramite el permiso. Se lo aviso también al chat del casino por la ruleta. |
| 11 | Los referentes de dropshipping en Colombia (por ejemplo, el blog de Andrey Business) hablan casi solo de confirmar pedidos contra entrega y recuperar carritos por WhatsApp; **no encontré datos serios de recompra** de ellos. | andreybusiness.com, guías de flujos de WhatsApp y carritos | Lo útil: el flujo para «cuando el cliente no responde» (segundo toque corto a las 24-48 h, dentro de la ventana). Sus cifras no tienen fuente: no las uso como meta. |

**Lo que cambia en el plan por esta investigación:**
- Primero se prende el **día 7 (resultado)**, luego el **día 25-35 (segunda pasada)** y después el rescate. Primero el resultado, después la venta.
- **Corte automático:** quien vuelve a comprar sale de toda la secuencia.
- **Toda plantilla cierra con pregunta y botones** para abrir la ventana de 24 h.
- **Reserva de Temporada** como bono de continuidad, sin bajar el precio.
- Nada de sorteos con azar sin permiso de Coljuegos.

Fuentes:
- [Hormozi — How to Get Your Customers to Stay FOREVER (resumen SozAI)](https://sozai.app/transcript/get-customers-to-stay-forever/) · [resumen en Glasp](https://glasp.co/youtube/-j8_YCWZ05Q) · [14 estrategias contra la baja (Skool)](https://www.skool.com/acceleratoruniversity/churn-checklist-alex-hormozis-14-strategies)
- [Hormozi — $100M Money Models, Continuity Offers (Shortform)](https://www.shortform.com/podcast/episode/the-game-w-alex-hormozi-2025-08-19-episode-summary-part-7-continuity-offers-100m-money-models-audiobook-ep-944) · [Margin Notes, bono de continuidad](https://margin-notes-site.pages.dev/p/framework/continuity-bonus-offer-structure.html)
- [Klaviyo — plantilla de recompra](https://www.klaviyo.com/features/flow-templates/repeat-purchase) · [Klaviyo — SMS en el flujo de recompra](https://help.klaviyo.com/hc/en-us/articles/16318679373595) · [Flowium — replenishment](https://flowium.com/blog/replenishment-marketing/)
- [Retently — flujo post-compra (Ezra Firestone)](https://www.retently.com/blog/post-purchase-email-flow-ecommerce/) · [Recharge — surprise and delight](https://getrecharge.com/?p=23203) · [Privy — post-compra](https://www.privy.com/blog/engage-customers-post-purchase)
- [Wati — retención](https://www.wati.io/es/blog/10-estrategias-de-retencion-de-clientes-para-propietarios-de-negocios-en-shopify/) · [Zenvia — tasa de recompra](https://zenvia.com/es/blog/aumentar-tasa-recompra/) · [Infobip — encuestas por WhatsApp](https://www.infobip.com/es/blog/como-crear-encuesta-en-whatsapp-y-fidelizar-clientes)
- [Meta — límites de plantillas de marketing por usuario](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/marketing-templates/per-user-limits/)
- [Coljuegos — sorteos en redes (Portafolio)](https://www.portafolio.co/negocios/empresas/coljuegos-rifas-virtuales-giveaways-y-concursos-en-redes-sociales-tendran-regulacion-558137) · [Decreto 1068 de 2015](https://cancilleria.gov.co/sites/default/files/Normograma/docs/pdf/decreto_1068_2015_pr024.pdf)
- [Andrey Business — flujos de WhatsApp cuando el cliente no responde](https://www.andreybusiness.com/colombia/blog/la-guia-definitiva-para-flujo-de-mensajes-de-whatsapp-cuando-tus-clientes-no-res)

---

## 8. Lo que necesito de Ronald
1. Crear en Lucid las plantillas A (`seguimiento_lote_toroverde`), B (`segunda_pasada_toroverde`), C (`segunda_aplicacion_toroverde`) y D (`rescate_lote_toroverde`), cada una con su flujo, y pasarme los números de flujo.
2. **No crear `casino_recompra`** (da descuento a clientes).
3. Confirmar la tabla de precios normales (1 L, 2 L, galón, poma). El «galón Cliente Toro $249.900» de octubre es un descuento a clientes: ¿se deja o se queda en precio normal? Recomiendo precio normal.
4. Confirmar que la semilla de maíz es el regalo para clientes y que ese lote está bien (hubo queja de gorgojos el 28-11).
5. Aprobar por escrito cada envío («dale a la segunda pasada», «dale al rescate»).
6. Dropi ya está conectado (lo usa el robot): no hace falta hacer nada.
