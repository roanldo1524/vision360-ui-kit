# Campaña masiva Black Friday — 28 al 30 nov 2026

Pedido de Ronald (28-11): «mensaje masivo de venta a todos los leads, excluyendo pedidos en tránsito, a quien compró en los últimos 20 días y a garantías; etiquetar con OFERTA BLACK FRIDAY a quien compre».

## Qué ya quedó listo
- **Etiqueta en Lucid «OFERTA BLACK FRIDAY»**, id **575954**, creada por la API.
- **Robot que etiqueta** (`recompra/bf_etiquetar.py`): cada 15 min mira el embudo 705299. Si un contacto que recibió el mensaje hace un pedido después del envío, le pone la etiqueta. Probado en modo prueba. Corre hasta el lunes 1-12 a las 12 m.

## Por qué hace falta una plantilla
Fuera de la ventana de 24 h, WhatsApp solo deja escribir con una **plantilla aprobada por Meta**. En Lucid no existe ninguna de Black Friday (revisado por la API: no hay flujo ni plantilla BF). La API no deja crearlas, así que la crea Ronald.

### Plantilla `black_friday_toroverde` — Marketing — Español (COL)
- Encabezado: imagen (la del casino o una con «BLACK FRIDAY · Toro Verde», sin precio en la imagen).
- Variable {{1}}: nombre (si no hay, «amigo»).

```
Hola {{1}} 🔥 Llegó el BLACK FRIDAY Toro Verde y solo dura hasta el domingo a las 8 p. m.

✅ 2 litros a $149.900
✅ Galón a $239.900 (el que más rinde para la finca)
✅ Poma de 20 litros a $899.900

📦 Paga cuando lo recibe, en su casa o en la oficina de Interrapidísimo de su pueblo.
🌽 Semilla de maíz criollo de regalo.

Para que le funcione: agite el envase y use mínimo 130 ml por bomba de 20 litros.

¿Se lo apartamos hoy?

Si no quiere recibir promociones, responda NO.
```
Botones (respuesta rápida): `Quiero el galón` · `Quiero 2 litros` · `No, gracias`

Flujo que debe tener en Lucid:
- `Quiero el galón` / `Quiero 2 litros` → pasa al bot de venta, que pregunta el municipio y arma el pedido con precio BF.
- `No, gracias` → etiqueta OPT_OUT (391607).

## A quién NO le llega (se revisa uno por uno antes de enviar)
1. Quien tenga un pedido en tránsito o sin entregar (Dropi).
2. Quien haya comprado en los últimos 20 días: embudo 705299 de Lucid (hoy son **1.020 contactos**) y Dropi.
3. Quien tenga una garantía o un reclamo abierto (registro de garantías de Sofía, quejas CAS, etiqueta Novedad).
4. Quien dijo NO: OPT_OUT, «NO CASINO», «Cliente no interesado», o un «no» en su último mensaje.
5. Quien tenga el chat en modo humano.

## Cuánto cuesta y cuánto puede vender (estimado)
| | Cálculo |
|---|---|
| Contactos en Lucid | ~48.000 |
| Menos los que ya compraron, los excluidos y los NO | quedan ~38.000-42.000 |
| Costo de Meta por mensaje de marketing en Colombia | ~$50-60 |
| **Costo total si se manda a todos** | **~$2,0-2,5 millones** |
| Compran (leads fríos: 0,3 %-0,8 %) | 120-320 pedidos |
| Ticket promedio BF (mezcla de 2 L y galón) | ~$200.000 |
| Facturado / entregado (80 %) | $24-64 M / **$19-51 M** |

Orden de envío para que rinda: primero los leads de los últimos 30 días (los más calientes), luego los de 31 a 90 días y al final los más viejos. El envío se hace en tandas y se mira la calidad del número; si baja a amarilla, se frena.

## Aclaración de Ronald (28-11, 3:30 p. m.): el masivo es para CLIENTES que compraron hace 20 días o más
Conteo real en el embudo 705299 de Lucid: **1.714 clientes** (ya sin los 1.020 que compraron en los últimos 20 días y sin 11 con garantía).
- 20-45 días: 194 · 46-90: 205 · 91-180: 198 · más de 180: 1.117
- Dropi tiene más compradores que Lucid (pedidos de Shopify, por ejemplo). Si se suman, pueden ser 3.000-4.000.
- Costo: 1.714 × ~$55 ≈ **$95.000** (con Dropi, ≈ $200.000).
- Estimado: los clientes responden mejor que los leads, entre 3 % y 6 % → **50-100 pedidos ≈ $13-26 M**.

Choca con la regla de CLAUDE.md («a clientes que ya compraron, precio normal»). Necesita que Ronald confirme por escrito que la cambia para este Black Friday. Si no la cambia, se usa la versión a precio normal.

