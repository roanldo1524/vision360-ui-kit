# Encargo para Claude en Chrome: dejar el bot de Lucid sin el litro

Copie y pegue todo este texto en Claude dentro de Chrome, con el panel de Lucid abierto (panel.lucidbot.co, cuenta de Toro Verde) y la sesión iniciada.

---

Hola Claude. Trabajas en el panel de Lucid Bot de Toro Verde (panel.lucidbot.co). Se agotó el herbicida de 1 litro. Ronald (23-12) pidió: «si escogen la oferta de 1 litro o 2 litros, decir que está agotado y agendarlos para enero, a partir del 10 de enero; registrar esos pedidos en un Excel; la idea es vender las pomas y los galones».

Antes de cambiar nada, muéstrame qué vas a cambiar y espera mi visto bueno. No borres flujos ni etiquetas: solo cambia el texto y los botones. No toques el galón ni la poma.

1. Busca el flujo de ventas que atiende los anuncios (el agente que ofrece 1 litro, 2 litros, galón y poma). Revisa también los flujos «Oferta Ultimas Unidades 2026» y «RC R - Oferta precio cliente».
2. Donde el cliente escoge 1 litro o 2 litros, cambia la respuesta por este mensaje:

   {nombre}, la presentación de litro se nos agotó por esta temporada 🙏. Lo que sí tenemos para enviarle ya mismo:
   🟢 GALÓN: $269.000. Rinde unas 29 bombas de 20 litros.
   🟢 POMA DE 20 LITROS: $995.000. Rinde más de 150 bombas, para toda la temporada.
   Si prefiere esperar el litro, le dejamos su pedido agendado y se lo enviamos a partir del 10 de enero.
   📏 Recuerde: agite el envase y aplique mínimo 130 ml por bomba de 20 litros.

   Botones: «Quiero el galón» (va al flujo del galón), «Quiero la poma» (va al flujo de la poma), «Agendar litro para enero».
3. En el botón «Agendar litro para enero»:
   - Mensaje: «¡Listo, {nombre}! ✅ Su pedido de litro queda agendado. Se lo enviamos a partir del 10 de enero, con pago al recibir. Antes de despacharlo le escribimos para confirmar sus datos.»
   - Agrega la etiqueta LITRO AGENDADO ENERO (créala si no existe).
   - Agrega una fila en la hoja de Google «Pedidos litro agendados enero 2027 - Toro Verde» con la acción de Google Sheets de Lucid (la misma que usa el flujo «Actualizar pedido Google Sheet»): fecha, nombre, apellido, teléfono, departamento, ciudad, dirección, presentación (1 o 2 litros), cantidad, valor, «10-ene», «AGENDADO».
   - Genera el pedido normal de LITRO con la nota «AGENDADO 10 ENERO». El robot lo deja sin envío y lo anota en la hoja; se envía desde el 10 de enero.
4. Quita la imagen del litro de los mensajes de oferta, y deja solo las imágenes de galón y poma.
5. En Lucid Sales, deja la opción LITRO activa (no la apagues), pero quita las ofertas de 1 y 2 litros. En Reglas adicionales pega al final la regla del archivo lucid-sales/PEGAR-litro-agotado.md.
6. Reglas de marca: nunca escribas «orgánico», «ecológico», «natural», «sin veneno» ni «no tóxico». No ofrezcas descuentos.
7. Al final, haz una prueba: escribe al bot desde un número de prueba, escoge 1 litro y confirma que responde el mensaje nuevo. Dime qué cambiaste en cada flujo.
