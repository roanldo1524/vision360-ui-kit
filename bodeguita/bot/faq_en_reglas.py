# Pone las preguntas frecuentes por producto dentro de las reglas (456432), que Lucid no sobrescribe.
import json,sys,urllib.request,urllib.parse,re,importlib.util,os
API='https://panel.lucidbot.co/api';H={'X-ACCESS-TOKEN':'proxy-injected'}
def get(p): return json.loads(urllib.request.urlopen(urllib.request.Request(API+p,headers=H),timeout=60).read().decode())
assert 'bodeguita' in get('/accounts/me')['name'].lower()
# reutiliza los textos ya revisados de los scripts del 2-dic
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'arreglos.py')).read()
FAQ=eval(src[src.index('FAQ = {')+6:src.index('# respuestas de la ficha')].strip())
sh=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sh_arreglo.py')).read()
SH=eval(sh[sh.index('FAQ=[')+4:sh.index(']\nya=')+1])
FAQ['SH CUBRE CANAS S ANGELES OBSEQUIO']=SH
t=["0C - ❓ PREGUNTAS FRECUENTES POR PRODUCTO (usar estas respuestas tal cual; mandan sobre las de la ficha si se contradicen). Responde en UN mensaje, corto, y después sigue con el cierre (regla 0B)."]
for prod,qs in FAQ.items():
    t.append(f"\n▶ {prod}:")
    for q,r in qs: t.append(f"- {q} → {r}")
txt='\n'.join(t)+'\n'
g=get('/accounts/bot_fields/456432');L=json.loads(g['value'])
L=[x for x in L if not str(x).startswith('0C - ')]
i=[k for k,x in enumerate(L) if str(x).startswith('0B - ')][0]
L.insert(i+1,txt)
print(len(txt),'caracteres;',sum(len(v) for v in FAQ.values()),'preguntas en',len(FAQ),'productos')
if '--aplicar' in sys.argv:
    json.dump(g,open('/tmp/claude-0/-home-user-vision360-ui-kit/40215387-c828-577f-82b5-c3d3e4739b34/scratchpad/botf/2dic/456432_antes_0C.json','w'),ensure_ascii=False)
    d=urllib.parse.urlencode({'value':json.dumps(L,ensure_ascii=False)}).encode()
    print(urllib.request.urlopen(urllib.request.Request(API+'/accounts/bot_fields/456432',data=d,method='POST',headers={**H,'Content-Type':'application/x-www-form-urlencoded'}),timeout=60).status)
    r=json.loads(get('/accounts/bot_fields/456432')['value']);print('verifica 0C',any(str(x).startswith('0C - ') for x in r),len(r))
