# 31-12: etiqueta «OFERTA FIN DE AÑO» a los que recibieron la oferta hoy y revisa qué precio les dio el bot a los que respondieron.
import json, os, re, time, urllib.request, urllib.parse, concurrent.futures as cf
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x'}
def call(p, post=False, data=None):
    for _ in range(6):
        try:
            r = urllib.request.Request(API + p, headers=H, method='POST' if post else 'GET', data=urllib.parse.urlencode(data).encode() if data else (b'' if post else None))
            return json.loads(urllib.request.urlopen(r, timeout=60).read() or b'{}')
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(8); continue
            return {'_err': e.code}
        except Exception: time.sleep(3)
    return {'_err': 'red'}
t = call('/accounts/tags'); t = t.get('data', t) if isinstance(t, dict) else t
tid = next((x['id'] for x in t if x.get('name') == 'OFERTA FIN DE AÑO'), None)
if not tid:
    r = call('/accounts/tags', post=True, data={'name': 'OFERTA FIN DE AÑO'}); r = r.get('data', r); tid = r.get('id')
print('etiqueta OFERTA FIN DE AÑO id', tid)
env = [l.split('|') for l in open('ul_enviados.txt') if l.strip()]
ini = min(time.mktime(time.strptime(e[1][:19], '%Y-%m-%dT%H:%M:%S')) for e in env)  # UTC
import calendar
res = {'etiquetados': 0, 'respondieron': []}
def uno(e):
    c = e[0]
    x = call(f'/contacts/{c}/tags/{tid}', post=True)
    ok = not (isinstance(x, dict) and x.get('_err'))
    i = call(f'/contacts/{c}'); i = i.get('data', i) if isinstance(i, dict) else {}
    li = int(i['last_interaction']) / 1000 if str(i.get('last_interaction') or '').isdigit() else 0
    env_t = calendar.timegm(time.strptime(e[1][:19], '%Y-%m-%dT%H:%M:%S'))
    return c, ok, li > env_t, e[2].strip(), str(i.get('live_chat'))
with cf.ThreadPoolExecutor(5) as ex: R = list(ex.map(uno, env))
print('enviados', len(env), '| etiquetados', sum(r[1] for r in R), '| respondieron', sum(r[2] for r in R))
MAL = re.compile(r'169[\.,]?000|269[\.,]?000|995[\.,]?000'); BIEN = re.compile(r'149[\.,]?900|239[\.,]?900|899[\.,]?900')
out = []
for c, ok, resp, g, lc in R:
    if not resp: continue
    d = call(f'/contacts/{c}/messages?limit=12'); d = d.get('data', d) if isinstance(d, dict) else d
    txt = d if isinstance(d, str) else json.dumps(d, ensure_ascii=False)
    partes = re.split(r'\n(?=(?:Yo|Usuario) \()', txt)
    hoy = [p for p in partes if re.match(r'(?:Yo|Usuario) \(2026-12-31', p)] or partes[-8:]
    bot = ' '.join(p for p in hoy if p.startswith('Yo'))
    out.append({'c': c, 'g': g, 'humano': lc, 'catalogo': bool(MAL.search(bot)), 'oferta': bool(BIEN.search(bot)), 'chat': [p[:260] for p in hoy[-8:]]})
json.dump(out, open('fa_respuestas.json', 'w'), ensure_ascii=False, indent=1)
print('con precio de CATÁLOGO dicho por el bot:', [o['c'][-4:] for o in out if o['catalogo']])
print('con precio de OFERTA dicho por el bot:', sum(o['oferta'] for o in out), '| sin precio aún:', sum(not o['oferta'] and not o['catalogo'] for o in out), '| con asesora:', sum(o['humano'] in ('True', '1') for o in out))
