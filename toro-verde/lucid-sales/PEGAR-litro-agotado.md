# Lucid Sales: litro agotado (Ronald 23-12-2026)

Se agotó el herbicida de 1 litro. Si el cliente escoge 1 o 2 litros, el bot dice que está agotado y ofrece galón o poma. Si el cliente prefiere esperar, el pedido se agenda para enviarlo desde el 10 de enero. La meta es vender galón y poma.

## Paso 1. Toro Verde → Productos

En el producto del herbicida:
- Opción **LITRO**: **dejarla activa** (no borrarla). Así el bot puede tomar el pedido del cliente que quiere esperar; el sistema lo deja sin envío (ver abajo).
- Ofertas de **1 litro** y **2 litros** en los mensajes de venta: quitarlas para que el bot no las ofrezca.
- **GALÓN** ($269.000) y **POMA** ($995.000): dejarlos como están, activos.
- Si hay una imagen del litro en las fotos de la oferta, quitarla y dejar solo las de galón y poma.

## Paso 2. Toro Verde → Reglas adicionales: regla nueva al final

Pegarla tal cual, sin el número si Lucid Sales numera solo:

```
🚫 LITRO AGOTADO (prevalece sobre cualquier regla de ofertas o precios)
1. La presentación de 1 litro está AGOTADA. No ofrezcas 1 litro, 2 litros, «1 unidad» ni «2 unidades» del litro, ni las muestres en el resumen.
2. Las presentaciones disponibles son: GALÓN $269.000 (rinde unas 29 bombas de 20 litros) y POMA DE 20 LITROS $995.000 (rinde más de 150 bombas, para toda la temporada). Envío gratis, pago al recibir.
3. Si el cliente pide o escoge 1 litro o 2 litros, respóndele: "La presentación de litro se nos agotó por esta temporada 🙏. Lo que sí tenemos para enviarle ya mismo es el GALÓN ($269.000, rinde unas 29 bombas de 20 litros) o la POMA de 20 litros ($995.000, rinde más de 150 bombas). Si prefiere esperar el litro, le dejamos su pedido agendado y se lo enviamos a partir del 10 de enero. ¿Cuál prefiere?"
4. Recomienda primero el GALÓN. Si el cliente duda por el precio, explícale el rendimiento por bomba. Nunca ofrezcas descuentos por tu cuenta.
5. Si el cliente prefiere esperar el litro: toma sus datos completos (nombre, apellido, teléfono, departamento, ciudad, dirección, cantidad de litros), genera el pedido normal de LITRO con la nota "LITRO AGENDADO 10 ENERO" (el sistema le pone además la etiqueta LITRO AGENDADO 10 ENERO al contacto) y dile que queda AGENDADO para enviar a partir del 10 de enero con pago al recibir. No le digas que sale hoy.
6. Todo modo de uso dice: "agite el envase y aplique mínimo 130 ml por bomba de 20 litros".
7. Nunca digas "orgánico", "ecológico", "natural", "sin veneno" ni "no tóxico".
```

## Qué hace el sistema con esos pedidos (ya está programado)
- Si el pedido de litro **se queda en Lucid Sales** (error al subir): el robot **no lo sube a Dropi**, lo deja ahí sin envío y lo anota en la hoja «Pedidos litro agendados enero 2027».
- Si el pedido de litro **llega a Dropi**: el robot **no lo confirma ni lo cancela**. Lo deja en REVISAR HUMANO con el aviso «LITRO AGOTADO: agendar desde el 10 de enero» y lo anota en la misma hoja.
- Galón y poma siguen normal.

## Paso 3. Probar

Escríbale al bot desde un número de prueba:
- Pida «1 litro»: debe decir que está agotado y ofrecer galón, poma o agendar para enero.
- Pida «2 litros»: igual.
- Pida «galón»: debe venderlo normal.

## Paso 4. Cuando vuelva el litro

Borrar esta regla, reactivar la opción LITRO y avisarle a Claude, que apaga la espera del robot.
