# Arma casino/ads.txt con los anuncios de los que llegaron pedidos en los últimos 10 días + la lista vieja.
import json,datetime,os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,'.')
from comun import *
lim=(datetime.datetime.utcnow()-datetime.timedelta(days=10)).strftime('%Y-%m-%d')
ops=[r for r in oportunidades() if (r.get('created_at') or '')>=lim]
cs=list(dict.fromkeys(str(r['contact_id']) for r in ops))[:400]
ads=set(open('casino/ads_viejos.txt').read().split()) if os.path.exists('casino/ads_viejos.txt') else set()
nuevos=set()
for c in cs:
    try:
        v=str(get(f'/contacts/{c}/custom_fields/728462').get('value') or '')
        if v.isdigit() and len(v)>=15: nuevos.add(v)
    except Exception: pass
ads|=nuevos
open('casino/ads.txt','w').write('\n'.join(sorted(ads)))
print('CONTACTOS',len(cs),'ANUNCIOS_RECIENTES',len(nuevos),'TOTAL',len(ads))
