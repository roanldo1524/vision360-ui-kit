# Instrucción para Claude en Chrome · Plantilla «OFERTA DE FIN DE AÑO» (31-12-2026)

Trabaja en el panel de Lucid Bot (https://panel.lucidbot.co), cuenta de Toro Verde. Sigue los pasos en orden. No envíes ninguna difusión: solo crea la plantilla y el flujo.

## PASO 1 — Crear la plantilla de WhatsApp
Ve a Plantillas de WhatsApp → Crear plantilla.
- **Nombre:** `oferta_fin_de_ano`
- **Categoría:** Marketing
- **Idioma:** Español
- **Encabezado:** Imagen. Sube el archivo `oferta_fin_de_ano_2026.png` (Ronald lo tiene descargado; es la imagen negra y verde que dice «OFERTA DE FIN DE AÑO»).
- **Cuerpo** (copiar tal cual; la variable {{1}} es el nombre, ejemplo: `Carlos`):

```
Hola {{1}}, buenas. Le escribe Toro Verde con la OFERTA DE FIN DE AÑO: son las últimas unidades que nos quedan.

Por eso le dejamos precio especial:
✅ 2 litros: $149.900
✅ Galón de 4 litros: $239.900
✅ Poma de 20 litros: $899.900

🌽 Lleva la semilla de maíz criollo de regalo. No paga nada antes: paga cuando el pedido esté en sus manos.

Vale solo hasta agotar existencias. ¿Le separamos el suyo?
```

- **Pie de página:** `Responda NO si no desea más mensajes.`
- **Botones** (respuesta rápida): `Quiero mi oferta` y `Tengo una pregunta`
- Envía la plantilla a revisión de Meta.
- Si Meta la rechaza, detente y dile a Ronald el motivo exacto.

## PASO 2 — Crear el flujo (se puede hacer mientras Meta aprueba)
- Duplica el flujo **«Oferta Ultimas Unidades 2026»** y nómbralo exactamente **«Oferta Fin de Año»**.
- Cambia la plantilla por `oferta_fin_de_ano` (si aún está pendiente y no deja escogerla, vuelve a este punto cuando esté aprobada).
- En los dos botones: quita la etiqueta «OFERTA ULTIMAS UNIDADES 2026» y pon **«OFERTA FIN DE AÑO»** (ya existe).
- Respuesta del botón «Quiero mi oferta» (texto fijo, NO dejarlo en manos del bot):
  `¡Listo! 🙌 Su oferta de fin de año: 2 litros $149.900 · galón de 4 litros $239.900 · poma de 20 litros $899.900, con semilla de maíz criollo de regalo. Paga al recibir. ¿Cuál le separo y para qué municipio?`
- Respuesta del botón «Tengo una pregunta»: `Claro que sí, cuénteme su pregunta y se la resuelvo de una vez 🌱`
- Revisa que al tocar los botones NO se dispare el flujo de bienvenida de los anuncios (el que empieza «😱 Espera... ¿Cuánto tiempo llevas peleando con la maleza…»). Si está conectado, quítalo.
- Publica el flujo.

## PASO 3 — Avisar
Dile a Ronald: nombre de la plantilla, estado en Meta (pendiente, aprobada o rechazada) y el número (id) del flujo «Oferta Fin de Año», que aparece en la dirección de la página al abrirlo.

No crees ni envíes difusiones. El envío lo hace el agente de recompra cuando Ronald lo ordene.
