import json,re,collections,os
D=os.path.dirname(os.path.abspath(__file__))
X=json.load(open(os.path.join(D,'chats_nuevos.json')))
R=lambda p,s: re.search(p,s,re.I)
PRECIO=r'precio|cu[aá]nto (vale|cuesta|es|sale)|a c[oó]mo|acomo|qu[eé] (vale|valor|precio)|\$\$|valor|costo|cuanto|cuanto'
DATOS=r'\b(calle|cll|cra|carrera|kr|barrio|vereda|manzana|mz|diagonal|transversal|avenida|av\.?)\b|#\s*\d|\d+\s*-\s*\d+'
OBJ={'caro / precio':r'\bcaro|costos[oa]|muy alto|m[aá]s barato|descuento|rebaja',
 'sin plata ahora / después':r'quincena|despu[eé]s|m[aá]s adelante|no tengo (plata|dinero|plata)|cuando me paguen|prima|otro d[ií]a|luego le',
 'desconfianza':r'estafa|enga[ñn]o|confian|garant[ií]a|no sirve|no funcion|mentir|robad|seguro que',
 'cobertura / contra entrega':r'contra ?entrega|no llega|no hay cobertura|pago anticipado|anticipado',
 'quiere ver o tienda':r'd[oó]nde (est[aá]n|quedan|ubicad)|tienda f[ií]sica|local|ir por|recoger',
 'tiempo de entrega':r'cu[aá]nto (se )?demora|cu[aá]ntos d[ií]as|cu[aá]ndo llega',
}
def blocks(c): return re.split(r'\n\n(?=(?:Usuario|Yo) \()',c)
res=collections.defaultdict(lambda: collections.Counter())
tot=collections.Counter();buy=collections.Counter()
ej=collections.defaultdict(list)
for x in X:
    p=x['prod'];tot[p]+=1
    if x['compro']: buy[p]+=1; continue
    bl=blocks(x['chat'])
    us=[(i,re.sub(r'^Usuario \([^)]*\): ','',b)) for i,b in enumerate(bl) if b.startswith('Usuario')]
    us=[(i,u) for i,u in us if not u.startswith('¡Hola! Quiero más información')]
    yo=' '.join(b for b in bl if b.startswith('Yo'))
    r=res[p]
    if 'asesoras' in yo: r['bot: promete asesora']+=1
    if re.search(r'forma de pago|contra entrega o (pago )?anticipado',yo,re.I): r['bot: pregunta forma de pago']+=1
    if re.search(r'n[uú]mero de (celular|tel[eé]fono)|tu (celular|tel[eé]fono)',yo,re.I): r['bot: pide teléfono']+=1
    if re.search(r'testimonio',yo,re.I): r['bot: habla de testimonios']+=1
    if re.search(r'beneficio adicional|descuento adicional',yo,re.I): r['bot: «beneficio adicional»']+=1
    if not us: r['A. no respondió nunca']+=1; continue
    txt=' '.join(u for _,u in us)
    pidio=[i for i,u in us if R(PRECIO,u)]
    if pidio:
        i=pidio[0];sig=' '.join(b for b in bl[i+1:i+6] if b.startswith('Yo'))
        if not re.search(r'\$\s?\d|\d{2,3}[\.,]\d{3}',sig): r['B. pidió precio y NO se lo dieron en texto']+=1; ej[p].append('precio:'+x['c'][-4:])
    if R(DATOS,txt): r['C. dio dirección y NO se cerró']+=1; ej[p].append('datos:'+x['c'][-4:])
    hit=False
    for k,pat in OBJ.items():
        if R(pat,txt): r['D. '+k]+=1; hit=True
    if not pidio and not R(DATOS,txt) and not hit: r['E. respondió y se fue (otra razón)']+=1
print('PRODUCTO | CHATS | COMPRARON')
for p,n in tot.most_common(): print(f'{p} | {n} | {buy[p]} ({100*buy[p]/n:.0f}%)')
print()
for p,n in tot.most_common(9):
    print('##',p,f'({n-buy[p]} sin compra)')
    for k,v in sorted(res[p].items()): print('  ',k,v)
    print('   ej:',' '.join(ej[p][:8]))
g=collections.Counter()
for p in res: g.update(res[p])
print('## TODOS');[print('  ',k,v) for k,v in sorted(g.items())]
