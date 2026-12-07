/* 2026-12-07-1 · «Las lombrices: trabajadoras gratis» (túneles, grumitos, mezcla) · estilo CIENCIA, con voz. */
window.ESTILO='ciencia';
const WORM='#D9898A', WORMD='#A85E62';
// lombriz: cuerpo que ondula siguiendo una curva; head en (x,y), dir = ángulo de avance
function worm(x,y,ang,t,len=320,sc=1){let pts=[];for(let k=0;k<=24;k++){const u=k/24;pts.push([-u*len,Math.sin(u*7-t*6)*18*(.4+u*.6)])}
  const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  let s=`<path d="${d}" stroke="${WORMD}" stroke-width="${46}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${WORM}" stroke-width="36" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  for(let k=2;k<24;k+=2){const p=pts[k];s+=`<line x1="${p[0]}" y1="${p[1]-15}" x2="${p[0]}" y2="${p[1]+15}" stroke="${WORMD}" stroke-width="3" opacity=".6"/>`}
  s+=`<rect x="${-len*.32}" y="-22" width="${len*.08}" height="44" rx="14" fill="#E8A8A6"/>`;// clitelo
  return g(s,`translate(${x},${y}) rotate(${ang}) scale(${sc})`)}
// túnel: trazo oscuro que se va dibujando
function tunnel(d,p,w=60){return `<path d="${d}" stroke="#0A0705" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-dasharray="2400" stroke-dashoffset="${2400*(1-p)}" opacity=".85"/><path d="${d}" stroke="#2A1E15" stroke-width="${w*.3}" fill="none" stroke-linecap="round" stroke-dasharray="2400" stroke-dashoffset="${2400*(1-p)}" opacity=".6"/>`}
const TUN='M120,620 C300,700 380,900 300,1100 C220,1300 500,1400 700,1300 C900,1200 960,1500 860,1700';
// punto sobre la curva del túnel (aproximación por tramos)
function onTunnel(u){const P0=[[120,620],[300,1100],[700,1300],[860,1700]];const seg=Math.min(2,Math.floor(u*3)),f=u*3-seg;return [lerp(P0[seg][0],P0[seg+1][0],f),lerp(P0[seg][1],P0[seg+1][1],f)]}

window.SCENES=[
 // S0 · gancho: aparece la lombriz con casco de trabajadora
 {a:0,b:ST[1]+.3,draw(t){
   let s=soil(t,41);
   const p=out(P(t,.1,1.4));
   s+=tunnel('M-50,1100 C300,1000 600,1200 900,1050',p,70);
   s+=worm(lerp(-100,780,p),lerp(1100,1080,p),-6,t,360,1.1);
   // casco
   s+=g(`<path d="M-40,0 a40,40 0 0 1 80,0Z" fill="${K.amber}" stroke="#0B0907" stroke-width="5"/><rect x="-50" y="-4" width="100" height="12" rx="6" fill="${K.amber}" stroke="#0B0907" stroke-width="4"/>`,`translate(${lerp(-100,780,p)+4},${lerp(1100,1080,p)-26}) rotate(-6)`,P(t,1.2,1.5));
   s+=label('trabajadora gratis',540,1720,ST[0]+DURS[0]*.6,t,K.lime);
   s+=sci('Lombrices','las obreras del suelo',.05,t);
   return s;}},
 // S1 · túneles: entra el agua y entra el aire
 {a:ST[1],b:ST[2]+.3,draw(t){
   const t0=ST[1];let s=soil(t,42);
   const p=io(P(t,t0,t0+1.6));
   s+=`<rect y="560" width="1080" height="60" fill="#3E5A2C"/>`;
   s+=tunnel(TUN,p,64);
   const [hx,hy]=onTunnel(Math.min(.98,p));s+=worm(hx,hy,60,t,260,.9);
   // gotas y burbujas que bajan por el túnel
   if(t>t0+1.2)for(let k=0;k<12;k++){const u=((t-t0)*.25+k/12)%1;const [x,y]=onTunnel(u);
     s+=k%2?`<path d="M0,-14 C9,-2 10,7 0,12 C-10,7 -9,-2 0,-14Z" fill="#7FB7E6" filter="url(#glo)" transform="translate(${x+10},${y})"/>`:`<circle cx="${x-12}" cy="${y}" r="12" fill="none" stroke="#DDEFF7" stroke-width="4"/>`}
   s+=label('agua',260,880,t0+DURS[1]*.45,t,'#7FB7E6')+label('aire',820,1160,t0+DURS[1]*.7,t,'#DDEFF7');
   s+=sci('Túneles','por donde respira el suelo',t0,t);
   return s;}},
 // S2 · se come la hojarasca y deja grumitos
 {a:ST[2],b:ST[3]+.3,draw(t){
   const t0=ST[2];let s=soil(t,43);
   // hojitas que entran a la boca
   const wx=420,wy=1060;
   for(let k=0;k<7;k++){const p=P(t,t0+.2+k*.25,t0+.9+k*.25);if(p>=1)continue;s+=`<ellipse cx="${lerp(900-k*20,wx+20,io(p))}" cy="${lerp(700+k*40,wy,io(p))}" rx="${26*(1-p*.6)}" ry="12" fill="${k%2?C.dry:'#8C6A3C'}" transform="rotate(${k*40+t*60} ${lerp(900-k*20,wx+20,io(p))} ${lerp(700+k*40,wy,io(p))})" opacity="${P(t,t0+.1+k*.25,t0+.3+k*.25)}"/>`}
   s+=worm(wx,wy,180,t,340,1.05);
   // grumitos que salen por la cola, brillando (alimento)
   for(let k=0;k<12;k++){const p=back(P(t,t0+1+k*.18,t0+1.3+k*.18));if(p<=0)continue;const x=wx+360+(k%4)*44,y=wy-30+Math.floor(k/4)*48;
     s+=`<circle cx="${x}" cy="${y}" r="${20*p}" fill="#5B3F2A" stroke="${K.amber}" stroke-width="4"/><circle cx="${x-6}" cy="${y-6}" r="${5*p}" fill="${K.amber}" opacity=".8"/>`}
   s+=label('hojarasca',800,620,t0+.3,t,C.dry)+label('grumitos = alimento',760,1280,t0+DURS[2]*.55,t,K.amber);
   s+=sci('Come y abona','',t0,t);
   return s;}},
 // S3 · mezcla: baja lo de arriba hasta las raíces
 {a:ST[3],b:ST[4]+.3,draw(t){
   const t0=ST[3];let s=soil(t,44);
   s+=`<rect y="560" width="1080" height="70" fill="#6B4E30"/>`;
   srand(5);for(let k=0;k<30;k++){const x=rnd()*1080;s+=`<ellipse cx="${x}" cy="${590+rnd()*30}" rx="22" ry="9" fill="${rnd()<.5?C.dry:'#8C6A3C'}"/>`}
   s+=root('M300,630 C320,900 280,1200 320,1600',28,.3)+root('M780,630 C760,950 820,1250 780,1650',28,.3);
   // trozos que bajan por varias columnas hacia las raíces
   for(let k=0;k<18;k++){const p=((t-t0)*.35+k/18)%1;const x=200+(k%6)*140+Math.sin(p*8+k)*20;s+=`<ellipse cx="${x}" cy="${lerp(620,1500,io(p))}" rx="16" ry="8" fill="${C.dry}" opacity="${P(t,t0+.4,t0+.8)*(1-P(p,.85,1))}"/>`}
   s+=worm(560,1000+Math.sin(t*1.5)*120,90+Math.sin(t*1.5)*20,t,300,.9);
   for(let k=0;k<3;k++)s+=g(`<path d="M0,-50 V40 M-28,14 L0,44 L28,14" stroke="${K.lime}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,`translate(${150+k*390},${900+((t*80+k*60)%160)})`,P(t,t0+.5,t0+.8));
   s+=sci('Mezcla el suelo','de arriba hacia abajo',t0,t);
   return s;}},
 // S4 · si no hay lombrices: compactado, pelado o seco
 {a:ST[4],b:ST[5]+.3,draw(t){
   const t0=ST[4];let s=soil(t,45);
   s+=`<rect width="1080" height="1920" fill="#000" opacity=".35"/>`;
   // lupa que busca y no encuentra
   const lx=540+Math.sin(t*2.2)*260,ly=900+Math.cos(t*1.7)*160;
   s+=`<circle cx="${lx}" cy="${ly}" r="120" fill="#FFF" fill-opacity=".06" stroke="${K.white}" stroke-width="12"/><line x1="${lx+86}" y1="${ly+86}" x2="${lx+180}" y2="${ly+180}" stroke="${K.white}" stroke-width="22" stroke-linecap="round"/>`;
   s+=g(`<text font-family="Oswald" font-size="120" fill="${K.bad}" stroke="#0B0907" stroke-width="14" paint-order="stroke" text-anchor="middle">¿NINGUNA?</text>`,`translate(540,640) rotate(-5) scale(${back(P(t,t0+.3,t0+.6))})`);
   ['compactado','pelado','seco'].forEach((w,i)=>s+=g(pill(w,0,0,t0+DURS[4]*.4+i*.35,t,{bg:K.bad,fg:'#FFF',size:42}),`translate(540,${1000+i*130})`));
   s+=sci('Sin lombrices','algo anda mal',t0,t);
   return s;}},
 // S5 · pregunta + firma
 {a:ST[5],b:DUR,draw(t){
   const t0=ST[5];let s=soil(t,46);
   s+=worm(540+Math.sin(t)*60,1250,Math.sin(t)*10,t,340,1);
   s+=askCard(t,t0,'¿Cuántas lombrices','le salen por palada?',['Muchas','Pocas','Ninguna']);
   s+=endCard(t,'Haga la prueba de la palada y cuéntenos.');
   return s;}}
];
