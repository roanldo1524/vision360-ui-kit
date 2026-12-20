# Instrucción para Claude en Chrome · «ÚLTIMAS UNIDADES 2026» (20-12-2026) · versión para lanzar sin preguntar

Trabaja en el panel de Lucid Bot (https://panel.lucidbot.co), cuenta de Toro Verde. Ronald autorizó lanzar sin volver a preguntar. Sigue los pasos en orden.

## PASO 0 — Esperar la aprobación
Abre la lista de plantillas de WhatsApp y mira el estado de `ultimas_unidades_2026`.
- Si dice **Aprobada**: sigue al paso 1.
- Si dice **Pendiente / En revisión**: espera 5 minutos, recarga y vuelve a mirar. Repite hasta que esté aprobada.
- Si dice **Rechazada**: detente y avísale a Ronald el motivo. No hagas nada más.

## PASO 1 — Flujo
- Duplica el flujo **«Oferta Black Friday»** y nómbralo exactamente **«Oferta Ultimas Unidades 2026»**. (Si ese flujo ya no existe, crea uno nuevo que envíe la plantilla con sus dos botones.)
- Cambia la plantilla del flujo por `ultimas_unidades_2026`.
- En los dos botones: quita la etiqueta «OFERTA BLACK FRIDAY» y pon **«OFERTA ULTIMAS UNIDADES 2026»** (ya existe).
- Respuesta del botón «Quiero el mío»:
  `¡Listo! 🙌 Últimas unidades 2026: 2 litros $149.900 · galón de 4 litros $239.900 · poma de 20 litros $899.900, con semilla de maíz criollo de regalo. Paga al recibir. ¿Cuál le separo y para qué municipio?`
- Respuesta del botón «Tengo una pregunta»: `Claro que sí, cuénteme su pregunta y se la resuelvo de una vez 🌱`
- Publica el flujo y anota la hora.

## PASO 2 — Esperar 25 minutos
Apenas el flujo existe, un robot aparte le envía primero a una lista pequeña de leads ya revisados y les pone la etiqueta «OFERTA ULTIMAS UNIDADES 2026». Espera **25 minutos** desde que publicaste el flujo antes de seguir, para que la difusión no les repita el mensaje.

## PASO 3 — Difusión 1: personas que NUNCA han comprado (de cualquier fecha)
Crea una difusión con el flujo «Oferta Ultimas Unidades 2026» y estos filtros:
- **Última interacción**: Menor que `2026-12-19 00:00` (sin fecha mínima: también los de bien atrás).
- Etiquetas con la condición **«No es»**, cada una en su propia fila:
  Entrega realizada · Compra Realizada Lucid Sales · Pedido subido LucidSales · CLIENTE_TORO · Shopify · VENTA BLACK FRIDAY ·
  PEDIDO_EN_CURSO · Guia generada · Reparto · Oficina · Novedad · Devolucion realizada · Subido a Google Sheet · CLIENTE CONFIRMO ·
  Confirmacion landing · Proceso de subida landing · Fallo al subir pedido LucidSales ·
  OPT_OUT · Cliente no interesado · NO CASINO · NO ENVIAR BF LEADS · EVENTO_ADVERSO · RESCATE · ALTO_RIESGO_DEVOLUCION · SUBDOSIS · GARANTIA ABIERTA · NO ENVIAR PEDIDO RECIENTE ·
  CASINO ENVIADO · OFERTA ULTIMAS UNIDADES 2026 · VENTAS NAVIDAD

Mira el **número de receptores**:
- Si está entre **1.000 y 45.000** y la hora es entre **7:00 a. m. y 5:30 p. m.**: **envía la difusión ahora**.
- Si da otro número o ya pasaron las 5:30 p. m.: **no envíes**; déjala guardada y avísale a Ronald el número.

## PASO 3B — Difusión 2: clientes que ya recibieron su pedido hace 30 días o más
Crea otra difusión con el mismo flujo y estos filtros:
- Etiqueta **«Es»**: `Entrega realizada`.
- **Última interacción**: Menor que `2026-11-20 00:00` (no han escrito en 30 días: no tienen pedido reciente).
- Etiquetas con la condición **«No es»**, cada una en su propia fila:
  PEDIDO_EN_CURSO · Guia generada · Reparto · Oficina · Novedad · Devolucion realizada · Pendiente UpSell · Fallo al subir pedido LucidSales · Pedido por subir · Subido a Google Sheet ·
  OPT_OUT · Cliente no interesado · NO CASINO · EVENTO_ADVERSO · RESCATE · ALTO_RIESGO_DEVOLUCION · SUBDOSIS · GARANTIA ABIERTA · NO ENVIAR PEDIDO RECIENTE ·
  CASINO ENVIADO · OFERTA ULTIMAS UNIDADES 2026 · VENTAS NAVIDAD

Mira el **número de receptores**:
- Si está entre **300 y 15.000** y la hora es entre **7:00 a. m. y 5:30 p. m.**: **envía la difusión ahora**.
- Si da otro número o ya pasaron las 5:30 p. m.: **no envíes**; déjala guardada y avísale a Ronald el número.

## PASO 4 — Reporte
Escribe a Ronald: estado de la plantilla, hora en que publicaste el flujo, número de receptores de CADA difusión, hora de envío de cada una y cualquier etiqueta o filtro que no encontraste con ese nombre exacto.

## Reglas
- **Nada a clientes con pedido en tránsito.** La etiqueta `NO ENVIAR PEDIDO RECIENTE` marca a todo el que tiene pedido desde el 15-11; no la quites de los filtros.
- Nunca a alguien que ya compró, que tenga pedido en curso, garantía o reclamo.
- No cambies nada más en el panel (ni el bot, ni otros flujos, ni otras difusiones).
