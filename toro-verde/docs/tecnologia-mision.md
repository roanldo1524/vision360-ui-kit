# Misión del área de Tecnología (Ronald, 28-11-2026)

> «Los de tecnología tienen que investigar y optimizar los procesos: que dentro de la oficina todo funcione a la perfección. El objetivo es crear un ecommerce que funcione en automático. No solo lo que yo pida: buscar soluciones e innovación para aumentar la conversión, siempre pensando en darle al equipo las herramientas para innovar.»

## El objetivo
**Un ecommerce que vende, confirma, despacha, cobra, rastrea, resuelve y vuelve a vender solo.** Una persona solo aprueba plata, guiones y lanzamientos (las dos aprobaciones humanas de la Máquina Creativa se mantienen).

## Cómo se mide (tablero semanal, cada domingo)
| Número | Hoy (28-11) | Meta |
|---|---|---|
| Pedidos confirmados por el robot sin persona | 80 % (76 de 94); 16-12, llegada de stock: más de 210 confirmados en el día, galones ya no se frenan por error | 95 % |
| Entrega de lo confirmado por el robot | 97 % (semana 48) | ≥ 95 % |
| Recompra a 45 días | 8,1 % | 15 % |
| Comprobantes procesados sin escribir el valor | lector nuevo (28-11) | 100 % |
| Pedidos de Lucid que no suben a Dropi | 29-11: 173 represados (sin stock); alarma activa desde hoy | 0 |
| Horas al día en que el sistema está apagado (servidor dormido) | se apaga cada hora y se revive | 0 |
| Conversión del chat (lead → pedido) | por medir | subir 20 % |

## Mapa: qué sigue necesitando una persona (de mayor a menor impacto)
1. **El servidor se duerme** y apaga robot, WhatsApp y reportes cada hora. Solución: servidor propio (VPS) siempre prendido. *Decisión y pago: Ronald.*
2. **Confirmación frenada por reglas de plata**: «recibe poco» (50 frenados, 30 aprobados por persona) y flete sobre el tope (30 frenados, 22 aprobados). Propuesta medida para que Ronald decida; no se aflojan solas.
3. **Conversión del chat de Lucid**: medir en qué mensaje se cae el cliente (pidió precio y no compró, pidió resumen y no aceptó) y qué respuesta lo recupera. Es lo que más ventas da.
4. **Recompra día 30/60/90**: recompra.py listo en prueba; falta el visto bueno de Ronald a RC S4 (sin descuento).
5. **Pedidos de Lucid que fallan al subir** (la alarma alarma_subida.py ya avisa si se frenan todos; falta el reintento solo) («Producto 2 no existe» por el obsequio): que el robot quite la línea del obsequio y reintente solo.
6. **Aviso de guía con modo de uso** («va en camino» + 130 ml + agite el envase): baja rechazos en puerta; falta plantilla aprobada.
7. **Garantías**: encuesta y evidencias ya automáticas; falta que el Excel se llene sin aprobaciones manuales.
8. **Pantallas (panel y sede)**: se generan solas; la publicación depende de una aprobación.

## Reglas del área
- Primero código, IA solo donde hace falta («muy poca IA»).
- Toda innovación: problema → causa de raíz → prueba con datos reales en modo prueba → se activa solo si no da falsos positivos → resultado medido en ventas, pedidos o minutos.
- Nunca aflojar plata ni fletes sin Ronald; nunca cancelar; reglas de marca siempre.
- Mínimo 3 innovaciones por semana; al menos 1 de ellas debe subir la **conversión** (más ventas), no solo ahorrar trabajo.
- Cada innovación deja una **herramienta para el equipo** (botón, pantalla, reporte o regla nueva) con su instrucción en español sencillo.
