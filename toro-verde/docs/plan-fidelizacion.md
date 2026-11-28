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

## 7. Lo que necesito de Ronald
1. Crear en Lucid las plantillas A (`seguimiento_lote_toroverde`), B (`segunda_pasada_toroverde`), C (`segunda_aplicacion_toroverde`) y D (`rescate_lote_toroverde`), cada una con su flujo, y pasarme los números de flujo.
2. **No crear `casino_recompra`** (da descuento a clientes).
3. Confirmar la tabla de precios normales (1 L, 2 L, galón, poma). El «galón Cliente Toro $249.900» de octubre es un descuento a clientes: ¿se deja o se queda en precio normal? Recomiendo precio normal.
4. Confirmar que la semilla de maíz es el regalo para clientes y que ese lote está bien (hubo queja de gorgojos el 28-11).
5. Aprobar por escrito cada envío («dale a la segunda pasada», «dale al rescate»).
6. Dropi ya está conectado (lo usa el robot): no hace falta hacer nada.
