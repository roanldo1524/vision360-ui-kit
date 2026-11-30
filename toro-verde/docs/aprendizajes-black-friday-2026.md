# Aprendizajes del remarketing Black Friday (28-29 nov 2026)

Para repetirlo mejor en la próxima fecha especial. Los cortes de la mañana están abajo; **el cierre del domingo a las 9:41 p. m. está en la sección «Cierre»** (la oferta se extendió hasta las 11:59 p. m.).

## Qué se hizo
| Envío | Cuándo | A quién | Mensajes | Costo aprox. |
|---|---|---|---|---|
| 1. Por API, revisando chat por chat | Sáb 28, 4:28-5:17 p. m. | Clientes con último pedido hasta el 25-oct + leads de anuncios | 1.583 | $87.000 |
| 2. Difusión desde el panel de Lucid | Dom 29, 8:05 a. m. | Base grande: última interacción antes del 9-nov, sin compradores ni pedidos en camino | 29.818 | $1.640.000 |

Plantilla `black_friday_toroverde` (flujo 1795900646222): imagen cuadrada + 3 precios + «no paga nada antes» + 2 botones.

## Resultados (corte 29-11, 11:55 a. m.)
- **Difusión del domingo: 107 pedidos, $24,0 M. Conversión 0,36 %. CPA ≈ $15.300. $14,6 vendidos por cada $1.**
- Envío del sábado: 13 pedidos, $1,8 M. Conversión 0,82 %. CPA ≈ $6.700.
- Día completo del domingo: más de 230 pedidos (récord de la empresa; antes 197).

### Cuándo compran (difusión enviada a las 8:05 a. m.)
| Hora | Pedidos | Valor |
|---|---|---|
| 8-9 a. m. | 49 | $10,2 M |
| 9-10 a. m. | 34 | $7,9 M |
| 10-11 a. m. | 15 | $3,2 M |
| 11-12 m. | 9 | $2,6 M |

**El 78 % de las ventas entra en las 2 primeras horas.** El domingo temprano funciona: el campesino mira el celular antes de salir.

### Qué compran (difusión)
| Presentación | Pedidos | Valor | % de la plata |
|---|---|---|---|
| Galón $239.900 | 38 (+3 con precio lleno) | $9,9 M | 41 % |
| Poma $899.900 | 7 | $6,3 M | 26 % |
| 2 litros $149.900 | 41 (+2 con precio lleno, +1 doble) | $6,8 M | 28 % |
| 1 litro | 4 | $0,4 M | 2 % |

**7 pomas (el 7 % de los pedidos) dejaron el 26 % de la facturación.** El litro casi no se vendió porque no se ofreció: sacarlo de la oferta subió el ticket a ~$224.000.

### Quién compra (envío del sábado, por segmento)
| Segmento | Enviados | Pedidos | Conversión |
|---|---|---|---|
| Leads recientes que nunca compraron (4-26 nov, 48 h sin escribir) | 189 | 4 | **2,1 %** |
| Leads de 35-60 días | 129 | 1 | 0,8 % |
| Clientes con último pedido hace 34-60 días | 279 | 2 | 0,7 % |
| Clientes de 61-120 días | 345 | 2 | 0,6 % |
| Clientes de 121-365 días | 641 | 4 | 0,6 % |

**El lead reciente que nunca compró convierte 3 veces más que el cliente viejo.** Los clientes respondieron mucho menos de lo que se estimó (se esperaba 3-6 %; fue 0,6-0,7 %).

## Lo que funcionó
1. **Una sola oferta clara, con precio en pesos y fecha de cierre.** Copiado del mensaje de Titanturk.
2. **«No paga nada antes: paga cuando el pedido ya esté en sus manos».** Quita el miedo a la estafa.
3. **Imagen cuadrada** (WhatsApp la muestra completa) con los 3 envases y la semilla de regalo.
4. **Dos botones:** «Quiero mi oferta» y «Tengo una pregunta». El primero responde solo con los 3 precios y pide el municipio.
5. **Etiqueta de exclusión única (`NO ENVIAR BF LEADS`)** puesta por API a compradores, pedidos pendientes de Dropi, compradores recientes de Shopify, cancelados/devueltos y garantías. Así la difusión se filtra con una sola condición.
6. **Vigilancia cada hora:** contar ventas, etiquetar y corregirle por chat el precio a quien el bot le cotizó lleno.

## Lo que falló y cómo evitarlo la próxima vez
| Problema | Qué pasó | Para la próxima |
|---|---|---|
| **El bot cotizaba precio de catálogo** | El sábado falló en 1 de cada 4 chats; el domingo, en ~5 % de los pedidos. El bot no lee etiquetas y Lucid Sales reescribe el catálogo. | **Cambiar los precios en el panel de Lucid Sales (producto de WhatsApp) ANTES de enviar** y probar con un número propio: «¿cuánto vale el galón?». |
| **Fecha mal en la plantilla** | Decía «domingo 30» y el domingo era 29. | Verificar día y fecha contra el calendario antes de mandar a aprobación. |
| **Plantilla creada a última hora** | Se aprobó el sábado a las 4:27 p. m.; se perdió el viernes y la mañana del sábado. | Dejar la plantilla aprobada **3 días antes**. |
| **La API de Lucid no lista contactos** | Solo se alcanzó por API a 1.583; el resto fue por Difusión manual, sin leer chats. | Pedir a Lucid una exportación de contactos, o armar la difusión con días de anticipación. |
| **La lista de cancelados llegó 1 minuto tarde** | Se etiquetó a las 8:06; la difusión salió a las 8:05. | Tener todas las listas de exclusión (Dropi pendientes, cancelados, Shopify, garantías) etiquetadas **el día anterior**. |
| **Sin asesoras el día fuerte** | Los chats en «humano» se quedan sin respuesta. | Tener al menos una persona en turno el día del envío. |
| **Una clienta con pedido en preparación recibió la oferta** | El filtro por chat no la vio. | Cruzar siempre con la lista de Dropi del mismo día. |