### Versión para clientes con precio BF: `black_friday_clientes` (Marketing)
```
Hola {{1}} 🌱 Gracias por confiar en Toro Verde. Por ser cliente, le guardamos el precio BLACK FRIDAY Toro Verde hasta el domingo a las 8 p. m.:

✅ 2 litros a $149.900
✅ Galón a $239.900
✅ Poma de 20 litros a $899.900

Es buen momento para la segunda aplicación, antes de que la maleza vuelva a coger fuerza. Paga cuando lo recibe 📦

Recuerde: agite el envase y use mínimo 130 ml por bomba de 20 litros.

Si no quiere recibir mensajes, responda NO.
```
Botones: `Quiero el galón` · `Quiero 2 litros` · `Ahora no`

## Decisión de Ronald (28-11, ~3:45 p. m.)
- Sí al precio BF para estos clientes, como excepción solo para esta campaña. El cierre pasa a ser el **domingo 30-11 a las 8:00 p. m.**
- **Clientes aptos: 1.267.** Revisados uno por uno en Lucid: compraron hace 20 días o más, sin pedido en los últimos 20 días, sin garantía, sin NO/OPT_OUT/Novedad y sin chat en modo humano.
  - 20-45 días: 180 · 46-90: 186 · 91-180: 159 · más de 180: 742
  - Quedan por fuera 428 con el chat en modo humano y 19 que Lucid no dejó leer.
- Costo: 1.267 × ~$55 ≈ **$70.000**. Estimado: 40-75 pedidos ≈ $10-19 M.
- El bot (Lucid Sales) y el robot de despacho se configuran desde el chat LUCID BOT TORO VERDE: precio BF a quien tenga la etiqueta 575954, hasta el dom 8 p. m.

## Base revisada (28-11, 4:30 p. m.) — remarketing de WhatsApp
- **Clientes (20 días o más, sin pedido en camino, sin garantía, sin NO, sin chat humano): 1.267.** Este envío lo hago yo por la API con la plantilla `black_friday_clientes`.
- **Leads que nunca compraron, con su último mensaje el 5-11 o antes, encontrados por los 72 anuncios: 642.** Por mes: agosto 55, septiembre 185, octubre 365, 1-5 nov 37.
- La API de Lucid solo encuentra contactos por anuncio (2.201 en total). El resto de los ~48.000 solo se alcanza desde **Difusión en el panel de Lucid**.
- Para que la Difusión no le llegue a ningún comprador, creé la etiqueta **«NO ENVIAR BF LEADS» (743726)** y se la estoy poniendo a los 2.751 contactos con pedido en el embudo 705299.

### Cómo hace Ronald la Difusión de leads en Lucid
1. Difusión → nueva → plantilla `black_friday_toroverde`.
2. Filtro: **sin** etiqueta «NO ENVIAR BF LEADS», **sin** OPT_OUT, **sin** «NO CASINO», **sin** «Cliente no interesado», **sin** Novedad.
3. Si Lucid deja filtrar por fecha: última interacción hasta el 5-11-2026.
4. Mandar por tandas (por ejemplo 5.000 cada 2 horas), según el límite del número en Meta.

## Ecosistema armado (28-11, 4:50 p. m. — Ronald: «organiza el ecosistema y hagámoslo»)
| Pieza | Qué hace | Estado |
|---|---|---|
| Plantillas `black_friday_clientes` y `black_friday_toroverde` | Mensaje que se puede mandar fuera de las 24 h | ❌ Las crea Ronald en Lucid y me pasa el número de cada flujo |
| `bf_enviar.py` | Envía por grupos (clientes → leads A → B → C) en tandas de 300, de 7 a. m. a 8 p. m. Para el dom a las 6 p. m. | ✅ Listo (en prueba hasta que lleguen los flujos) |
| Filtro antes de cada envío | Salta a quien tenga garantía, palabras de reclamo en el chat («ladrones», «estafa», «robo», «no llegó», «no sirve»…), NO/OPT_OUT, novedad, pedido en camino, chat con asesora o que escribió hace menos de 6 h | ✅ Listo |
| `bf_etiquetar.py` + `bf_vigilar.sh` | Cada 15 min pone «OFERTA BLACK FRIDAY» (575954) a quien recibió el masivo y pidió | ✅ Corriendo hasta el lun 1-12 a las 12 m. |
| Bot Lucid Sales (regla 00C) | Precio BF hasta el dom a las 8 p. m. para quien recibió el mensaje o tiene la etiqueta | ✅ Listo (LUCID BOT TORO VERDE); se pidió ajuste: no confundirse con la promo y pasar a humano los reclamos |
| Robot de despacho | No frena el precio BF a quien tenga la etiqueta | ✅ Avisado |
| Etiqueta «NO ENVIAR BF LEADS» (743726) | Para filtrar la Difusión de la base grande en el panel | ⏳ Poniéndose a los 2.751 compradores |

