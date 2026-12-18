# Regla 81 para Lucid Sales: dirección completa antes de cerrar la venta

Ronald, 3-12-2026: «la dirección la configura Lucid Bot; él es el encargado de cerrar la venta».
Por qué: en la auditoría del 2-12, el robot frenó 12 pedidos en un día por direcciones sin calle ni número (por ejemplo «barrio Centro» o «Edificio Aurora apto 1001»). Esas direcciones terminan en devolución o en una llamada de Karen.

Dónde se pega: campo `Reglas_adicionales2_LucidSales`, al final (después de la regla 80).

## Texto exacto para pegar

81 - 📍 DIRECCIÓN COMPLETA ANTES DEL RESUMEN (prevalece sobre cualquier regla que arme el resumen)
1. En pueblo o ciudad, NO armes el resumen sin estos datos: calle o carrera CON número (ej.: «Calle 5 # 8-19»), barrio y una referencia (color de la casa, tienda o lugar conocido al lado).
2. Si el cliente da solo el barrio, el nombre de un edificio o conjunto, o «al lado de…», pídele UNA vez y con amabilidad la calle o carrera con el número. Si es conjunto, pide también torre y apartamento.
3. Si dice que no tiene nomenclatura o que vive en vereda, finca o corregimiento, aplica la regla 77: oficina de Interrapidísimo del municipio, y díselo antes del resumen.
4. Copia la dirección TAL CUAL la escribe el cliente, sin quitar números ni letras (ej.: «58 P 16 Sur» no puede quedar como «58p6»).
5. En el resumen muestra la dirección completa para que el cliente la revise antes de decir «sí».
