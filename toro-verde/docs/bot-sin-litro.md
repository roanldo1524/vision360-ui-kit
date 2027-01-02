# Texto del bot de WhatsApp sin el litro (23-12-2026)

Se agotó el herbicida de 1 litro. El bot ya no ofrece «1 unidad» ni «2 unidades». Solo ofrece **galón** y **poma**.

Dónde se pega: en el panel de Lucid, dentro del flujo de ventas / agente que atiende los anuncios. Hay que reemplazar el mensaje de precios y los botones. También hay que revisar los flujos «Oferta Ultimas Unidades 2026» y «RC R - Oferta precio cliente».

> Antes de pegarlo: confirmar cuántos litros trae el galón. Este texto asume un galón de unos 3,8 litros, que rinde unas 29 bombas de 20 litros.

---

## 1. Mensaje de precios (reemplaza el de 1 y 2 unidades)

¡Hola, {nombre}! 🌱 Estas son las presentaciones del Herbicida Regenerativo Toro Verde que tenemos disponibles:

🟢 **GALÓN: $269.000**
Rinde unas 29 bombas de 20 litros. Es ideal para lotes, potreros y linderos.

🟢 **POMA DE 20 LITROS: $995.000**
Rinde más de 150 bombas de 20 litros. Es la opción para toda la temporada y la que sale más barata por bomba.

🚚 El envío es gratis y paga al recibir, en efectivo, a la transportadora.

📏 **Modo de uso:** agite el envase y aplique mínimo 130 ml por bomba de 20 litros.

¿Cuál le enviamos? 👇

**Botones:** `Galón` · `Poma 20 L` · `Tengo una pregunta`

---

## 2. Respuesta si el cliente escoge la oferta de 1 litro o 2 litros

Idea de Ronald (23-12): decir que está agotado, ofrecer primero galón y poma, y si el cliente quiere esperar, dejarle el pedido agendado para enviarlo **a partir del 10 de enero**. Esos pedidos se anotan en la hoja «Pedidos litro agendados enero 2027 - Toro Verde» (Google Sheets).

**2a. Mensaje cuando escoge 1 o 2 litros:**

{nombre}, la presentación de litro se nos agotó por esta temporada 🙏. Lo que sí tenemos para enviarle ya mismo:

🟢 **GALÓN: $269.000.** Rinde unas 29 bombas de 20 litros.
🟢 **POMA DE 20 LITROS: $995.000.** Rinde más de 150 bombas, para toda la temporada.

Si prefiere esperar el litro, le dejamos su pedido agendado y se lo enviamos a partir del 10 de enero.

📏 Recuerde: agite el envase y aplique mínimo 130 ml por bomba de 20 litros.

**Botones:** `Quiero el galón` · `Quiero la poma` · `Agendar litro para enero`

**2b. Si toca «Agendar litro para enero»:**

¡Listo, {nombre}! ✅ Su pedido de litro queda agendado. Se lo enviamos a partir del 10 de enero, con pago al recibir. Antes de despacharlo le escribimos para confirmar sus datos.

**Acciones del flujo en ese botón (en Lucid):**
1. Poner la etiqueta **LITRO AGENDADO ENERO**.
2. Agregar una fila en la hoja «Pedidos litro agendados enero 2027 - Toro Verde» con la acción de Google Sheets de Lucid, la misma que usa el flujo «Actualizar pedido Google Sheet». Columnas: fecha, nombre, apellido, teléfono, departamento, ciudad, dirección, presentación (1 o 2 litros), cantidad, valor, «10-ene», estado «AGENDADO».
3. Generar el pedido normal de LITRO con la nota «AGENDADO 10 ENERO». El robot lo deja sin envío (no lo confirma ni lo cancela) y lo anota en la hoja.

---

## 3. Respuesta a «¿cuánto me rinde?»

Con la dosis mínima de 130 ml por bomba de 20 litros (agite el envase antes de usar):
- **Galón:** unas 29 bombas.
- **Poma de 20 L:** más de 150 bombas.

---

## Qué NO debe decir el bot
- No ofrecer «1 unidad», «2 unidades», «1 litro» ni «2 litros» hasta que vuelva el stock.
- No ofrecer descuentos por iniciativa propia. Los descuentos son solo para quien nunca ha comprado, y los manda el equipo.
- No usar «orgánico», «ecológico», «natural», «sin veneno» ni «no tóxico».

## En Lucid Sales
Apagar o quitar el producto o la variante de 1 litro, para que no se creen pedidos del litro desde el chat.
