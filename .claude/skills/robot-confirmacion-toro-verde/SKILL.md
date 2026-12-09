---
name: robot-confirmacion-toro-verde
description: Robot de confirmación de pedidos de Toro Verde (Dropi + Lucid Bot + WhatsApp del equipo). Úsala para volver a montar el robot desde cero si el sistema se daña, para correr sus vueltas, o para saber dónde está cada pieza, cada regla de Ronald y cada rutina programada.
---

# Robot de confirmación de Toro Verde — copia de seguridad y guía para volver a montarlo

Ronald (8-12-2026): «haz una copia en alguna skill en línea, que no se pierda si se me daña el sistema».
Esta skill vive en el repositorio de GitHub `roanldo1524/vision360-ui-kit` (rama `claude/elegant-volta-3mvkiw`)
y hay una copia en Google Drive (carpeta «Respaldo robot Toro Verde»). Todo el código está en `toro-verde/robot-despacho/`.

## Qué hace
1. Lee los pedidos «PENDIENTE CONFIRMACION» de Dropi y el chat de cada cliente en Lucid Bot.
2. Con reglas (sin IA) confirma lo seguro: etiqueta CONFIRMADO AGENTE (93483) y estado PENDIENTE.
3. Lo dudoso lo deja en `/tmp/dropi/fichas.md`; Claude lo lee como Karen y lo aprueba o lo veta.
4. Lo que no puede resolver va a REVISAR HUMANO (93484) con el motivo.
5. Comprobantes: los publica en el grupo «Comprobantes de Pago CDR»; cuando Ronald o Leidy dicen «sí», `abonos.py`
   descuenta el abono (etiqueta ABONO DE DINERO 44420), o pago completo → SIN RECAUDO (44471), o pedido cancelado →
   lo vuelve a subir en Dropi con `resubir.js`, y manda pantallazo (`pantallazo_abono.js`).
6. Posventa: CAS/quejas a transportadoras, devoluciones injustificadas, garantías (etiqueta GARANTIA 593907 en Lucid),
   reporte de cierre por WhatsApp a las 9 p. m.

## Volver a montarlo desde cero (servidor nuevo)
```bash
git clone https://github.com/roanldo1524/vision360-ui-kit && cd vision360-ui-kit && git checkout claude/elegant-volta-3mvkiw
R=$PWD; RD=$R/toro-verde/robot-despacho; S=/tmp/robot
mkdir -p $S/robot /tmp/dropi /tmp/wa
cp $RD/*.js $RD/dropi/*.js $RD/transportadoras.json $RD/oficinas_inter.json $RD/panel/hoy.js $RD/panel/css.txt /tmp/dropi/
cp $RD/*.py $RD/*.sh $RD/oficinas_inter.json $S/robot/
cp $RD/abonos.py $RD/whatsapp/{wa_grupo.js,wa_vigilante.sh,responder.py} /tmp/wa/
cp $RD/lucid/revisar.sh $RD/lucid/promo_tag*.sh $RD/lucid/no_subir.txt $RD/lucid/ya_subidos.txt $S/
cp $R/toro-verde/scripts/cancela.py $S/
cp $RD/datos/{vetos,aclaraciones,anticipos,garantias_estado}.json /tmp/dropi/ 2>/dev/null
echo x > /tmp/robot/lucidbot.key            # el proxy pone la clave real de Lucid
(cd /tmp/wa && npm i @whiskeysockets/baileys@6.7.24 qrcode-terminal pino)   # WhatsApp del equipo
cd /tmp/dropi && node entrar.js              # sesión de Dropi (pide credenciales la primera vez)
setsid nohup bash /tmp/robot/robot/bucle.sh >/dev/null 2>&1 < /dev/null &   # vueltas sin IA
setsid nohup bash /tmp/wa/wa_vigilante.sh  >/dev/null 2>&1 < /dev/null &    # WhatsApp (pide vincular con código)
```
Claves: nunca en el repositorio. Dropi y WhatsApp guardan su sesión en `/tmp/dropi/estado.json` y `/tmp/wa/auth/`
(si se pierden, se vuelve a entrar con `entrar.js` y se vincula WhatsApp otra vez con el número 573108467560).
Lucid y OpenAI: la clave la pone el proxy del entorno (hosts panel.lucidbot.co y api.openai.com).

