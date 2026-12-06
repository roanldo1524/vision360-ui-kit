# Plan de entregas: devoluciones casi en cero

Ronald, 2-12-2026: «ajustar el sistema, orquestar el jefe de todas las operaciones de los bots, buscar estrategias para mejorar las tasas de entrega, que las devoluciones sean casi cero».

## Dónde estamos (datos del 2-12)

- Últimos 35 días: 236 devoluciones (auditar_devoluciones.py las compara con el chat).
- **40 % (95): pidió oficina y nunca la reclamó** (el paquete espera unos 10 días y se devuelve).
- 7 % fue error nuestro al confirmar (13 veredas pasadas a oficina sin que el cliente lo esperara, 2 direcciones genéricas, 1 mal copiada).
- 8 % no quiso recibir; 3 % dirección completa e igual al chat (cliente o transportadora).
- Hoy hay **225 paquetes en oficina** ($43,7 M); 115 con 3+ días y 54 con 6+ días.
- Entregado de lo resuelto: semanas 44-46 entre 88 y 89 %; semanas 47-48 suben a 96-97 % (todavía con muchos en camino).

## Quién hace qué (orquestación)

| Momento | Agente | Qué hace para que se entregue |
|---|---|---|
| Venta (chat) | Bot de Lucid | Dirección completa con calle, número y referencia. Oficina solo si es vereda o finca, o el cliente la pide. |
| Confirmación | Robot confirmador | Respeta la dirección completa del cliente. Vereda/finca → oficina con aviso. Dirección genérica → no confirma, pide la completa. Cliente que devuelve más del 50 % → abono. |
| Guía generada | Lucid (plantillas) | Avisa guía y fecha. |
| En oficina | rastreo.py | Insiste a los 2 y 4 días. Con chat cerrado necesita la plantilla «rastreo_oficina_guia» (pendiente de Ronald). |
| En oficina 6+ días | Karen | Llama con la lista diaria (paquetes_en_oficina). |
| Paquete quieto | Quejas CAS (5 a. m.) | Queja a la transportadora y seguimiento. |
| Novedad | Bot de Lucid | Solución con el cliente el mismo día. |
| Devolución | Auditoría + devoluciones injustificadas | De quién fue el error; reclamo del flete si aplica; la regla se corrige en el confirmador. |
| Noche | Reporte 9 p. m. | Ventas, confirmados, cancelados, novedades y paquetes en oficina sin reclamar. |

## Siguientes mejoras (por impacto)

1. Recordatorio de oficina para chats cerrados (plantilla de Ronald) → ataca el 40 %.
2. Bot de Lucid: en ciudad y pueblo, ofrecer primero entrega en casa; oficina solo para zona rural.
3. Medir cada semana entrega por transportadora, por casa vs. oficina y por quién confirmó, y mover la transportadora por municipio donde una devuelve más.
4. Lista diaria de llamadas para Karen con lo que lleva 6+ días en oficina.
