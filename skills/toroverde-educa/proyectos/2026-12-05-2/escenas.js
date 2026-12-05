/* 2026-12-05-2 · «La prueba de la varilla» (suelo compactado) · formato PRUEBA EN 5 SEGUNDOS (sin venta). */

const GY=900, HARD=GY+250; // suelo y capa dura
function ground(t,{x0=0,x1=1080,hard=1,dark=0}={}){
  let s=`<rect x="${x0}" y="${GY}" width="${x1-x0}" height="${1920-GY}" fill="${C.soil1}"/>`;
  s+=`<rect x="${x0}" y="${GY}" width="${x1-x0}" height="26" fill="${C.hill3}"/>`;
  srand(7+x0);for(let k=0;k<26;k++)s+=`<ellipse cx="${x0+rnd()*(x1-x0)}" cy="${GY+50+rnd()*900}" rx="${4+rnd()*9}" ry="${3+rnd()*5}" fill="#000" opacity=".07"/>`;
  if(hard>0){const col=mix('#8E6B4D','#5E4433',dark);
    s+=`<g opacity="${hard}"><rect x="${x0}" y="${HARD}" width="${x1-x0}" height="90" fill="${col}"/>`;
    for(let x=x0;x<x1;x+=36)s+=`<line x1="${x}" y1="${HARD+90}" x2="${x+60}" y2="${HARD}" stroke="#000" stroke-opacity=".18" stroke-width="5"/>`;
    s+=`</g>`}
  return s;
}
function rod(x,tip,shake=0){return `<g transform="translate(${shake},0)"><line x1="${x}" y1="${tip-400}" x2="${x}" y2="${tip}" stroke="#5B6064" stroke-width="16" stroke-linecap="round"/><line x1="${x-60}" y1="${tip-400}" x2="${x+60}" y2="${tip-400}" stroke="#5B6064" stroke-width="18" stroke-linecap="round"/></g>`}
function fist(x,y){return `<g transform="translate(${x},${y})"><rect x="-60" y="-40" width="120" height="80" rx="34" fill="${C.skin}" stroke="${C.ink}" stroke-width="5"/><rect x="-40" y="-90" width="80" height="60" fill="${C.shirt}" stroke="${C.ink}" stroke-width="5"/></g>`}

