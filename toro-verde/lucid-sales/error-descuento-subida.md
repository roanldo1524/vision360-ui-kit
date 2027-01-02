# Error nuevo al subir pedidos de Lucid a Lucid Sales/Dropi (9-12)

**Qué pasa:** 6 pedidos de clientes que ya aceptaron quedan en «Error al subir» con este mensaje:
«discountPercent debe ser un número positivo» (valor enviado: `{{discount_percentage}}`).

**Por qué:** el paso del flujo que sube el pedido manda el campo de descuento con la variable `{{discount_percentage}}`, y a los clientes sin descuento les llega vacía. Lucid Sales no acepta un descuento vacío.

**Cómo arreglarlo en Lucid (Ronald, 2 minutos):**
1. Entra a Lucid Bot → Flujos → el flujo que sube el pedido (el que usa el robot es el 1773882547097, «Corregido – Por subir»).
2. Abre el paso «Subir a Lucid Sales» (acción de API/Integración).
3. En el campo «Porcentaje de descuento», cambia `{{discount_percentage}}` por `0`, o borra ese campo si no se usa.
4. Guarda y publica el flujo.
5. Avísale al robot: en la siguiente vuelta reintenta solo los 6 pedidos trabados (hasta 3 veces, sin duplicar).

Recuerda la regla: los descuentos son solo para personas que nunca han comprado; si se usa, que sea un número (ej. 10), nunca vacío.
