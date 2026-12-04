#!/bin/sh
# Hace el video completo de un proyecto: voz → revisión de fotogramas → render → mezcla → MP4 final.
# Uso: sh motor/crear.sh proyectos/<nombre>            (todo)
#      sh motor/crear.sh proyectos/<nombre> fotos 1,5,9 (solo hoja de contacto para revisar)
set -e
MOTOR=$(cd "$(dirname "$0")" && pwd); P=$(cd "$1" && pwd); N=$(basename "$P")
if [ "$2" = "fotos" ]; then python3 -I "$MOTOR/prep.py" "$P"; node "$MOTOR/render.mjs" "$P" --fotos "${3:-1,5,10,15,20,25,30,35}"; exit 0; fi
python3 -I "$MOTOR/prep.py" "$P"
node "$MOTOR/render.mjs" "$P"
python3 -I "$MOTOR/mezcla.py" "$P"
ffmpeg -y -loglevel error -i "$P/salida/video.mp4" -i "$P/salida/mezcla.wav" -c:v copy -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5 -shortest -movflags +faststart "$P/salida/$N.mp4"
echo "LISTO: $P/salida/$N.mp4"
