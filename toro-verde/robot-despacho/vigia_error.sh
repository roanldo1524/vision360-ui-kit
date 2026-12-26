#!/bin/bash
# Ronald 16-12: «que nunca más vuelva a pasar eso… que quede bien organizado sin errores». El bot de Lucid (IA) a veces mete la semilla
# como «Producto 2» aunque las reglas se lo prohíben. Este vigilante mira el CRM cada 10 min (5 a. m. a 9 p. m.) y, si hay una tarjeta
# reciente en «Error al subir», corre revisar.sh en ese momento (quita el regalo, corrige y reenvía a Lucid Sales; nunca a Dropi; no duplica).
# Sin IA. Lo enciende bucle.sh. Uso: setsid nohup bash robot/vigia_error.sh &
S="$(cd "$(dirname "$0")/.." && pwd)"; K=$(cat /tmp/robot/lucidbot.key)
while true; do
  H=$(TZ=America/Bogota date +%-H)
  if [ "$H" -ge 5 ] && [ "$H" -lt 21 ]; then
    n=$(python3 -I -W ignore - "$K" <<'P'
import json,sys,urllib.request,datetime as dt
K=sys.argv[1]; lim=(dt.datetime.now(dt.UTC)-dt.timedelta(hours=72)).strftime('%Y-%m-%d %H:%M'); n=0; o=0
while o<4000:
    try: d=json.loads(urllib.request.urlopen(urllib.request.Request(f'https://panel.lucidbot.co/api/pipelines/705299/opportunities?limit=100&offset={o}',headers={'X-ACCESS-TOKEN':K}),timeout=40).read()).get('data',[])
    except Exception: break
    n+=sum(1 for x in d if x['stage']['id']==3 and x['created_at']>=lim)
    if len(d)<100: break
    o+=100
print(n)
P
)
    if [ "${n:-0}" -gt 0 ]; then
      echo "$(date '+%F %T') ERROR_AL_SUBIR $n → revisar.sh" >> /tmp/robot/vigia_error.log
      (cd /tmp/dropi && timeout 300 node hoy.js >/dev/null 2>&1; cp -f /tmp/dropi/hoy.json /tmp/dropi/hoy10.json 2>/dev/null)
      (cd "$S" && HORAS_ERR=72 flock -n /tmp/dropi/revisar.lock timeout 1200 bash revisar.sh 2>&1 | grep -vE '^RES ' >> /tmp/robot/vigia_error.log)
    fi
    # Ronald 21-12 «no quiero más estos errores»: cada 10 min, pedidos sin guía con nombre vacío se llenan con el nombre de Lucid
    (cd /tmp/dropi && DIAS=4 SALIDA=/tmp/dropi/hoy_nom.json timeout 300 node hoy.js >/dev/null 2>&1) && (cd "$S" && HOY=/tmp/dropi/hoy_nom.json timeout 900 python3 -I robot/nombre_auto.py 2>&1 | grep -E '^(OK|FALLO|NOMBRE_)' | sed "s/^/$(date -u +%FT%T) /" >> /tmp/dropi/nombre_auto.log)
  fi
  sleep 600
done