Las listas con teléfonos (bf_grupos.json, bf_enviados.txt, registros) se quedan solo en la máquina, no se suben al repositorio.

## Decisión de Ronald (28-11, 5 p. m.): UNA SOLA PLANTILLA para clientes y leads
Reemplaza a las dos anteriores. Nombre: `black_friday_toroverde` · Marketing · Español (COL) · {{1}} = nombre.
```
Hola {{1}} 🔥 Llegó el BLACK FRIDAY Toro Verde y solo dura hasta el domingo a las 8 p. m.

✅ 2 litros a $149.900
✅ Galón a $239.900 (el que más rinde para la finca)
✅ Poma de 20 litros a $899.900

📦 Paga cuando lo recibe, en su casa o en la oficina de Interrapidísimo de su pueblo.
🌽 Semilla de maíz criollo de regalo.

Para que le funcione: agite el envase y use mínimo 130 ml por bomba de 20 litros.

¿Se lo apartamos hoy?

Si no quiere recibir promociones, responda NO.
```
Botones (respuesta rápida): `Quiero el galón` · `Quiero 2 litros` · `No, gracias`
Envío: `python3 -I bf_enviar.py --flujo N --grupos CLIENTES,A,B --max 300 --enviar`

## VERSIÓN FINAL de la plantilla (28-11, 5:30 p. m.) — reemplaza todas las anteriores
- Nombre: `black_friday_toroverde` · Categoría: Marketing · Idioma: Español (COL)
- Encabezado: IMAGEN → `recompra/black_friday_ultimas_horas.jpg` («Últimas horas», 3 envases, precios, maíz criollo de regalo)
- Variable {{1}}: nombre (si no hay: «amigo»)

```
{{1}}, se nos acaba el BLACK FRIDAY Toro Verde ⏰

Hasta este domingo a las 8 p. m. tiene precio especial:
🟢 2 litros: $149.900
🟢 Galón (4 litros): $239.900
🟢 Poma de 20 litros: $899.900

🌽 Con su pedido le regalamos semilla de maíz criollo.
📦 Paga cuando lo recibe, en su casa o en la oficina de Interrapidísimo.

Recuerde: agite el envase y use mínimo 130 ml por bomba de 20 litros.

Toque un botón y se lo apartamos ya 👇

Si no quiere recibir promociones, responda NO.
```
Botones (respuesta rápida): `Quiero el galón` · `Quiero 2 litros` · `No, gracias`

## VERSIÓN DEFINITIVA para campesinos (28-11, 5:45 p. m.) — reemplaza la anterior
Encabezado: IMAGEN CUADRADA → `recompra/black_friday_cuadrada.jpg` (WhatsApp la muestra completa sin recortar).
```
{{1}}, buenas. Le escribimos de Toro Verde 🌱

Son los últimos días del BLACK FRIDAY Toro Verde: precio especial solo hasta este domingo a las 8 de la noche.

✅ 2 litros: $149.900
✅ Galón de 4 litros: $239.900
✅ Poma de 20 litros: $899.900

🌽 Y con su pedido le regalamos semilla de maíz criollo.

No paga nada por adelantado: paga cuando le llegue a la casa o a la oficina de Interrapidísimo de su pueblo.

Para que le rinda en el lote: agite el envase y eche mínimo 130 ml por bomba de 20 litros.

¿Se lo apartamos? Toque uno de los botones 👇

Si no quiere más mensajes, responda NO.
```
Botones (respuesta rápida): `Quiero el galón` · `Quiero 2 litros` · `No, gracias`

## ✅ VERSIÓN FINAL APROBADA POR RONALD (28-11, 6 p. m.) — ESTA ES LA QUE SE CREA
Inspirada en el mensaje de Titanturk. Sin línea de dosis (es mensaje de venta, no de uso) y con 2 botones.
- Nombre: `black_friday_toroverde` · Marketing · Español (COL) · Encabezado: IMAGEN `recompra/black_friday_cuadrada.jpg` · {{1}} = nombre
```
{{1}}, buenas. Usted nos escribió por Toro Verde y este BLACK FRIDAY Toro Verde le tenemos precio especial:

✅ 2 litros: $149.900
✅ Galón de 4 litros: $239.900
✅ Poma de 20 litros: $899.900

🌽 Y le regalamos semilla de maíz criollo.

No paga nada antes: paga cuando el pedido ya esté en sus manos, en la casa o en la oficina de Interrapidísimo de su pueblo.

El último día es este domingo 30 de noviembre, hasta las 8 de la noche. Después vuelve al precio normal.

¿Le separamos su pedido?
```
- Pie: `No acumulable. Si no quiere más promociones, escriba NO`
- Botones (respuesta rápida): `Quiero mi oferta` · `Tengo una pregunta`
