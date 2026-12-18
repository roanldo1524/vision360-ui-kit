#!/bin/bash
# Ronald 25-11: el robot sigue trabajando aunque se acabe el cupo de IA. Corre la vuelta cada 15 min de 5 a 9 a. m. y cada hora hasta las 9 p. m. SIN Claude:
# las reglas confirman lo seguro y lo dudoso pasa a Karen a las 2 h si la IA no lo revisa. Uso: setsid nohup bash robot/bucle.sh &
S="$(cd "$(dirname "$0")/.." && pwd)"; echo $$ > /tmp/robot/bucle.pid
while true; do
  # 16-12: vigilante de «Error al subir» cada 10 min (vigia_error.sh)
  pgrep -f vigia_error.sh >/dev/null || (setsid nohup bash "$S/robot/vigia_error.sh" >/dev/null 2>&1 < /dev/null &)
  bash "$S/robot/vuelta_liviana.sh" >> /tmp/robot/bucle.log 2>&1
  # Equipo de tecnología: salud del sistema y pantallas al día en cada vuelta (las páginas se publican en la vuelta de los :19)
  R=/home/user/vision360-ui-kit/toro-verde/robot-despacho; V=/tmp/claude-0/-home-user-vision360-ui-kit/e5356e22-aa29-59c6-b4c4-4ff8cf2bcd7f/scratchpad/visual
  H=$(TZ=America/Bogota date +%H)
  if [ "$H" -ge 5 ] && [ "$H" -lt 21 ]; then (cd /tmp/dropi && timeout 400 node hoy.js >/dev/null 2>&1); fi
  # Innovación 7 (29-11): alarma si los pedidos de Lucid dejan de llegar a Dropi (stock agotado o integración caída)
  if [ "$H" -ge 6 ] && [ "$H" -lt 21 ]; then timeout 120 python3 -I $R/alarma_subida.py >> /tmp/robot/alarma_subida.log 2>&1; fi
  # Ronald 30-11 (aprendizaje): 50 pedidos se quedaron 7 h en Lucid por «Producto 2 no existe» y nadie corrió el revisor. Ahora, si la alarma
  # suena (4-12: ahora SIEMPRE, cada hora de 6 a. m. a 9 p. m., para que ningún pedido quede trabado por el regalo), el bucle corre revisar.sh solo (arregla y reenvía; los errores de STOCK NO los toca: esos los sube Ronald a mano). Máx. 1 vez por hora.
  if [ "$H" -ge 6 ] && [ "$H" -lt 21 ] && [ "$(cat /tmp/dropi/revisar.hora 2>/dev/null)" != "$(date +%F)-$H" ]; then
    echo "$(date +%F)-$H" > /tmp/dropi/revisar.hora; flock -n /tmp/dropi/revisar.lock timeout 1500 bash "$S/revisar.sh" >> /tmp/robot/revisar_auto.log 2>&1
  fi
  # Ronald 26-11: «el CAS es prioridad, automático, sin consumo agresivo de tokens»: agente del CAS en código cada 2 h de 8 a. m. a 6 p. m.
  # Ronald 30-11: «CAS conversar con transportadoras debe ser constante para responderles», pero sin frenar al confirmador:
  # Ronald 30-11: «unas veces al día y que no tarde tanto»: 9 a. m., 1 p. m. y 5 p. m., máx. 15 casos y 15 min, EN SEGUNDO PLANO (el bucle sigue confirmando) y nunca dos a la vez (flock).
  if [ "$(TZ=America/Bogota date +%u)" != 7 ] && { [ "$H" -eq 9 ] || [ "$H" -eq 13 ] || [ "$H" -eq 17 ]; } && [ "$(cat /tmp/dropi/cas_auto.hora 2>/dev/null)" != "$(date +%F)-$H" ]; then
    echo "$(date +%F)-$H" > /tmp/dropi/cas_auto.hora
    (setsid flock -n /tmp/dropi/cas.lock bash -c "cd /tmp/dropi && cp $R/cas_auto.py $R/cas_hilos.js . && timeout 600 node cas_bandeja.js >/dev/null 2>&1 && python3 -I $R/cas_conversar.py >/dev/null 2>&1 && timeout 900 python3 -I cas_auto.py --enviar --max 15 >> /tmp/robot/cas_auto.log 2>&1" </dev/null >/dev/null 2>&1 &)
  fi
  # Rastreo humanizado al cliente (sin IA)
  # Ronald 26-11: Lucid ya avisa por estado; rastreo.py solo INSISTE (2 y 4 días en oficina sin que el cliente responda).
  if [ "$(TZ=America/Bogota date +%u)" != 7 ] && [ "$H" -ge 7 ] && [ "$H" -lt 20 ]; then (cd /tmp/dropi && cp $R/dropi/oficina_desde.js . && timeout 1500 python3 -I $R/rastreo.py --enviar >> /tmp/robot/rastreo.log 2>&1); fi
  # Innovación 11-12: rescate de chats que recibieron el resumen y no dijeron «sí» (1 mensaje humano + 1 plantilla, máx. 1 vez por hora, 7 a. m.–7 p. m.)
  if [ "$H" -ge 7 ] && [ "$H" -lt 20 ] && [ "$(cat /tmp/dropi/rescate.hora 2>/dev/null)" != "$(date +%F)-$H" ]; then
    echo "$(date +%F)-$H" > /tmp/dropi/rescate.hora; timeout 900 python3 -I $R/rescate.py >> /tmp/robot/rescate.log 2>&1
  fi
  # Ronald 26-11: WhatsApp del equipo (310 846 7560, grupo «Comprobantes de Pago CDR»): si el servidor se reinició, se vuelve a encender solo
  cp $R/abonos.py /tmp/wa/ 2>/dev/null
  # Ronald 26-11: todo comprobante sin confirmar va al grupo; el equipo aprueba y el robot despacha (abonos.py)
  # Ronald 8-12: cliente con muchas devoluciones que rechaza el anticipo → se cancela 6 h después; sin nada positivo → 48 h (la IA lee el chat).
  if [ "$H" -ge 6 ] && [ "$H" -lt 21 ]; then (cd /tmp/dropi && cp $R/cancelar_devol.js . && timeout 900 python3 -I $R/cancelar_anticipo.py --enviar >> /tmp/robot/cancelar_anticipo.log 2>&1); fi
  # Ronald 8-12: a las 4:30 p. m. (lun-vie) reporte formal al grupo de Supli con los pedidos quietos en bodega.
  # 9-12: después de las 2 p. m. el bucle duerme 1 h (vueltas a los :17), así que «16 y minuto ≥ 30» casi nunca se cumplía. Ahora: de 4:30 a 6 p. m., una vez al día.
  HM=$(TZ=America/Bogota date +%-H%M)
  if [ "$HM" -ge 1630 ] && [ "$HM" -lt 1800 ] && [ "$(cat /tmp/dropi/supli.dia 2>/dev/null)" != "$(date +%F)" ]; then
    (cd /tmp/dropi && timeout 300 python3 -I $R/despachos_supli.py --enviar >> /tmp/robot/despachos_supli.log 2>&1); date +%F > /tmp/dropi/supli.dia
  fi
  if [ "$H" -ge 6 ] && [ "$H" -lt 21 ] && [ -f /tmp/wa/auth/creds.json ]; then timeout 600 python3 -I $R/comprobantes_pend.py --enviar >> /tmp/robot/comprobantes.log 2>&1; (cd /tmp/wa && timeout 300 python3 -I abonos.py --enviar >> /tmp/robot/comprobantes.log 2>&1); fi
  if [ -f /tmp/wa/auth/creds.json ] && ! kill -0 $(cat /tmp/wa/vigilante.pid 2>/dev/null) 2>/dev/null; then (cp $R/whatsapp/wa_grupo.js $R/whatsapp/wa_vigilante.sh /tmp/wa/ && setsid nohup bash /tmp/wa/wa_vigilante.sh >/dev/null 2>&1 < /dev/null &); fi
  python3 -I $R/salud.py >/dev/null 2>&1
  mkdir -p $V && python3 -I $R/panel/generar_panel.py $V/robot-despacho.html >/dev/null 2>&1
  (cd $R/panel && python3 -I generar_torre.py $V/sede.html sede.html >/dev/null 2>&1)
  # Innovación 11-12: tablero «Ecommerce automático» (https://claude.ai/artifact/G53TZXGzr1XAy4w2FbHDnW), se publica en la vuelta de los :19
  python3 -I $R/panel/generar_ecommerce.py $V/ecommerce.html >/dev/null 2>&1
  echo "--- $(TZ=America/Bogota date '+%d-%m %H:%M') fin de vuelta" >> /tmp/robot/bucle.log
  # Ronald 26-11: «a las 9 a. m. todo confirmado»: cada 15 min de 5 a 9 a. m.; después, cada 30 min (Ronald 26-11 1 p. m.: «veo que estás confirmando pocas»)
  # Ronald 30-11: «en la mañana, antes de las 2, más intenso; después de las 2 por bloques»: hasta la 1:59 p. m. vuelta seguida (5 min de
  # descanso); desde las 2 p. m., una vuelta por hora.
  if [ "$(TZ=America/Bogota date +%-H)" -lt 14 ]; then sleep 300; else
    # 9-12: si la próxima hora pasa por las 4:30 p. m., se despierta justo a las 4:31 para el reporte de Supli
    hm=$(TZ=America/Bogota date +%-H%M); ah=$(( $(TZ=America/Bogota date +%-H)*60 + 10#$(TZ=America/Bogota date +%M) ))
    if [ "$hm" -lt 1631 ] && [ $(( 16*60+31 - ah )) -lt 60 ] && [ $(( 16*60+31 - ah )) -gt 0 ] && [ "$(cat /tmp/dropi/supli.dia 2>/dev/null)" != "$(date +%F)" ]; then sleep $(( (16*60+31 - ah)*60 )); else sleep 3600; fi; fi
done