## Rutinas programadas (claude.ai, zona America/Bogota)
| Rutina | Cuándo | Qué hace |
|---|---|---|
| Robot despierto | cada hora :49 | enciende bucle.sh y WhatsApp; lee fichas.md y confirma/veta |
| Vuelta completa | :19 cada 2 h | revisar.sh, robot.sh, dudas, abonos a Drive/hoja, tareas de la reunión; 8 p. m.: medir.py |
| WhatsApp del equipo | :50 | responde a Ronald; sus órdenes se cumplen (`/tmp/wa/ordenes_pend.json`) |
| Quejas CAS | mañana | quejas_vuelta.sh |
| CAS (Camilo) | tarde | cas_auto.py |
| Garantías (Sofía) | 8:41 a. m. y tarde | garantias.py, Excel 18KcF1y96d9z01lYYsNZTP-00qi3ps4c0BXg4nS0k2lA |
| Devoluciones | 9:43 p. m. | devol_vuelta.sh |
| Cierre | 9 p. m. | reporte.py noche --enviar |
Si se borran, se recrean con el texto de cada una que está en `toro-verde/ESTADO.md` y en este archivo.

## Reglas de Ronald (no se rompen)
- Nunca cancelar pedidos (solo duplicados). Mensajes a clientes solo 5 a. m.–8 p. m.
- Anticipo si el cliente devuelve MÁS del 50 %. Hasta 50 % se confirma (8-12). «Riesgosa» de Dropi sola no frena (8-12).
- Flete: tope +15 %; por encima, se confirma si el cliente ya recibió (1+ entregas, 0 devoluciones); si no, abono (8-12).
- Abono de flete de $10.000 es ADICIONAL (no se descuenta del total).
- Desde el 20-12 el modo humano de Lucid ya no frena la confirmación (Ronald se va; solo aprueba pagos).
- Aprueban pagos: Ronald (3218940042 / LID 94502349988013) y Leidy Solarte; Karen también.
- Lo que Ronald pide por WhatsApp es una ORDEN: se cumple y se le responde con el resultado.
- Marca: nunca «orgánico», «ecológico», «natural», «sin veneno», «no tóxico»; uso: «mínimo 130 ml por bomba de 20 litros» y «agite el envase».
- Descuentos solo a quien nunca compró. Medición: % del robot sobre TODO lo que entró ese día.

## Datos clave
- Etiquetas Dropi: CONFIRMADO AGENTE 93483 · REVISAR HUMANO 93484 · ABONO DE DINERO 44420 · PEDIDO SIN RECAUDO 44471 · CAN/NO ABONARON 44415.
- Lucid: embudo ventas 705299, garantías 419593; campo resumen 880500; etiqueta GARANTIA 593907.
- Hoja de abonos: 1x6NZPyGNOLagEd1qWDuV_IiK7T_uF0T4Ixb34ySf3nA · Drive diciembre: 1NFTU8w7n7yTksxjBVSge3K06xcPVZcK0.
- Bitácora de todo lo hecho: `toro-verde/ESTADO.md`. Reglas de confirmación: `razonar.py`, `decidir.py`, `revision_auto.py`, `confirmar.js`.

## Pendiente (8-12)
- Servidor propio (VPS) para que no se reinicie: las vueltas se cortan cada ~1 h.
- Cambio a SIN RECAUDO en pedido ya confirmado: Dropi no lo deja por API; hacerlo por pantalla.
- Modo humano para garantías: automatización en Lucid «etiqueta GARANTIA → pasar a humano» (la API no lo permite).
- Frenos que aún piden persona: dirección incompleta, «reclamar» con dirección de casa, pedidos repetidos.
