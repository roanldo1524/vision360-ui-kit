#!/bin/sh
# Video con Remotion en 4K (2160x3840): voz → tiempos → render → mezcla → MP4 final.
# Uso: sh motor/crear_remotion.sh proyectos/<nombre>          (la composición se llama igual que el proyecto)
#      sh motor/crear_remotion.sh proyectos/<nombre> fotos     (solo fotogramas de revisión en remotion/out/<nombre>/)
set -e
MOTOR=$(cd "$(dirname "$0")" && pwd); P=$(cd "$1" && pwd); N=$(basename "$P"); R="$MOTOR/../remotion"
export REMOTION_CHROME=${REMOTION_CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
python3 -I "$MOTOR/prep.py" "$P"; python3 -I "$MOTOR/remotion_prep.py" "$P"
cd "$R"
if [ "$2" = "fotos" ]; then
  rm -rf "out/$N"; npx remotion render "$N" "out/$N" --sequence --image-format=jpeg --frames="${3:-30-900}" --every-nth-frame=90 >/dev/null; echo "fotos en $R/out/$N"; exit 0
fi
npx remotion render "$N" "$P/salida/video.mp4" --scale=2 --crf=16 --muted --log=error
python3 -I "$MOTOR/mezcla.py" "$P"
ffmpeg -y -loglevel error -i "$P/salida/video.mp4" -i "$P/salida/mezcla.wav" -c:v copy -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5 -shortest -movflags +faststart "$P/salida/$N.mp4"
echo "LISTO (4K): $P/salida/$N.mp4"
