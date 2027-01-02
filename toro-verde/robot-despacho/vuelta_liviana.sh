#!/bin/bash
# Vuelta liviana del robot (:04, :34 y :49): solo robot.sh. Lo pesado (revisar.sh, confirmados, aclaraciones, panel) va en la de los :19.
# Ronald 30-11: «una vez estén todos subidos te indico para que empieces a confirmar». Mientras exista este archivo, no se confirma nada.
# Ronald 30-11: con 40-80 ajustes por vuelta, 25 min no alcanzaba y la vuelta se cortaba ANTES de confirmar: ahora hasta 2 h.
[ -f /tmp/dropi/PAUSA_CONFIRMAR ] && { echo PAUSA_CONFIRMAR: $(cat /tmp/dropi/PAUSA_CONFIRMAR); exit 0; }
S="$(cd "$(dirname "$0")/.." && pwd)"
H=$(TZ=America/Bogota date +%H); [ "$H" -lt 5 ] || [ "$H" -ge 21 ] && { echo FUERA_DE_HORARIO; exit 0; }
cd "$S" && ROBOT_PAUSA=1 timeout 7200 bash robot/robot.sh 2>&1 | grep -v -i deprecat | grep -v "hora =" | tail -8
grep "^## " /tmp/dropi/fichas.md 2>/dev/null; exit 0
