#!/bin/bash
# Mantiene vivo el WhatsApp del equipo: si wa_grupo.js se cae (desconexión 428 de WhatsApp), lo vuelve a encender en 5 s.
# 6-12: candado para que nunca corran dos a la vez (dos WhatsApp se tumban entre sí: error 440).
exec 9>/tmp/wa/vigilante.lock; flock -n 9 || exit 0
cd /tmp/wa; echo $$ > /tmp/wa/vigilante.pid
while true; do
  node wa_grupo.js >> wa.log 2>&1 < /dev/null
  echo "$(date -u +%FT%T) SALIO codigo=$? → reinicio en 5 s" >> wa.log; sleep 5
done