window.SCENES=[
 // S0 · gancho: ¿su tierra está dura por dentro? + reloj de 5 s
 {a:0,b:ST[1]+.45,draw(t){
   let s=sky(), w=landscape(t);
   w+=farmer({x:420,y:1310,s:1.05,t,arm:lerp(10,40,io(P(t,.4,1))),arm2:-20,face:t>1.6?'annoyed':'neutral',lookX:-3});
   w+=`<line x1="470" y1="1100" x2="520" y2="1300" stroke="#5B6064" stroke-width="10" stroke-linecap="round" opacity="${P(t,.4,.7)}"/>`;
   s+=WORLD(w,1.38);
   // reloj que cuenta 5→1
   const tc=P(t,.6,ST[0]+DURS[0]), n=Math.max(1,5-Math.floor(tc*5)), L=2*Math.PI*90;
   s+=g(`<circle r="110" fill="${C.paper}" stroke="${C.ink}" stroke-width="7"/><circle r="90" fill="none" stroke="${C.acc}" stroke-width="22" stroke-dasharray="${L}" stroke-dashoffset="${L*tc}" transform="rotate(-90)"/>
     <text y="28" font-family="Fugaz" font-size="88" fill="${C.ink}" text-anchor="middle">${n}s</text>`,`translate(820,720) scale(${back(P(t,.5,.9))}) rotate(${Math.sin(t*8)*3})`);
   s+=textBlock([`¿Su tierra está`,`dura por dentro?`],540,300,92,.1,t);
   s+=stamp(`PRUEBA DE 5 SEGUNDOS`,500,1000-380,ST[0]+DURS[0]*.6,t,{size:50,rot:-4,col:C.roble});
   return s;}},

 // S1 · coja una varilla y empújela con la mano
 {a:ST[1],b:ST[2]+.45,draw(t){
   const t0=ST[1];
   let s=`<rect width="1080" height="1920" fill="${C.sky}"/>`+ground(t,{hard:0});
   const tip=lerp(GY-40,GY+130,io(P(t,t0+DURS[1]*.45,t0+DURS[1])));
   s+=rod(540,tip)+fist(540,tip-400);
   s+=g(`<path d="M0,-60 V40 M-34,10 L0,46 L34,10" stroke="${C.red}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,`translate(720,${tip-300+Math.sin(t*8)*10})`,P(t,t0+1,t0+1.3));
   s+=pill('varilla o alambre grueso',540,1580-130,t0+.6,t,{size:34});
   s+=textBlock([`Empújela derecho,`,`con la mano`],540,260,84,t0+.1,t);
   return s;}},

 // S2 · comparación: entra suavecito vs ¡toc! capa dura
 {a:ST[2],b:ST[3]+.45,draw(t){
   const t0=ST[2], d=DURS[2];
   let s=`<rect width="1080" height="1920" fill="${C.sky}"/>`;
   s+=ground(t,{x0:0,x1:540,hard:0})+ground(t,{x0:540,x1:1080,hard:1});
   s+=`<rect x="532" y="${GY-300}" width="16" height="1400" fill="${C.paper}"/>`;
   // izquierda: entra hondo
   const tl=lerp(GY+20,HARD+330,io(P(t,t0+.3,t0+d*.4)));
   s+=rod(270,tl);
   s+=okMark(270,GY-380,t0+d*.4,t,.9);
   s+=pill('suavecito',270,GY+520,t0+d*.4,t,{bg:C.roble,fg:C.acc,size:34});
   // derecha: se frena en la capa dura y tiembla
   const toc=t0+d*.5, tr=Math.min(lerp(GY+20,HARD+330,io(P(t,t0+d*.4,t0+d*.62))),HARD+6);
   const sh=t>toc&&t<toc+.4?Math.sin(t*90)*8*(1-P(t,toc,toc+.4)):0;
   s+=rod(810,tr,sh);
   if(t>toc){srand(2);for(let k=0;k<8;k++){const p=P(t,toc,toc+.35),a=-Math.PI*(k/7);s+=`<line x1="${810+Math.cos(a)*30*p}" y1="${HARD+Math.sin(a)*30*p}" x2="${810+Math.cos(a)*70*p}" y2="${HARD+Math.sin(a)*70*p}" stroke="${C.acc}" stroke-width="7" stroke-linecap="round" opacity="${1-P(t,toc+.3,toc+.6)}"/>`}}
   s+=stamp(`¡TOC!`,810,GY-380,toc,t,{size:96,rot:7});
   s+=pill('CAPA DURA',810,HARD+170,toc+.5,t,{bg:C.red,fg:C.paper,size:34});
   s+=textBlock([`¿Entra o se frena?`],540,280,84,t0+.1,t);
   return s;}},

 // S3 · las raíces se doblan y el agua se encharca
 {a:ST[3],b:ST[4]+.45,draw(t){
   const t0=ST[3], d=DURS[3];
   let s=`<rect width="1080" height="1920" fill="${C.sky}"/>`+ground(t,{hard:1});
   const gr=io(P(t,t0+.2,t0+d*.55));
   [220,540,860].forEach((x,i)=>{
     const down=Math.min(1,gr*1.6), side=P(gr,.62,1);
     let p=`M${x},${GY} L${x},${lerp(GY,HARD-10,down)}`;
     if(side>0)p+=` Q${x},${HARD-6} ${x+(i%2?-1:1)*20},${HARD-8} L${x+(i%2?-1:1)*lerp(20,160,side)},${HARD-12}`;
     s+=`<path d="${p}" stroke="${C.root}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
     s+=weed(x,GY,.7,P(t,t0+d*.5,t0+d)*.4,i+5,t,1.2)});
   // charco arriba
   const pud=out(P(t,t0+d*.55,t0+d+.3));
   s+=`<ellipse cx="540" cy="${GY+4}" rx="${380*pud}" ry="${26*pud}" fill="#9CC5D9" opacity=".9"/>`;
   if(pud>0){for(let k=0;k<3;k++){const v=((t*.8+k/3)%1);s+=`<ellipse cx="${400+k*130}" cy="${GY+4}" rx="${20+v*50}" ry="${4+v*8}" fill="none" stroke="#FFF" stroke-width="3" opacity="${(1-v)*pud}"/>`}}
   s+=pill('raíces dobladas',300,HARD+170,t0+d*.4,t,{size:32});
   s+=pill('charco',800,GY-90,t0+d*.62,t,{bg:'#4F7C93',size:32});
   s+=textBlock([`Las raíces`,`no pueden bajar`],540,260,88,t0+.1,t);
   return s;}},

 // S4 · quién hace la capa: pisoteo, ganado, maquinaria
 {a:ST[4],b:ST[5]+.45,draw(t){
   const t0=ST[4];
   let s=`<rect width="1080" height="1920" fill="${C.sky}"/>`;
   const steps=[t0+.5,t0+1.3,t0+2.1], dark=P(t,t0+.5,t0+2.5);
   s+=ground(t,{hard:1,dark});
   const ICON=[
     `<path d="M-40,-90 h50 v80 h50 q30,0 30,30 v20 h-130Z" fill="${C.ink}"/>`,                                   // bota
     `<ellipse cx="-22" cy="0" rx="20" ry="34" fill="${C.ink}"/><ellipse cx="22" cy="0" rx="20" ry="34" fill="${C.ink}"/>`, // pezuña
     `<circle r="70" fill="${C.ink}"/><circle r="30" fill="${C.paper2}"/>${[0,1,2,3,4,5,6,7].map(k=>`<rect x="-10" y="-80" width="20" height="22" fill="${C.ink}" transform="rotate(${k*45})"/>`).join('')}` // llanta
   ];
   ['pisoteo','ganado','maquinaria'].forEach((lab,i)=>{const x=[220,540,860][i];const p=P(t,steps[i]-.3,steps[i]);if(p<=0)return;
     const y=lerp(500,GY-90,io(p));const squash=t>steps[i]&&t<steps[i]+.25?.85:1;
     s+=g(ICON[i],`translate(${x},${y}) scale(${1.1},${1.1*squash})`);
     s+=pill(lab,x,GY-260,steps[i],t,{size:34});
     if(t>steps[i])s+=g(`<path d="M0,0 V70 M-24,46 L0,72 L24,46" stroke="${C.red}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,`translate(${x},${GY+60})`,1-P(t,steps[i]+.6,steps[i]+1))});
   s+=textBlock([`¿Quién hace`,`esa capa?`],540,260,90,t0+.1,t);
   return s;}},

 // S5 · pregunta + firma
 {a:ST[5],b:DUR,draw(t){
   const t0=ST[5];
   let s=sky(), w=landscape(t,60);
   w+=farmer({x:300,y:1310,s:1,t,arm:lerp(10,-150,io(P(t,t0+.3,t0+.9)))+Math.sin(t*9)*8,arm2:15,face:'happy',lookX:4});
   s+=WORLD(w,1.3);
   s+=askCard(t,t0,'¿Su varilla entró','o se frenó?',['Entró ✓','Se frenó ✗']);
   s+=endCard(t,'Haga la prueba hoy y guarde este video.');
   return s;}}
];
