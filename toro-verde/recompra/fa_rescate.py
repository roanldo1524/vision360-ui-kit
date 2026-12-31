# 31-12 «Oferta de fin de año»: a quien recibió la oferta hoy y RESPONDIÓ, pero el bot no le dio el precio de oferta
# (la plantilla no se ve en el historial y el bot arranca como si fuera un lead nuevo), se le manda UNA vez la oferta por chat.
# Solo responde a quien escribió (ventana de 24 h). No escribe a negocios con respuesta automática, ni a reclamos, ni a chats con asesora.
import json, os, re, time, calendar, urllib.request, urllib.parse, concurrent.futures as cf
os.chdir(os.path.dirname(os.path.abspath(__file__)))
API = 'https://panel.lucidbot.co/api'; H = {'X-ACCESS-TOKEN': 'x'}; TAG = '138213'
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
MSG = ('Claro que sí 🙌 Su OFERTA DE FIN DE AÑO queda así, hasta agotar existencias:\n\n✅ 2 litros: $149.900\n✅ Galón de 4 litros: $239.900\n✅ Poma de 20 litros: $899.900\n\n'
       '🌽 Lleva la semilla de maíz criollo de regalo y paga cuando lo reciba.\n\n¿Cuál presentación le separo y para qué municipio?')
OFERTA = re.compile(r'149[\.,]?900|239[\.,]?900|899[\.,]?900'); CATALOGO = re.compile(r'169[\.,]?000|269[\.,]?000|995[\.,]?000|precios? (que manejamos )?(son los )?del? cat[aá]logo')
NEGOCIO = re.compile(r'gracias por (comunicar|contactar|escribir)|bienvenid[oa]|somos |nuestro horario|en receso|te atenderemos|c[oó]mo podemos (ayudar|acompa)', re.I)
QUIERE = re.compile(r'oferta|precio|cu[aá]nto|vale|cuesta|quiero|interesa|combo|lo pido|d[ií]ga|com[eé]nte|info|s[ií]\b|bueno|listo|gal[oó]n|litro|poma', re.I)
RABIA = re.compile(r'estaf|ladr|reclamo|garant|devol|no sirv|no (me )?funcion|no (me )?interesa|no gracias|no m[aá]s|\bno\b\s*$', re.I)
env = [l.split('|') for l in open('ul_enviados.txt') if l.strip()]
hecho = {l.split('|')[0] for l in open('fa_rescatados.txt')} if os.path.exists('fa_rescatados.txt') else set()
def uno(e):
    c = e[0]
    if c in hecho: return None
    i = call(f'/contacts/{c}'); i = i.get('data', i) if isinstance(i, dict) else {}
    li = int(i['last_interaction']) / 1000 if str(i.get('last_interaction') or '').isdigit() else 0
    if li <= calendar.timegm(time.strptime(e[1][:19], '%Y-%m-%dT%H:%M:%S')): return None
    if str(i.get('live_chat')) in ('True', '1', 'true'): return (c, 'con asesora')
    d = call(f'/contacts/{c}/messages?limit=20'); d = d.get('data', d) if isinstance(d, dict) else d
    txt = d if isinstance(d, str) else json.dumps(d, ensure_ascii=False)
    hoy = [p for p in re.split(r'\n(?=(?:Yo|Usuario) \()', txt) if re.match(r'(?:Yo|Usuario) \(2026-12-31', p)]
    bot = ' '.join(p for p in hoy if p.startswith('Yo')); cli = ' '.join(p.split('): ', 1)[-1] for p in hoy if p.startswith('Usuario'))
    if OFERTA.search(bot): return (c, 'ya tiene la oferta')
    if 'garant' in bot.lower() or RABIA.search(cli): return (c, 'reclamo o no')
    if NEGOCIO.search(cli) and not QUIERE.search(NEGOCIO.sub('', cli)): return (c, 'negocio con respuesta automática')
    if not (CATALOGO.search(bot) or 'peleando con la maleza' in bot or QUIERE.search(cli) or not cli.strip()): return None
    try:
        rq = urllib.request.Request(API + f'/contacts/{c}/send_content', headers={**H, 'Content-Type': 'application/json'}, method='POST', data=json.dumps({'messages': [{'message': {'text': MSG}}]}).encode())
        x = json.loads(urllib.request.urlopen(rq, timeout=60).read() or b'{}')
    except Exception as e: x = {'_err': str(e)[:80]}
    if isinstance(x, dict) and x.get('_err'): return (c, 'ERROR ' + str(x))
    return (c, 'OFERTA ENVIADA')
with cf.ThreadPoolExecutor(5) as ex: R = [r for r in ex.map(uno, env) if r]
with open('fa_rescatados.txt', 'a') as f:
    for c, m in R:
        if m in ('OFERTA ENVIADA', 'ya tiene la oferta', 'reclamo o no', 'negocio con respuesta automática'): f.write(f'{c}|{m}|{time.strftime("%Y-%m-%dT%H:%M")}\n')
import collections
print(time.strftime('%H:%M UTC'), dict(collections.Counter(m.split(' {')[0] for _, m in R)), [c[-4:] for c, m in R if m == 'OFERTA ENVIADA'])
