cd "$(dirname "$0")";
# REGLA 13-12 (Ronald): cuando vuelva el stock, los pedidos «sin envío» de Lucid Sales los migra Karen a mano. Este script NUNCA los toca (se duplicarían en Dropi y en Sales); solo corrige «Error al subir».
# Santiago 9-12: antes solo miraba 26 h; si el servidor estaba apagado, el pedido quedaba trabado para siempre en «Error al subir»
# (22 clientes así; 5 de 3 a 5 días con $905.000). Ahora mira 7 días (HORAS_ERR), con el mismo freno de 3 intentos y
# revisando Dropi de los últimos 8 días para no duplicar.
 [ -s lucidbot.key ] || { echo "SIN_LLAVE"; echo FIN; exit 0; }
# Ronald 30-11: sistema en pausa mientras Karen sube pedidos a mano (no resubir nada a Dropi).
[ -f /tmp/dropi/PAUSA_CONFIRMAR ] && { echo PAUSA_SUBIDAS: $(cat /tmp/dropi/PAUSA_CONFIRMAR); exit 0; }
K=$(cat lucidbot.key); rm -rf oh; mkdir oh
for off in $(seq 0 100 3000); do curl -s -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/pipelines/705299/opportunities?limit=100&offset=$off" > oh/$off.json; n=$(python3 -c "import json;print(len(json.load(open('oh/$off.json')).get('data',[])))" 2>/dev/null); [ "$n" = "100" ] || break; done
python3 -W ignore -c "
import json,glob,datetime as dt
o={}
for f in glob.glob('oh/*.json'):
  for x in json.load(open(f)).get('data',[]): o[x['id']]=x
now=dt.datetime.utcnow()
for x in o.values():
  t=dt.datetime.strptime(x['created_at'],'%Y-%m-%d %H:%M:%S')
  if x['stage']['name']=='Error al subir' and now-t<dt.timedelta(hours=int(__import__('os').environ.get('HORAS_ERR','168'))): print(x['contact_id'])
" | sort -u > errs.txt
FIX=""
touch ya_subidos.txt
for c in $(grep -vxFf no_subir.txt errs.txt); do
  v=$(curl -s -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/custom_fields/386920" | python3 -c 'import json,sys;d=json.load(sys.stdin);d=d.get("data",d);print(d.get("value",""))')
  case "$v" in *'"ok":true'*) continue;; esac
  # 4-12: si ya se reenvió pero Lucid volvió a fallar (ok:false, el pedido NO entró), se reintenta hasta 3 veces: así no se duplica nada
  # y no quedan pedidos trabados por el regalo («Producto 2»). Después de 3 intentos queda para Ronald.
  # 4-12 (corrección): a veces Lucid dice «Producto 2» pero el pedido SÍ entró a Dropi. Antes de reintentar se mira Dropi:
  # si ese celular ya tiene un pedido de los últimos 3 días, NO se reintenta (así no se duplica).
  n_int=$(grep -cx "$c" ya_subidos.txt)
  if python3 -I -W ignore -c "
import json,sys,datetime as d
t=sys.argv[1][-10:]; h=(d.datetime.utcnow()-d.timedelta(days=8)).strftime('%Y-%m-%d')
o=[]
for f in ('/tmp/dropi/hoy.json','/tmp/dropi/hoy10.json'):
  try: o+=json.load(open(f))
  except Exception: pass
