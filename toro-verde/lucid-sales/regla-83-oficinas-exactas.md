# Regla 83 · Dirección EXACTA de la oficina de Interrapidísimo (para pegar en Lucid Bot)

**Por qué:** cuando el cliente pide oficina, el bot escribía «Sede de Interrapidísimo de Piendamó» u «Oficina
Interrapidísimo». Dropi necesita la dirección del punto. Con la lista de oficinas de Dropi el bot escribe
la dirección exacta desde el chat y el pedido sube sin errores.

**Paso 1 · Subir la lista al bot:** Lucid Bot → el agente de ventas → Conocimiento (Base de conocimiento /
Archivos) → subir el archivo `oficinas-interrapidisimo.txt` (1.334 oficinas, una por municipio, sacadas de Dropi el 5-12).

**Paso 2 · Pegar esta regla en Reglas (o Instrucciones), al final:**

> REGLA 83 · OFICINA EXACTA. Si el cliente pide recoger en oficina, o vive en vereda, finca o corregimiento,
> busca su municipio en el documento «Oficinas de Interrapidísimo» y escribe en «Dirección» EXACTAMENTE la
> dirección que dice ahí, que ya termina en «RECLAMA EN OFICINA INTERRAPIDÍSIMO». No la cambies ni la resumas.
> En «Barrio» escribe «No aplica». Dile al cliente la dirección de la oficina para que sepa dónde reclamar.
> Si el municipio NO está en la lista, dile que no hay oficina allí y pídele la dirección de su casa con calle y número.

**Mientras tanto:** el robot ya cambia sola cualquier dirección de oficina por la dirección exacta de Dropi antes de
confirmar, así que no se pierde ningún pedido. La regla hace que llegue bien desde el inicio.
