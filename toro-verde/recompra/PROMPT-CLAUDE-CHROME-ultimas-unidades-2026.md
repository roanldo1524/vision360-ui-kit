# Instrucción para Claude en Chrome · Campaña «ÚLTIMAS UNIDADES 2026» (20-12-2026)

Trabaja en el panel de Lucid Bot (https://panel.lucidbot.co), cuenta de Toro Verde. Haz los pasos en orden.
**No envíes ni programes la difusión sin que Ronald diga «enviar»**: deja todo listo y muéstrale el número de receptores.

## 1. Plantilla de WhatsApp (para aprobación de Meta)
- Nombre: `ultimas_unidades_2026` · Categoría: **Marketing** · Idioma: **Español**
- Encabezado: **Imagen** → `ultimas_unidades_2026.jpg` (cuadrada).
- Cuerpo (copiar tal cual; `{{1}}` = nombre del contacto, ejemplo «Carlos»):

```
Hola {{1}}, buenas. Le escribe Toro Verde. Son las ÚLTIMAS UNIDADES 2026: ya salió el último lote del año y quedan pocas.

Por eso hoy le dejamos precio especial:
✅ 2 litros: $149.900
✅ Galón de 4 litros: $239.900
✅ Poma de 20 litros: $899.900

🌽 Lleva la semilla de maíz criollo de regalo.
No paga nada antes: paga cuando el pedido esté en sus manos.

Vale solo hasta agotar existencias. ¿Le separamos el suyo?
Responda NO si no desea más mensajes.
```

- Botones de respuesta rápida: **Quiero el mío** y **Tengo una pregunta**.
- Enviar a aprobación.

## 2. Flujo
- Duplicar el flujo **«Oferta Black Friday»** y llamarlo **«Oferta Ultimas Unidades 2026»**.
- Cambiar la plantilla por `ultimas_unidades_2026`.
- En los dos botones: quitar la etiqueta «OFERTA BLACK FRIDAY» y poner **«OFERTA ULTIMAS UNIDADES 2026»**.
- Respuesta del botón «Quiero el mío»: 
  `¡Listo! 🙌 Últimas unidades 2026: 2 litros $149.900 · galón de 4 litros $239.900 · poma de 20 litros $899.900, con semilla de maíz criollo de regalo. Paga al recibir. ¿Cuál le separo y para qué municipio?`
- Respuesta del botón «Tengo una pregunta»: `Claro que sí, cuénteme su pregunta y se la resuelvo de una vez 🌱`

## 3. Difusión (solo leads calificados que NUNCA han comprado)
Crear difusión con el flujo «Oferta Ultimas Unidades 2026» y estos filtros (cada etiqueta en su propia fila, todas con «No es»):
- Campo **Calificacion_LucidSales**: Es `Caliente` **o** Es `Tibio` (si el panel no deja «o», hacer dos difusiones iguales, una por valor).
- **Última interacción**: Mayor que `2026-10-20 00:00` y Menor que `2026-12-18 00:00`.
- Etiquetas **No es** (compradores): `Entrega realizada`, `Compra Realizada Lucid Sales`, `Pedido subido LucidSales`, `CLIENTE_TORO`, `Shopify`, `VENTA BLACK FRIDAY`.
- Etiquetas **No es** (pedido en curso): `PEDIDO_EN_CURSO`, `Guia generada`, `Reparto`, `Oficina`, `Novedad`, `Devolucion realizada`.
- Etiquetas **No es** (no molestar): `OPT_OUT`, `Cliente no interesado`, `NO CASINO`, `NO ENVIAR BF LEADS`, `EVENTO_ADVERSO`, `RESCATE`, `ALTO_RIESGO_DEVOLUCION`, `SUBDOSIS`.
- Etiqueta **No es** (para no cruzar con la ruleta): `CASINO ENVIADO`.
- Etiqueta **No es**: `OFERTA ULTIMAS UNIDADES 2026` (para no repetir).

Anota el **número de receptores** y muéstraselo a Ronald. Si da menos de 2.000, avísale: se puede ampliar quitando el filtro de calificación o corriendo la fecha a `2026-09-01`.

## 4. Reglas
- Enviar solo entre 7:00 a. m. y 6:00 p. m.
- No enviar a nadie que ya compró ni a quien tenga garantía o reclamo.
- Stock estimado: 180 litros, 96 galones, 25 pomas. Si se agota una presentación, los pedidos nuevos quedan con la etiqueta `PENDIENTE STOCK 2026`.
