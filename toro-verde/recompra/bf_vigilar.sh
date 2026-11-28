#!/bin/bash
# Cada 15 min, hasta el lunes 1-12 a las 12 m.: etiqueta «OFERTA BLACK FRIDAY» a quien recibió el masivo y pidió.
cd "$(dirname "$0")"
while [ "$(date -u +%Y-%m-%dT%H)" \< "2026-12-01T17" ]; do
  python3 -I bf_etiquetar.py --poner | tail -1 | sed "s/^/$(TZ=America/Bogota date '+%d-%m %H:%M') /" >> bf_vigilar.log
  sleep 900
done
