# Baja chats del imán de los últimos 7 días (solo lectura).
import json,urllib.request,time,datetime as dt,os
API='https://panel.lucidbot.co/api'
D=os.path.dirname(os.path.abspath(__file__))
def get(p,n=0):
    try: return json.loads(urllib.request.urlopen(urllib.request.Request(API+p,headers={'X-ACCESS-TOKEN':'proxy-injected'}),timeout=60).read().decode())
    except urllib.error.HTTPError as e:
        if e.code==429 and n<6: time.sleep(3*(n+1)); return get(p,n+1)
        return {}
    except Exception: return {}
assert 'bodeguita' in get('/accounts/me')['name'].lower()
f=get('/accounts/bot_fields/892889');v=f.get('value',f);v=json.loads(v) if isinstance(v,str) else v
ads=[a for p in v['match_de_producto'] if p['nombre_del_producto'].upper().startswith('IMAN') for a in p['ad_ids']]
print('anuncios iman',len(ads),flush=True)
desde=dt.datetime.now(dt.timezone.utc)-dt.timedelta(days=7)
cont={}
for ad in ads:
    d=get(f'/contacts/find_by_custom_field?field_id=728462&value={ad}');d=d.get('data',d) if isinstance(d,dict) else d
    for c in d or []:
        s=c.get('last_interaction') or c.get('updated_at') or c.get('created_at') or ''
        try: t=dt.datetime.fromisoformat(s.replace('Z','+00:00'))
        except Exception: continue
        if t.tzinfo is None: t=t.replace(tzinfo=dt.timezone.utc)
        if t>=desde: cont[str(c['id'])]=1
    time.sleep(0.2)
print('contactos',len(cont),flush=True)
ops,o=[],0
while True:
    d=get(f'/pipelines/705299/opportunities?limit=100&offset={o}');d=d.get('data',d);ops+=d
    if len(d)<100:break
    o+=100
out=[]
for c in cont:
    m=get(f'/contacts/{c}/messages?limit=200');m=m.get('data',m) if isinstance(m,dict) else m
    out.append({'c':c,'chat':m if isinstance(m,str) else json.dumps(m,ensure_ascii=False),
      'ped':[{'t':x['created_at'],'st':(x.get('stage') or {}).get('name'),'err':(x.get('title') or '').startswith('{')} for x in ops if str(x['contact_id'])==c]})
    time.sleep(0.25)
json.dump(out,open(os.path.join(D,'chats_iman.json'),'w'),ensure_ascii=False)
print('listo',len(out))
