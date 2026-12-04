#!/bin/sh
# Revisa que estén las herramientas (todas gratis). Instala lo que falte en Python.
ok=1
for c in node ffmpeg python3; do command -v $c >/dev/null || { echo "FALTA: $c"; ok=0; }; done
command -v montage >/dev/null || echo "opcional: ImageMagick (montage) para la hoja de contacto"
node -e "require('playwright')" 2>/dev/null || (cd "$(dirname "$0")" && npm ls playwright >/dev/null 2>&1) || echo "FALTA: playwright → npm install playwright && npx playwright install chromium"
python3 -c "import numpy, soundfile, kokoro_onnx" 2>/dev/null || { echo "instalando paquetes de Python (voz gratis)…"; pip install -q numpy soundfile kokoro-onnx || ok=0; }
[ $ok = 1 ] && echo "TODO LISTO"
