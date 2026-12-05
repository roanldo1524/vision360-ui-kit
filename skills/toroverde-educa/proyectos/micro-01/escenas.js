/* micro-01 · «Los microorganismos no son abono: son un detonante» · estilo CIENCIA (oscuro, microscopio, sin voz). */
window.ESTILO='ciencia';
const K={bg:'#120E0B',bg2:'#1C1510',agg:'#2C2119',agg2:'#3B2C20',root:'#E8D6B0',rootE:'#B89A6A',cyan:'#7FE3D6',lime:'#C8F520',amber:'#F2B356',bad:'#D9634A',white:'#EFECE4',pink:'#E59AA0'};

// ---------- mundo bajo el microscopio ----------
const DEFS=`<defs><filter id="glo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>
 <radialGradient id="bgG" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="${K.bg2}"/><stop offset="1" stop-color="#070504"/></radialGradient></defs>`;
function soil(t,seed=1,drift=0){
  let s=DEFS+`<rect width="1080" height="1920" fill="url(#bgG)"/>`;
  // agregados del suelo: grumos con luz de lado (look de macro)
  srand(seed);for(let k=0;k<70;k++){const x=rnd()*1180-50,y=rnd()*1960-20,r=18+rnd()*60,a=rnd()*180,c=rnd();
    const pts=[];for(let j=0;j<7;j++){const an=j/7*Math.PI*2,rr=r*(.75+rnd()*.35);pts.push(`${(x+Math.cos(an)*rr).toFixed(1)},${(y+Math.sin(an)*rr*.8).toFixed(1)}`)}
    s+=`<polygon points="${pts.join(' ')}" fill="${c<.4?'#2E2219':c<.75?'#3A2B1F':'#4A3726'}" stroke="#0E0A07" stroke-width="3" stroke-linejoin="round"/>`;
    s+=`<ellipse cx="${x-r*.3}" cy="${y-r*.3}" rx="${r*.38}" ry="${r*.16}" fill="#FFE2B0" opacity=".08" transform="rotate(${a} ${x} ${y})"/>`;
    if(rnd()<.25)s+=`<circle cx="${x+r*.2}" cy="${y-r*.1}" r="${3+rnd()*4}" fill="#FFF" opacity=".25"/>`}
  srand(seed+50);for(let k=0;k<40;k++){const x=(rnd()*1080+t*12*(rnd()-.5)+1080)%1080,y=(rnd()*1920-t*8*rnd()+1920)%1920;s+=`<circle cx="${x}" cy="${y}" r="${1+rnd()*2.5}" fill="${K.amber}" opacity="${.15+rnd()*.25}"/>`}
  return s}
function root(path,w=34,glow=.4){return `<path d="${path}" stroke="${K.rootE}" stroke-width="${w+8}" fill="none" stroke-linecap="round"/><path d="${path}" stroke="${K.root}" stroke-width="${w}" fill="none" stroke-linecap="round" ${glow?`filter="url(#glo)"`:''}/><path d="${path}" stroke="#FFF" stroke-width="${w*.18}" fill="none" stroke-linecap="round" opacity=".35" transform="translate(-${w*.2},-${w*.2})"/>`}
function rodB(x,y,a,len=46,col=K.cyan,op=1){len*=1.6;return `<rect x="${-len/2}" y="-14" width="${len}" height="28" rx="14" fill="${col}" filter="url(#glo)" transform="translate(${x},${y}) rotate(${a})" opacity="${op}"/>`}
function vibrio(x,y,a,t,col=K.cyan){return g(`<path d="M-22,6 Q0,-16 22,6" stroke="${col}" stroke-width="16" fill="none" stroke-linecap="round" filter="url(#glo)"/><path d="M22,6 q14,${8+Math.sin(t*20)*8} 28,0 t26,0" stroke="${col}" stroke-width="3" fill="none" opacity=".7"/>`,`translate(${x},${y}) rotate(${a}) scale(1.6)`)}
// título científico (como la referencia): blanco, condensado, con borde oscuro
function sci(name,sub,t0,t){const p=out(P(t,t0,t0+.35));let s=`<text x="540" y="${300+(1-p)*30}" font-family="Oswald" font-size="104" fill="#FFF" stroke="#0B0907" stroke-width="14" paint-order="stroke" text-anchor="middle" opacity="${p}">${name}</text>`;
  if(sub)s+=`<text x="540" y="${385+(1-p)*30}" font-family="Oswald" font-size="52" fill="${K.lime}" stroke="#0B0907" stroke-width="10" paint-order="stroke" text-anchor="middle" opacity="${P(t,t0+.2,t0+.5)}">${sub}</text>`;return s}
