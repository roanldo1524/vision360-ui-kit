# Regla 82 · El regalo NO va dentro de «Productos» (para pegar en Lucid Bot)

**Por qué:** cuando el bot escribe el regalo como si fuera un producto, por ejemplo
«Productos: (1 x … GALON); (1 x Obsequio: Semilla de maíz criollo)», Lucid Sales cree que
hay un segundo producto y el pedido no sube a Dropi: sale «Producto 2: El producto no existe
o no pertenece a esta tienda». Lo mismo pasa si queda un emoji suelto después del producto
(« … LITRO) 🌽)»).

**Dónde pegarla:** Lucid Bot → el agente de ventas → Reglas (o Instrucciones) → agregar al final.

**Texto exacto para pegar:**

> REGLA 82 · REGALO FUERA DE PRODUCTOS. En el campo «Productos» del pedido escribe SOLO el herbicida,
> con su cantidad y presentación, por ejemplo «(1 x Herbicida Regenerativo Toro Verde - Presentación: GALON)».
> NUNCA pongas la semilla de maíz, el obsequio ni ningún emoji dentro de «Productos».
> El regalo solo se menciona en el resumen que lee el cliente, en la línea «🎁 Obsequio».

**Mientras tanto:** el robot ya arregla solo estos pedidos cada hora (quita el regalo y lo vuelve a
subir, hasta 3 intentos sin duplicar).
