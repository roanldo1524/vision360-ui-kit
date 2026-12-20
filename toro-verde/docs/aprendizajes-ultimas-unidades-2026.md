# Aprendizajes — campaña «Últimas unidades 2026» (domingo 20-12-2026)

## Resultado final (corte 6:00 p. m.)
- Enviado: 2.917 personas por API, una por una (1.090 leads que nunca compraron + 1.827 clientes con entrega hace 30 días o más). 3.030 mensajes contando 113 duplicados.
- Ventas del remarketing: 6 clientes = 2 pedidos de 2 L + 1 litro suelto + 3 galones. Valor a precio de campaña ≈ $1.118.500 (el sistema muestra $1.244.000 porque 5 pedidos quedaron con precio de catálogo).
- Conversión: 0,21 % (Black Friday: 0,45 %). Costo de mensajes ≈ $167.000; costo por venta ≈ $27.800.
- Stock: de 179 L / 90 galones / 25 pomas pasó a 145 L / 80 galones / 23 pomas (contando también las ventas de pauta). No se agotó nada; nadie quedó para enero.
- Pedidos confirmados en total desde las 8:50 a. m.: 37.

## Qué falló
1. La difusión grande del panel (más de 10.000 contactos) nunca salió. Solo salió lo que se podía enviar por API (30–60 mensajes por minuto, con revisión contacto por contacto).
2. La plantilla se subió el mismo día; la aprobación de Meta y el montaje del flujo se comieron la mañana.
3. 113 leads recibieron el mensaje dos veces: se corrieron procesos en paralelo sobre el mismo grupo. Regla: siempre repartir con `--parte i/n` en todos los procesos.
4. La regla 00I del bot daba precio de campaña solo a quien nunca había comprado; a los clientes les cobró catálogo. Hubo que corregir 5 pedidos por chat y falta corregirlos en Dropi.
5. El cruce con Dropi solo cubrió 5 días (el listado completo es demasiado pesado). Se compensó con etiquetas y señales de Lucid.
6. La oferta era la misma de Black Friday tres semanas después y a una base ya trabajada: poca novedad.
7. La meta de «300 ventas en una hora» no era alcanzable: el stock daba para unos 205 pedidos y el canal no entrega ese volumen.

## Para la próxima
- Plantilla aprobada e imagen listas mínimo 2 días antes.
- La difusión del panel montada y probada el día anterior; sin ella no hay volumen.
- Regla del bot con el precio de campaña para todo el que recibió la oferta (por etiqueta), no por historial de compra.
- Pedir al robot de despacho la lista de teléfonos con pedido en curso el día anterior.
- Enviar entre 8 y 11 a. m.; nunca después de las 6 p. m.
- Esperar entre 0,2 % y 0,5 % de conversión: para 100 ventas hacen falta 20.000–50.000 mensajes bien filtrados.