function label(txt,x,y,t0,t,col=K.white){const p=out(P(t,t0,t0+.3));if(p<=0)return '';return `<text x="${x}" y="${y}" font-family="Oswald" font-size="44" fill="${col}" stroke="#0B0907" stroke-width="8" paint-order="stroke" text-anchor="middle" opacity="${p}">${txt}</text>`}

// raíz principal diagonal reutilizada
const MAINR='M380,560 C420,820 520,1000 560,1240 C590,1420 650,1560 700,1760';

window.SCENES=[
 // S0 · gotero que suelta microbios… y se mueren
 {a:0,b:ST[1]+.4,draw(t){
   let s=soil(t,1);
   s+=root('M540,600 C560,900 500,1150 540,1500',30,.2);
   // gotero
   const yb=lerp(-200,380,out(P(t,0,.6)));
   s+=g(`<rect x="-34" y="-180" width="68" height="150" rx="14" fill="#E6E1D6" opacity=".9"/><path d="M-34,-40 L-8,40 L8,40 L34,-40Z" fill="#CFC8BA"/><rect x="-26" y="-230" width="52" height="56" rx="10" fill="${K.bad}"/>`,`translate(720,${yb}) rotate(14)`);
   for(let k=0;k<14;k++){const p=P(t,.6+k*.16,1.5+k*.16);if(p<=0)continue;const die=P(t,1.5+k*.16,2.4+k*.16);
     s+=rodB(712+Math.sin(k*3)*90*p,lerp(430,980+k*30,io(p)),k*40+t*40,40,mix(K.cyan,'#5A5148',die),1-die*.5)}
   s+=sci('¿Microbios al suelo','así no más?',.1,t);
   if(t>ST[0]+DURS[0]*.7)s+=g(`<text font-family="Oswald" font-size="150" fill="${K.bad}" stroke="#0B0907" stroke-width="16" paint-order="stroke" text-anchor="middle">NO SIRVE</text>`,`translate(540,1180) rotate(-6) scale(${back(P(t,ST[0]+DURS[0]*.7,ST[0]+DURS[0]*.7+.3))})`);
   return s;}},

 // S1 · Bradyrhizobium: nódulos que fijan nitrógeno
 {a:ST[1],b:ST[2]+.4,draw(t){
   const t0=ST[1];let s=soil(t,2);
   s+=root(MAINR,40);
   const NOD=[[440,820],[520,1040],[575,1300],[640,1560]];
   NOD.forEach(([x,y],i)=>{const r=lerp(0,46,back(P(t,t0+.3+i*.2,t0+.8+i*.2)));const gl=.5+.5*Math.sin(t*5+i);
     s+=`<circle cx="${x+40}" cy="${y}" r="${r}" fill="${K.pink}" stroke="#B9707A" stroke-width="5" filter="url(#glo)"/><circle cx="${x+28}" cy="${y-12}" r="${r*.3}" fill="#FFF" opacity="${.25+.2*gl}"/>`;
     // bacterias entrando
     for(let k=0;k<3;k++){const p=((t-t0)*.5+k/3+i*.2)%1;s+=rodB(x+40+Math.cos(k*2+i)*160*(1-p),y+Math.sin(k*2+i)*120*(1-p),k*60+t*90,30,K.cyan,P(t,t0+.4,t0+.8))}
     // N≡N que se absorbe
     const q=((t-t0)*.4+i*.25)%1;const nx=x+40+lerp(260,0,io(q)),ny=y+lerp(-140,0,io(q));
     s+=g(`<circle cx="-10" r="11" fill="${K.lime}"/><circle cx="10" r="11" fill="${K.lime}"/><text y="-18" font-family="Oswald" font-size="26" fill="${K.lime}" text-anchor="middle">N₂</text>`,`translate(${nx},${ny})`,(1-P(q,.8,1))*P(t,t0+1,t0+1.3))});
   s+=sci('Bradyrhizobium','fríjol · soya · maní',t0,t);
   s+=label('nódulo',820,1060,t0+1.2,t,K.pink);
   return s;}},

 // S2 · Azospirillum: más pelos en la raíz
 {a:ST[2],b:ST[3]+.4,draw(t){
   const t0=ST[2];let s=soil(t,3);
   const RP='M540,520 C545,900 535,1200 540,1560';
   const hairs=io(P(t,t0+.5,t0+DURS[2]));
   srand(7);for(let k=0;k<46;k++){const y=620+k*20,side=k%2?1:-1,L=(30+rnd()*70)*hairs*(1+.6*Math.sin(k));
     s+=`<path d="M540,${y} q${side*L*.5},${-8} ${side*L},${-18+rnd()*20}" stroke="${K.root}" stroke-width="3" fill="none" opacity=".85"/>`}
   s+=root(RP,46);
   for(let k=0;k<9;k++){const a=(t-t0)*1.2+k*.7;s+=vibrio(540+Math.cos(a)*(170+k*8),900+k*70+Math.sin(a*1.3)*40,a*60,t)}
   s+=sci('Azospirillum','maíz · pastos · caña',t0,t);
   s+=label('+ pelos de raíz',800,1450,t0+1.3,t,K.lime);
   return s;}},

 // S3 · Micorrizas: red de hifas, fósforo y glomalina
 {a:ST[3],b:ST[4]+.4,draw(t){
   const t0=ST[3];let s=soil(t,4);
   s+=root('M180,480 C220,800 160,1200 220,1700',44);
   const grow=io(P(t,t0+.2,t0+DURS[3]*.6));
   // hifas ramificadas (se dibujan creciendo)
   srand(12);let hy='';for(let k=0;k<9;k++){let x=230,y=640+k*110,d=`M${x},${y}`;for(let j=0;j<7;j++){x+=110;y+=(rnd()-.5)*90;d+=` L${x},${y}`;
       hy+=`<path d="M${x},${y} l${40+rnd()*50},${(rnd()-.5)*90}" stroke="${K.white}" stroke-width="2.5" opacity="${.7*P(grow,(j+1)/8,(j+1.5)/8)}"/>`}
     hy+=`<path d="${d}" stroke="${K.white}" stroke-width="4" fill="none" opacity=".9" stroke-dasharray="1000" stroke-dashoffset="${1000*(1-grow)}"/>`}
   s+=`<g filter="url(#glo)">${hy}</g>`;
   // fósforo viajando hacia la raíz
   if(t>t0+1){for(let k=0;k<10;k++){const p=((t-t0)*.35+k/10)%1;s+=`<circle cx="${lerp(900,240,p)}" cy="${660+(k%9)*110+Math.sin(p*9)*20}" r="10" fill="${K.amber}" filter="url(#glo)"/>`}}
   // glomalina: los agregados se "pegan" (contorno dorado)
   const gl=P(t,t0+DURS[3]*.62,t0+DURS[3]+.2);
   if(gl>0){srand(31);const pts=[];for(let k=0;k<26;k++)pts.push([320+rnd()*720,560+rnd()*1150]);
     pts.forEach((a,k)=>{const b=pts[(k*7+3)%pts.length];const L=Math.hypot(a[0]-b[0],a[1]-b[1]);if(L>330)return;
       s+=`<path d="M${a[0]},${a[1]} Q${(a[0]+b[0])/2+20},${(a[1]+b[1])/2-20} ${b[0]},${b[1]}" stroke="${K.amber}" stroke-width="7" fill="none" opacity="${.75*gl}" stroke-dasharray="${L*1.2}" stroke-dashoffset="${L*1.2*(1-gl)}" filter="url(#glo)"/>`;
       s+=`<circle cx="${a[0]}" cy="${a[1]}" r="${10*gl}" fill="${K.amber}" opacity="${.8*gl}"/>`})}
   s+=sci('Micorrizas','hongos amigos de la raíz',t0,t);
   s+=label('fósforo',800,560,t0+1.1,t,K.amber);
   s+=label('glomalina = pegante',640,1720,t0+DURS[3]*.62,t,K.amber);
   return s;}},

 // S4 · Trichoderma: se enrolla y disuelve al hongo malo
 {a:ST[4],b:ST[5]+.4,draw(t){
   const t0=ST[4];let s=soil(t,5);
   const dis=P(t,t0+DURS[4]*.5,t0+DURS[4]+.2);
   // hongo patógeno (oscuro rojizo)
   s+=`<path d="M100,1000 C350,940 700,1080 980,980" stroke="#8C3B33" stroke-width="${30}" fill="none" stroke-linecap="round" stroke-dasharray="${dis>0?`${lerp(1200,8,dis)} ${lerp(0,30,dis)}`:'none'}" opacity="${1-dis*.7}"/>`;
   // Trichoderma: espiral verde que lo envuelve
   const wrap=io(P(t,t0+.3,t0+DURS[4]*.55));let d='';for(let k=0;k<=80*wrap;k++){const u=k/80,x=lerp(100,980,u),yb=1000+Math.sin(u*Math.PI*2)*-30+(u*2-1)*0;d+=(k?'L':'M')+`${x},${yb+Math.sin(u*Math.PI*18)*36}`}
   s+=`<path d="${d}" stroke="${K.lime}" stroke-width="10" fill="none" filter="url(#glo)"/>`;
   // enzimas
   if(t>t0+1){srand(3);for(let k=0;k<24;k++){const p=((t-t0)*.8+rnd())%1;const x=150+rnd()*800;s+=`<circle cx="${x}" cy="${1000+(rnd()-.5)*200*p}" r="${5}" fill="${K.lime}" opacity="${1-p}"/>`}}
   s+=sci('Trichoderma','hongo contra hongos',t0,t);
   s+=label('enzimas',300,1200,t0+1.2,t,K.lime);
   s+=label('patógeno',800,880,t0+.4,t,K.bad);
   return s;}},

 // S5 · Bacillus: esporas y escudo de defensas
 {a:ST[5],b:ST[6]+.4,draw(t){
   const t0=ST[5];let s=soil(t,6);
   s+=root('M540,520 C560,900 520,1200 540,1600',56);
   // escudo de defensas que se enciende
   const sh=P(t,t0+DURS[5]*.4,t0+DURS[5]);
   for(let k=0;k<3;k++){const v=((t-t0)*.7+k/3)%1;s+=`<ellipse cx="540" cy="1060" rx="${90+v*280}" ry="${420+v*200}" fill="none" stroke="${K.lime}" stroke-width="6" opacity="${(1-v)*sh*.8}"/>`}
   // esporas
   [[300,760],[800,880],[260,1260],[820,1380],[420,1520]].forEach(([x,y],i)=>{const p=back(P(t,t0+.2+i*.15,t0+.6+i*.15));
     s+=g(`<ellipse rx="34" ry="24" fill="none" stroke="${K.amber}" stroke-width="7" filter="url(#glo)"/><ellipse rx="18" ry="11" fill="${K.amber}"/>`,`translate(${x},${y+Math.sin(t*2+i)*10}) rotate(${i*30}) scale(${p})`)});
   s+=sci('Bacillus subtilis','esporas muy resistentes',t0,t);
   s+=label('defensas activadas',540,1700,t0+DURS[5]*.45,t,K.lime);
   return s;}},

 // S6 · Pseudomonas: le roba el hierro al patógeno
 {a:ST[6],b:ST[7]+.4,draw(t){
   const t0=ST[6];let s=soil(t,7);
   const starve=P(t,t0+DURS[6]*.45,t0+DURS[6]+.3);
   s+=`<circle cx="760" cy="1050" r="${lerp(150,70,starve)}" fill="#6B2E28" opacity="${1-starve*.5}" filter="url(#soft)"/><text x="760" y="1062" font-family="Oswald" font-size="40" fill="${K.white}" text-anchor="middle" opacity="${1-starve}">patógeno</text>`;
   // hierro: de alrededor del patógeno hacia las bacterias
   for(let k=0;k<10;k++){const p=io(P(t,t0+.6+k*.12,t0+1.8+k*.12));const a=k/10*Math.PI*2;
     const fx=lerp(760+Math.cos(a)*210,300+Math.cos(k)*80,p),fy=lerp(1050+Math.sin(a)*210,1050+Math.sin(k*2)*160,p);
     s+=`<circle cx="${fx}" cy="${fy}" r="13" fill="${K.amber}" filter="url(#glo)"/><text x="${fx}" y="${fy-20}" font-family="Oswald" font-size="22" fill="${K.amber}" text-anchor="middle">Fe</text>`}
   for(let k=0;k<6;k++)s+=rodB(300+Math.cos(k*1.1+t)*110,1050+Math.sin(k*1.7+t)*170,k*30+t*50,54,K.cyan);
   s+=sci('Pseudomonas','fluorescens',t0,t);
   s+=label('hierro',300,820,t0+.8,t,K.amber);
   return s;}},

 // S7 · sin raíces vivas ni rastrojo: se mueren en pocos días
 {a:ST[7],b:ST[8]+.4,draw(t){
   const t0=ST[7];let s=soil(t,8);
   const die=P(t,t0+.6,t0+DURS[7]+.2);
   srand(5);for(let k=0;k<40;k++){const x=100+rnd()*880,y=600+rnd()*1050,ok=rnd()>die;s+=rodB(x+Math.sin(t+k)*6,y,rnd()*180,38,ok?K.cyan:'#4A433C',ok?1:.6)}
   const day=Math.min(5,1+Math.floor(die*5));
   s+=g(`<rect x="-120" y="-56" width="240" height="112" rx="20" fill="${K.bad}"/><text y="22" font-family="Oswald" font-size="64" fill="#FFF" text-anchor="middle">día ${day}</text>`,`translate(540,1700) scale(${back(P(t,t0+.4,t0+.7))})`);
   s+=sci('Sin raíces vivas','ni rastrojo…',t0,t);
   return s;}},

 // S8 · exceso de abono químico: dejan de trabajar
 {a:ST[8],b:ST[9]+.4,draw(t){
   const t0=ST[8];let s=soil(t,9);
   s+=root(MAINR,40);
   const off=P(t,t0+DURS[8]*.4,t0+DURS[8]+.2);
   [[440,820],[520,1040],[575,1300]].forEach(([x,y])=>s+=`<circle cx="${x+40}" cy="${y}" r="44" fill="${mix(K.pink,'#5A5148',off)}" stroke="#2C2520" stroke-width="5"/>`);
   // hifas que se retraen
   for(let k=0;k<5;k++)s+=`<path d="M${600},${800+k*160} l${lerp(380,40,off)},${(k-2)*30}" stroke="${K.white}" stroke-width="3.5" opacity="${.85*(1-off)}"/>`;
   // gránulos blancos que llueven
   srand(6);for(let k=0;k<60;k++){const v=((rnd()+(t-t0)*.9)%1);s+=`<rect x="${rnd()*1080}" y="${lerp(-40,1900,v)}" width="16" height="16" rx="4" fill="#F3F1EC" opacity="${.85*P(t,t0,t0+.3)}" transform="rotate(${rnd()*90})"/>`}
   s+=sci('Exceso de abono','químico',t0,t);
   s+=label('la planta deja de asociarse',540,1700,t0+DURS[8]*.45,t,K.bad);
   return s;}},

 // S9 · no son abono, son un detonante → primero la casa (líneas 9 y 10)
 {a:ST[9],b:ST[11]+.4,draw(t){
   const t0=ST[9],t1=ST[10];let s=soil(t,10);
   if(t<t1){ // detonante: chispa que recorre una mecha y estalla en luz
     const p=P(t,t0+.2,t0+DURS[9]*.7);
     s+=`<path d="M120,1250 C400,1150 650,1350 900,1100" stroke="#B49A78" stroke-width="14" fill="none" stroke-dasharray="1400" stroke-dashoffset="${1400*p}" transform="scale(-1,1) translate(-1080,0)"/>`;
     const x=lerp(120,900,p),y=1250-Math.sin(p*Math.PI)*120;
     s+=`<circle cx="${x}" cy="${y}" r="${18+Math.sin(t*40)*6}" fill="${K.amber}" filter="url(#glo)"/>`;
     const boom=out(P(t,t0+DURS[9]*.7,t0+DURS[9]+.3));
     if(boom>0)for(let k=0;k<16;k++){const a=k/16*Math.PI*2;s+=`<line x1="${900+Math.cos(a)*40*boom}" y1="${1100+Math.sin(a)*40*boom}" x2="${900+Math.cos(a)*220*boom}" y2="${1100+Math.sin(a)*220*boom}" stroke="${k%2?K.lime:K.amber}" stroke-width="8" stroke-linecap="round" opacity="${1-P(boom,.7,1)}"/>`}
     s+=sci('No son abono:','son un DETONANTE',t0,t);
   } else { // la casa: cobertura arriba, raíces vivas, y entonces sí los microbios
     const c1=out(P(t,t1+.2,t1+.7)),c2=io(P(t,t1+.6,t1+1.6)),c3=P(t,t1+DURS[10]*.6,t1+DURS[10]);
     s+=`<rect x="0" y="${lerp(500,740,c1)}" width="1080" height="80" fill="#5D7A3E" opacity="${c1}"/>`;
     srand(2);for(let k=0;k<40;k++){const x=rnd()*1080;s+=`<ellipse cx="${x}" cy="${lerp(500,745,c1)+rnd()*60}" rx="34" ry="12" fill="${rnd()<.5?'#7F9C55':'#B8A06A'}" transform="rotate(${rnd()*60-30} ${x} 760)" opacity="${c1}"/>`}
     ['M300,820 C320,1000 260,1250 300,1600','M540,820 C560,1100 520,1350 560,1700','M780,820 C800,1000 740,1300 790,1600'].forEach((pth,i)=>s+=`<path d="${pth}" stroke="${K.root}" stroke-width="30" fill="none" stroke-linecap="round" stroke-dasharray="1100" stroke-dashoffset="${1100*(1-c2)}" filter="url(#glo)"/>`);
     if(c3>0){srand(8);for(let k=0;k<24;k++){const x=200+rnd()*680,y=900+rnd()*750;s+=rodB(x+Math.sin(t*2+k)*10,y,rnd()*180,34,k%3?K.cyan:K.lime,P(c3,k/30,k/30+.2))}}
     s+=label('cobertura',860,700,t1+.4,t,'#A8C47A');
     s+=label('raíz viva',540,1750,t1+1,t,K.root);
     s+=sci('Primero, la casa','después sí, inocule',t1,t);
   }
   return s;}},

 // S10 · pregunta + firma
 {a:ST[11],b:DUR,draw(t){
   const t0=ST[11];let s=soil(t,11);
   s+=root('M540,980 C560,1200 520,1450 540,1900',40);
   for(let k=0;k<10;k++)s+=rodB(540+Math.cos(t+k)*200,1350+Math.sin(t*1.3+k*2)*250,t*60+k*30,34,k%3?K.cyan:K.lime);
   s+=askCard(t,t0,'¿Ya usó microbios','en su finca?',['Sí, me funcionó','Todavía no']);
   s+=endCard(t,'Guarde este video antes de su próxima aplicación.');
   return s;}}
];
