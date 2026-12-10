import json,re,collections,datetime as dt,sys
d=json.load(open(sys.argv[1])); V=json.loads(sys.argv[2])
lim=dt.datetime.now()-dt.timedelta(days=7)
r=collections.defaultdict(lambda:collections.Counter())
for x in d:
  bl=re.split(r'\n\n(?=(?:Usuario|Yo) \()',x['chat'])
  vv=f=None;j=None
  for k in range(len(bl)-1,-1,-1):
    b=bl[k]
    if not b.startswith('Yo'): continue
    for n,mk in V.items():
      if mk in b:
        g=re.match(r'Yo \((\d+)-(\d+)-(\d+) (\d+):(\d+)(am|pm)\)',b)
        if g:
          y,mo,da,h,mi,ap=g.groups();h=int(h)%12+(12 if ap=='pm' else 0)
          f=dt.datetime(int(y),int(mo),int(da),h,int(mi))+dt.timedelta(hours=5);vv=n;j=k
        break
    if vv: break
  if not vv or f<lim: continue
  r[vv]['n']+=1
  p=[q for q in x['ped'] if dt.datetime.fromisoformat(q['t']).replace(tzinfo=None)>=f-dt.timedelta(minutes=5)]
  if any(not q['err'] and q['st'] in('Pedidos Subidos','Pendiente por confirmar') for q in p): r[vv]['compro']+=1
  elif not [b for b in bl[j+1:] if b.startswith('Usuario')]: r[vv]['silencio']+=1
  else: r[vv]['respondio_no_compro']+=1
print('VERSIÓN | RECIBIERON | COMPRARON | % | NO CONTESTARON | CONTESTARON Y SE FUERON')
for k,c in sorted(r.items(),key=lambda z:-z[1]['compro']/max(z[1]['n'],1)): print(k,'|',c['n'],'|',c['compro'],'|',f"{100*c['compro']/c['n']:.0f}%",'|',c['silencio'],'|',c['respondio_no_compro'])