if not o: sys.exit(0)
sys.exit(0 if any((x.get('phone') or '')[-10:]==t and (x.get('created') or '')>=h and 'CANCEL' not in (x.get('status') or '') for x in o) else 1)" "$c"; then echo "YA_EN_DROPI $c (no se reintenta)"
    # 16-12 (Ronald: «estos no deben estar aquí»): si ya está en Dropi, la tarjeta pasa a «Pedidos Subidos» (etapa 5) para que el CRM quede limpio
    for op in $(python3 -I -W ignore -c "import json,glob,sys
for f in glob.glob('oh/*.json'):
  for x in json.load(open(f)).get('data',[]):
    if str(x['contact_id'])==sys.argv[1] and x['stage']['id']==3: print(x['id'])" "$c"); do
      curl -s -X POST -H "X-ACCESS-TOKEN: $K" -H "Content-Type: application/json" -d '{"stage_id":5}' "https://panel.lucidbot.co/api/pipelines/705299/opportunities/$op" >/dev/null && echo "TARJETA_A_SUBIDOS $c $op"; done
    continue; fi
  if [ "$n_int" -ge 3 ]; then echo "OJO_YA_SUBIDO $c (3 intentos y sigue fallando: revisarlo a mano)"; continue; fi
  q=$(curl -s -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/messages" | python3 -I -W ignore cancela.py)
  case "$q" in CANCELA*) echo "CANCELA $c $q"; continue;; esac
  curl -s -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/custom_fields/880500" | python3 -c "import json,sys;d=json.load(sys.stdin);d=d.get('data',d);json.dump(d,open('regalo/$c.json','w'))"
  # Ronald 23-12: litro agotado. Los pedidos de 1 o 2 litros se quedan en Lucid Sales SIN subir a Dropi (sin envío) y se anotan
  # para la hoja de enero; cuando llegue stock se suben. Para apagarlo: touch /tmp/dropi/LITRO_HAY
  if [ ! -f /tmp/dropi/LITRO_HAY ] && python3 -I -c "import json,re,sys;v=json.load(open('regalo/$c.json'))['value'];sys.exit(0 if re.search(r'(?i)variable: *(LITRO|[12] *LITROS?)\b',v) and not re.search(r'(?i)variable: *(GAL|POMA)',v) else 1)"; then
    python3 -I /tmp/robot/robot/litro_lucid.py "$c" regalo/$c.json; continue; fi
  # Ronald 30-11: «si no hay stock no lo hagas tú; esos pedidos los subiré yo siempre manual». Nunca se resube un error de stock.
  case "$(echo "$v" | tr 'A-Z' 'a-z')" in *stock*|*inventario*|*agotad*|*existencia*) echo "SIN_STOCK $c (lo sube Ronald a mano)"; continue;; esac
  echo "ERR $c $v"; python3 -c "import json;print('RES', json.load(open('regalo/$c.json'))['value'])"
  if python3 -c "import json,re,sys;v=re.sub(r'(?i)(gal[oó]n|poma) *\((4|20) litros\)','X',json.load(open('regalo/$c.json'))['value']);sys.exit(0 if re.search(r'1 x [^)]*(Poma|Gal[oó]n|[2-9]0? [Ll]itros)',v) else 1)"; then echo "OJO_CANTIDAD $c (se pasa a N unidades)"; fi
  # Ronald 13-12: «si hay pedidos con error al subir hay que corregirlos, que nunca queden atrapados». El flujo «Subir nuevamente»
  # manda {{discount_percentage}} vacío y Lucid Sales lo rechaza; el flujo «Subir manual - LucidSales» (1756835473943) sí sube
  # (probado 13-12 con 573126158826). Solo sube a LUCID SALES, nunca a Dropi; el freno de duplicados de arriba ya corrió.
  case "$v" in *discountPercent*) curl -s -o /dev/null -X POST -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/send/1756835473943"; FIX="$FIX $c"; echo "SUBIR_MANUAL $c (error de descuento vacío)"; continue;; esac
  case "$v" in *'Producto '*|*'phone debe'*|*'Ciudad o departamento'*|*'Faltan campos'*|*'Ciudad o departamento'*|*'quantity'*|*'variation'*|*'Invalid JSON'*) if python3 -I regalo/fix2.py $c >/dev/null; then curl -s -o /dev/null -H "X-ACCESS-TOKEN: $K" --data-urlencode "value@regalo/${c}_nuevo.txt" "https://panel.lucidbot.co/api/contacts/$c/custom_fields/880500"; curl -s -o /dev/null -X POST -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/send/1756835473943"; FIX="$FIX $c"; elif [ "$n_int" -lt 3 ] && case "$v" in *"Producto "*|*discount*) true;; *) false;; esac && ! grep -qi "obsequio" "regalo/$c.json"; then curl -s -o /dev/null -X POST -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/send/1756835473943"; FIX="$FIX $c"; echo "REENVIO $c (el resumen ya estaba corregido: solo se vuelve a mandar)"; fi;; esac
  [ -z "$v" ] && { curl -s -o /dev/null -X POST -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/send/1756835473943"; FIX="$FIX $c"; }
done
[ -n "$FIX" ] && sleep 55
# INNOVACIÓN 14-12: segunda pasada en la misma vuelta. Antes, un pedido con 2 errores seguidos (primero el descuento vacío y
# después la presentación «2 litros») esperaba 2 horas a la vuelta siguiente. Ahora se corrige y reenvía de una vez.
F2=""
for c in $FIX; do
  v=$(curl -s -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/custom_fields/386920" | python3 -c 'import json,sys;d=json.load(sys.stdin);d=d.get("data",d);print(d.get("value",""))')
  case "$v" in *'"ok":true'*) continue;; esac
  case "$v" in
    *discountPercent*) curl -s -o /dev/null -X POST -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/send/1756835473943"; F2="$F2 $c"; echo "PASADA2 $c reintento descuento";;
    *'Producto '*|*variation*|*quantity*)
      curl -s -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/custom_fields/880500" | python3 -c "import json,sys;d=json.load(sys.stdin);d=d.get('data',d);json.dump(d,open('regalo/$c.json','w'))"
      if python3 -I regalo/fix2.py $c >/dev/null; then curl -s -o /dev/null -H "X-ACCESS-TOKEN: $K" --data-urlencode "value@regalo/${c}_nuevo.txt" "https://panel.lucidbot.co/api/contacts/$c/custom_fields/880500"; fi
      curl -s -o /dev/null -X POST -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/send/1756835473943"; F2="$F2 $c"; echo "PASADA2 $c presentación corregida";;
  esac
done
[ -n "$F2" ] && sleep 45
for c in $FIX; do echo "$c" >> ya_subidos.txt; echo "OK? $c $(curl -s -H "X-ACCESS-TOKEN: $K" "https://panel.lucidbot.co/api/contacts/$c/custom_fields/386920" | python3 -c 'import json,sys;d=json.load(sys.stdin);d=d.get("data",d);print(d["value"][:120])')"; done
echo FIN
bash "$(dirname "$0")/promo_tag.sh"
bash "$(dirname "$0")/promo_tag2.sh"