## Reglas para la próxima campaña
- **Orden de envío:** primero leads recientes que no han comprado (los que más convierten), después la base grande, al final clientes.
- **Hora:** domingo o festivo entre 7:30 y 8:30 a. m. Nunca después de las 6 p. m.
- **Oferta:** sin el litro. Empujar galón y poma; la poma es la que mueve la facturación.
- **Presupuesto:** ~$55 por mensaje. Con una conversión de 0,35 %, cada 10.000 mensajes cuestan $550.000 y traen ~35 pedidos (~$7,8 M).
- **Meta realista:** una base de 30.000 leads viejos da 100-150 pedidos en un día, no 500.
- **Un solo mensaje por persona por día.** El refuerzo, si se hace, al día siguiente o con 7 horas de diferencia y solo si el número sigue en verde.
- **Legal:** sorteos con azar necesitan permiso de Coljuegos; palabras prohibidas y dosis en mensajes de uso siguen aplicando.

## Cierre del domingo 29-11 (corte 9:41 p. m.)
| | Pedidos | Valor |
|---|---|---|
| Difusión del domingo (29.818 mensajes) | 135 | $32,3 M |
| Lista del sábado (1.583 mensajes), pedidos del domingo | 9 | $2,0 M |
| **Remarketing del domingo** | **144** | **≈ $34,3 M** |
| Pauta | 238 | $39,9 M |
| **Día completo** | **382** | **≈ $74,2 M** (récord anterior: 197 pedidos) |

- **Campaña completa (sábado + domingo): 153 pedidos con 31.401 mensajes (~$1,73 M). Conversión 0,49 %. CPA ≈ $11.300. Unos $21 vendidos por cada $1.**
- Difusión sola: 0,45 % de conversión, CPA ≈ $12.100. Lista del sábado: 18 pedidos (9 + 9), 1,1 %, CPA ≈ $4.800.
- Qué se vendió en la difusión: 60 de 2 litros, 54 galones (+2 a precio lleno), 9 pomas, 1 pedido de 2 galones.
- **La mitad del remarketing fue recompra:** a las 8 p. m., 72 de 142 pedidos eran de clientes con «Entrega realizada» ($20,3 M, ticket ~$282.000) y 70 de personas que nunca habían comprado ($12,5 M, ticket ~$179.000). En todo el día hubo 108 pedidos de recompra ($28,6 M).
- Estado de los 382 pedidos a las 9:41 p. m.: 308 subidos ($64,2 M), 37 corregidos por subir ($4,4 M), 12 con error al subir ($3,2 M), 25 pendientes de confirmar ($1,4 M).
- **Ojo con el conteo:** los 382 son registros del embudo (incluye sin confirmar, errores y 7 repetidos). **Ventas confirmadas del día: 341 ≈ $68,3 M; remarketing confirmado: 129 · $29,8 M** (CPA real de la difusión ≈ $13.400). En la próxima campaña, reportar por etapa desde el primer corte.
- La meta de $100 M no se alcanzó: el día cerró cerca de $74 M.

### Cierre final (lunes 30-11, 8:30 a. m., con la noche incluida)
- **Domingo: 360 ventas confirmadas ≈ $71,5 M.** Remarketing: 132 ventas ≈ $30,3 M. Pauta: 228 ≈ $41,2 M.
- **Campaña completa: 141 ventas ≈ $31,7 M, conversión 0,45 %, CPA ≈ $12.300, ~$18 vendidos por cada $1.**
- **10 pedidos confirmados no entraron solos a Lucid Sales** porque el bot dejó vacío el departamento. Se resuben corrigiendo el campo «Resumen del pedido» y lanzando el flujo «Subir nuevamente - LucidSales»; 7 se recuperaron así. El bot ya tiene regla para separar ciudad y departamento.

### Aprendizajes nuevos de la tarde
- **Los chats en «modo humano» casi nunca son ventas:** de 56 con actividad, 7 tenían intención de compra; el resto eran reclamos («no me funcionó») o estado de pedido. Mandar la oferta a clientes viejos despierta reclamos: hay que tener quién los atienda.
- **El bot trataba al cliente viejo como «posventa» y no le vendía.** Se corrigió a las 5:45 p. m.; debe quedar así desde antes del envío.
- **Extender la oferta hasta la medianoche** sirvió para no perder a los que escriben tarde; decidirlo desde el principio y ponerlo en la plantilla.
- **Entregar a la asesora una hoja con los pendientes** (pagos por validar, pedidos por subir, garantías) al cerrar el día.

## Archivos
- Campaña y textos: `toro-verde/recompra/campana-black-friday-28-11.md`
- Robots: `recompra/bf_enviar.py` (envío con filtro por chat), `bf_corte.py` y `bf_hoy.py` (cortes), `bf_empujon.py` (cierre), `bf_etiquetar.py`
- Imágenes: `recompra/black_friday_cuadrada.jpg`, `black_friday_precios_chat.jpg`, `black_friday_recordatorio.jpg`
- Instrucción de la difusión: `recompra/PROMPT-CLAUDE-CHROME-difusion-bf.md`
