/* Motor Toro Verde Educa · kit de animación (paleta, easing, personajes, escenario, subtítulos, transiciones).
   No lleva nada de un video concreto: cada proyecto define window.SCENES y window.SUBS. */
// ---------- 1. Paleta (apagada, un solo acento) ----------
const C = {
  paper:'#F2ECE1', paper2:'#E6DDCD', ink:'#1F2A27', roble:'#0E3B36', acc:'#B9D63F',
  sky:'#E9E2D3', hill1:'#C9CFAE', hill2:'#AFBB92', hill3:'#93A57C',
  soil1:'#C7A07A', soil2:'#A8825E', soil3:'#7C5D43', root:'#E8D3B4',
  leaf:'#7FA36A', leaf2:'#5D8650', dry:'#CDB57C', dry2:'#9C8255',
  skin:'#D7A27A', shirt:'#6E8DAA', pants:'#6B5545', hat:'#F4EFE6', vest:'#2F5A4F',
  red:'#B9533F', moto:'#C0533A'
};

// ---------- 2. Utilidades de animación ----------
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const P=(t,a,b)=>clamp((t-a)/(b-a));                  // progreso 0..1
const io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;       // ease in-out
const out=t=>1-Math.pow(1-t,3);                         // ease out
const back=t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}; // rebote suave
const spring=(t)=>t<=0?0:1-Math.exp(-6*t)*Math.cos(10*t);
function mix(a,b,t){const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const x=p(a),y=p(b);
  return '#'+x.map((v,i)=>Math.round(lerp(v,y[i],clamp(t))).toString(16).padStart(2,'0')).join('')}
let _s=1;const srand=s=>{_s=s};const rnd=()=>{_s=(_s*16807)%2147483647;return (_s-1)/2147483646};
const g=(inner,tr='',op=1,extra='')=>`<g transform="${tr}" opacity="${op}" ${extra}>${inner}</g>`;
const amp=t=>(window.AMP[Math.round(t*30)]||0);

// Tiempos de la voz (cada línea) — vienen de durs.json
// Línea de tiempo: cada línea de voz empieza tras la anterior (+GAP). Viene de timeline.js (prep.py).
const DURS=window.DURS, GAP=.35, ST=[]; {let s=.4;for(const d of DURS){ST.push(s);s+=d+GAP}}
const NL=DURS.length, END=ST[NL-1]+DURS[NL-1]+.3, DUR=Math.min(40,END+2.6); window.DURATION=DUR;

// ---------- 3. Componentes ----------
function weed(x,y,h,dry,seed,t,scale=1){
  srand(seed);let s='';const n=6+Math.floor(rnd()*3);
  const col=mix(C.leaf,C.dry,dry), col2=mix(C.leaf2,C.dry2,dry);
  for(let k=0;k<n;k++){
    const dx=(rnd()-.5)*46*scale, L=(70+rnd()*90)*scale*h, bend=(rnd()-.5)*70*scale;
    const sway=Math.sin(t*2.1+k+seed)*5*(1-dry)*h; const droop=dry*L*.55;
    const bx=x+dx, tx=bx+bend*(1+dry*1.6)+sway, ty=y-L+droop, w=(6+rnd()*5)*scale;
    if(L<1)continue;
    s+=`<path d="M${bx-w/2},${y} Q${bx+bend*.3-w},${y-L*.55} ${tx},${ty} Q${bx+bend*.3+w},${y-L*.55} ${bx+w/2},${y}Z" fill="${k%2?col:col2}"/>`;
  }
  return s;
}
function roots(x,y,seed,glow,scale=1){
  srand(seed+99);let s='';const col=mix(C.root,C.acc,glow);
  for(let k=0;k<6;k++){const dx=(rnd()-.5)*60*scale,L=(90+rnd()*170)*scale,b=(rnd()-.5)*90*scale;
    s+=`<path d="M${x+dx*.2},${y} q${b*.3},${L*.5} ${dx+b},${L}" stroke="${col}" stroke-width="${(5+glow*3)*scale}" fill="none" stroke-linecap="round"/>`;
    for(let j=0;j<2;j++){const f=.35+rnd()*.5,px=x+dx*.2+(dx+b)*f*.9,py=y+L*f,dl=(20+rnd()*30)*scale,dir=rnd()<.5?-1:1;
      s+=`<path d="M${px},${py} q${dir*dl*.6},${dl*.2} ${dir*dl},${dl*.8}" stroke="${col}" stroke-width="${3*scale}" fill="none" stroke-linecap="round"/>`;}
  }
  return s;
}
function coffee(x,y,t,s=1,happy=0){
  let o=`<path d="M${x-6*s},${y} L${x-4*s},${y-210*s} L${x+4*s},${y-210*s} L${x+7*s},${y}Z" fill="#6E5038"/>`;
  [[0,-230,48],[-58,-190,42],[58,-186,42],[-76,-130,42],[76,-130,42],[-46,-78,38],[46,-78,38],[0,-160,50],[0,-100,44]].forEach(([dx,dy,r],i)=>{
    const sw=Math.sin(t*1.4+i)*2.5;o+=`<ellipse cx="${x+(dx+sw)*s}" cy="${y+dy*s}" rx="${r*s}" ry="${r*.56*s}" fill="${i%2?C.leaf2:C.leaf}" transform="rotate(${dx>0?-18:dx<0?18:0} ${x+dx*s} ${y+dy*s})"/>`});
  [[-24,-120],[20,-104],[-8,-168],[30,-160],[-36,-88]].forEach(([dx,dy])=>o+=`<circle cx="${x+dx*s}" cy="${y+dy*s}" r="${8*s}" fill="${C.red}"/>`);
  if(happy>0)o+=g(`<circle r="34" fill="${C.paper}" stroke="${C.roble}" stroke-width="5"/><path d="M-14,0 l9,10 l19,-20" stroke="${C.roble}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,`translate(${x+70*s},${y-260*s}) scale(${back(happy)})`);
  return o;
}
// Campesino paisa: sombrero aguadeño, bigote, camisa, carriel
function farmer({x,y,s=1,arm=0,arm2=0,face='neutral',t=0,walk=0,tool='none',lookX=0}){
  const blink=(Math.floor(t*10)%38===0)?.1:1, bob=walk?Math.abs(Math.sin(t*8))*-8:Math.sin(t*2)*2;
  const leg=walk?Math.sin(t*8)*18:0;
  let b=`<ellipse cx="0" cy="4" rx="70" ry="12" fill="#000" opacity=".12"/>`;
  b+=`<path d="M-26,-150 L${-30+leg},0 L${-12+leg},0 L-4,-120 L4,-120 L${12-leg},0 L${30-leg},0 L26,-150Z" fill="${C.pants}"/>`;
  b+=`<rect x="${-34+leg-4}" y="-8" width="30" height="12" rx="5" fill="#3B2E25"/><rect x="${8-leg}" y="-8" width="30" height="12" rx="5" fill="#3B2E25"/>`;
  b+=g(`<rect x="-42" y="-270" width="84" height="128" rx="30" fill="${C.shirt}"/><path d="M-36,-250 L30,-160" stroke="#8B5A2B" stroke-width="7"/><rect x="18" y="-170" width="34" height="30" rx="6" fill="#8B5A2B"/>`,`translate(0,${bob})`);
  // brazo trasero y delantero (con herramienta)
  const armSvg=(ang,toolSvg)=>g(`<rect x="-10" y="0" width="20" height="96" rx="10" fill="${C.shirt}"/><circle cx="0" cy="100" r="13" fill="${C.skin}"/>${toolSvg}`,`translate(0,${-250+bob}) rotate(${ang})`);
  b+=armSvg(-arm2-10,'');
  let ts='';
  if(tool==='scythe')ts=`<g transform="translate(0,100) rotate(-10)"><rect x="-5" y="-150" width="10" height="290" rx="5" fill="#8B6A45"/><path d="M0,140 C-40,130 -140,150 -190,190 C-120,170 -50,168 4,160Z" fill="#C9CED1" stroke="#8E979D" stroke-width="2"/></g>`;
  if(tool==='money')ts=`<g transform="translate(0,104)"><rect x="-26" y="-12" width="52" height="30" rx="4" fill="#8FB08A" stroke="#5D7B58" stroke-width="3"/><circle cx="0" cy="3" r="7" fill="none" stroke="#5D7B58" stroke-width="3"/></g>`;
  b+=armSvg(-arm,ts);
  // cabeza
  const eyeY=-318, brow=face==='annoyed'?`<path d="M-24,-336 l14,6 M24,-336 l-14,6" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`:face==='happy'?`<path d="M-24,-334 q7,-6 14,0 M10,-334 q7,-6 14,0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`:'';
  const mouth=face==='happy'?`<path d="M-12,-292 q12,12 24,0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`:face==='annoyed'?`<path d="M-10,-288 q10,-6 20,0" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`:`<path d="M-8,-290 h16" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`;
  b+=g(`<rect x="-10" y="-286" width="20" height="22" fill="${C.skin}"/><circle cx="0" cy="-316" r="44" fill="${C.skin}"/>
    <ellipse cx="${-15+lookX}" cy="${eyeY}" rx="5" ry="${6*blink}" fill="${C.ink}"/><ellipse cx="${15+lookX}" cy="${eyeY}" rx="5" ry="${6*blink}" fill="${C.ink}"/>${brow}
    <path d="M-22,-300 q11,-9 22,0 q11,-9 22,0 q-11,8 -22,3 q-11,5 -22,-3Z" fill="#3B2E25"/>${mouth}
    <ellipse cx="0" cy="-350" rx="92" ry="17" fill="${C.hat}" stroke="#CFC6B6" stroke-width="3"/><path d="M-48,-352 q4,-58 48,-60 q44,2 48,60Z" fill="${C.hat}" stroke="#CFC6B6" stroke-width="3"/><rect x="-48" y="-372" width="96" height="14" fill="${C.ink}"/>`,`translate(0,${bob})`);
  return g(b,`translate(${x},${y}) scale(${s})`);
}
// Agrónomo narrador: gorra, chaleco, tableta; boca sincronizada con la voz
function agronomist({x,y,s=1,t,talk=0,point=0}){
  const blink=(Math.floor(t*10)%33===0)?.1:1, m=clamp(talk);
  let b=`<ellipse cx="0" cy="4" rx="60" ry="10" fill="#000" opacity=".12"/>`;
  b+=`<rect x="-34" y="-150" width="68" height="150" rx="10" fill="#4C5A5E"/><rect x="-46" y="-290" width="92" height="150" rx="32" fill="#E9E4DA"/><path d="M-46,-260 q0,-30 30,-30 h8 v150 h-38Z M46,-260 q0,-30 -30,-30 h-8 v150 h38Z" fill="${C.vest}"/>`;
  b+=g(`<rect x="-10" y="0" width="20" height="90" rx="10" fill="#E9E4DA"/><circle cx="0" cy="94" r="12" fill="#C99572"/><rect x="-30" y="80" width="54" height="70" rx="6" fill="${C.ink}" transform="rotate(10)"/>`,`translate(-40,-270) rotate(18)`);
  b+=g(`<rect x="-10" y="0" width="20" height="92" rx="10" fill="#E9E4DA"/><circle cx="0" cy="96" r="12" fill="#C99572"/>`,`translate(40,-270) rotate(${lerp(-12,-120,point)})`);
  b+=`<rect x="-10" y="-306" width="20" height="22" fill="#C99572"/><circle cx="0" cy="-336" r="42" fill="#C99572"/>
   <ellipse cx="-14" cy="-340" rx="5" ry="${6*blink}" fill="${C.ink}"/><ellipse cx="14" cy="-340" rx="5" ry="${6*blink}" fill="${C.ink}"/>
   <circle cx="-14" cy="-340" r="14" fill="none" stroke="${C.ink}" stroke-width="3"/><circle cx="14" cy="-340" r="14" fill="none" stroke="${C.ink}" stroke-width="3"/><path d="M0,-340 h0" stroke="${C.ink}" stroke-width="3"/>
   <ellipse cx="0" cy="-312" rx="${9+m*3}" ry="${2+m*9}" fill="#6B2E25"/>
   <path d="M-44,-350 q0,-46 44,-46 q44,0 44,46Z" fill="${C.vest}"/><path d="M30,-352 h46 q6,0 0,8 h-46Z" fill="${C.vest}"/>`;
  return g(b,`translate(${x},${y}) scale(${s})`);
}
const WORLD=(inner,k=1.45)=>`<g transform="translate(540,1420) scale(${k}) translate(-540,-1300)">${inner}</g>`;
function sky(){return `<rect width="1080" height="1920" fill="${C.sky}"/><circle cx="880" cy="700" r="60" fill="#F3D9A4" opacity=".9"/>`}
function furrows(){let s='';for(let k=0;k<6;k++){const y=1330+k*34+k*k*6;s+=`<path d="M-200,${y} Q540,${y-12} 1280,${y}" stroke="#B48D66" stroke-width="${3+k}" fill="none" opacity=".55"/>`}return s}
function landscape(t,cam=0){
  let s='';
  s+=`<path d="M-300,980 L0,980 C200,880 380,920 560,860 C760,800 900,880 1080,840 L1380,840 V1400 H-300Z" fill="${C.hill1}" transform="translate(${-cam*.2},0)"/>`;
  s+=`<path d="M-300,1080 L0,1080 C240,1000 420,1060 640,1000 C820,950 960,1010 1080,990 L1380,990 V1400 H-300Z" fill="${C.hill2}" transform="translate(${-cam*.4},0)"/>`;
  s+=`<rect x="-300" y="1300" width="1680" height="700" fill="${C.soil1}"/><path d="M-300,1180 C300,1150 700,1170 1380,1150 V1310 H-300Z" fill="${C.hill3}"/>`+furrows();
  return s;
}
function textBlock(lines,x,y,size,t0,t,{anchor='middle',color=C.ink,stagger=.12}={}){
  let s='';lines.forEach((ln,i)=>{const p=out(P(t,t0+i*stagger,t0+i*stagger+.45));
    s+=`<text x="${x}" y="${y+i*size*1.08+(1-p)*40}" font-family="Fugaz" font-size="${size}" fill="${color}" text-anchor="${anchor}" opacity="${p}">${ln}</text>`});return s;}
const hl=w=>`<tspan fill="${C.roble}">${w}</tspan>`;
function underline(x,y,w,t0,t){const p=io(P(t,t0,t0+.5));return `<path d="M${x},${y} q${w/2},14 ${w},0" stroke="${C.acc}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${w*1.1}" stroke-dashoffset="${w*1.1*(1-p)}"/>`}

// ---------- Subtítulos dopamínicos: 2-3 palabras grandes, cada palabra "salta" al decirse ----------
function subWord(t){ // estilo ciencia: una palabra a la vez, blanca con borde oscuro, la clave en lima
  let cur=null;for(const c of (window.CHUNKS||[]))for(const w of c.words)if(t>=w.t-.02&&t<c.t1+.15)cur=w;
  if(!cur)return '';const p=back(P(t,cur.t-.02,cur.t+.12));
  return g(`<text font-family="Oswald" font-size="${cur.k?96:84}" fill="${cur.k?'#C8F520':'#FFFFFF'}" stroke="#0B0907" stroke-width="12" paint-order="stroke" stroke-linejoin="round" text-anchor="middle">${cur.w}</text>`,`translate(540,1540) scale(${.8+.2*p})`);
}
function subtitles(t){
  if(window.ESTILO==='ciencia')return subWord(t);
  const ch=(window.CHUNKS||[]).find(c=>t>=c.t0-.04&&t<c.t1+.12); if(!ch) return '';
  const pop=back(P(t,ch.t0-.04,ch.t0+.16)); let x=0; const size=76, parts=[];
  ch.words.forEach(w=>{const on=t>=w.t-.02, k=w.k, ws=k?1.12:1; parts.push({w,on,k,ws})});
  let spans='';parts.forEach(({w,on,k})=>{const wp=on?back(P(t,w.t-.02,w.t+.14)):.0;
    spans+=`<tspan fill="${k?C.roble:C.ink}" font-size="${size*(k?1.12:1)}" opacity="${on?1:.0}" dy="0">${w.w} </tspan>`});
  const hasKey=parts.some(p=>p.k&&p.on);
  return g(`${hasKey?`<rect x="-430" y="-78" width="860" height="128" rx="24" fill="${C.acc}" opacity=".9" transform="rotate(-1.5)"/>`:`<rect x="-430" y="-78" width="860" height="128" rx="24" fill="${C.paper}" opacity=".94"/>`}
    <text y="20" font-family="Fugaz" text-anchor="middle" stroke="${C.paper}" stroke-width="0">${spans}</text>`,`translate(540,1610) scale(${.85+.15*pop})`);
}
// Golpe de cámara: un pequeño zoom en cada bloque de subtítulo (ritmo visual pegado a la voz)
function kick(t){let k=0;for(const c of (window.CHUNKS||[])){const d=t-c.t0;if(d>=0&&d<.5)k=Math.max(k,Math.exp(-d*9))}return k}
function progress(t){if(window.ESTILO==='ciencia')return `<rect x="0" y="0" width="${1080*clamp(t/END)}" height="8" fill="#C8F520" opacity=".85"/>`;return `<rect x="0" y="0" width="1080" height="10" fill="${C.paper2}"/><rect x="0" y="0" width="${1080*clamp(t/END)}" height="10" fill="${C.roble}"/>`}
// ---------- Transiciones y render ----------
function render(t){
  let s='';
  const scenes=window.SCENES; const k=kick(t), sh=k>.6?Math.sin(t*90)*3*k:0;
  s+=`<g transform="translate(${540+sh},960) scale(${1+.045*k}) translate(-540,-960)">`;
  scenes.forEach((sc,i)=>{
    if(t<sc.a||t>sc.b)return;
    const prev=scenes[i-1];let clip='';
    if(window.ESTILO==='ciencia'){const nx=scenes[i+1];if(nx&&t>=nx.a)return;s+=sc.draw(t);const f=P(t,sc.a,sc.a+.18);if(i>0&&f<1)s+=`<rect width="1080" height="1920" fill="#FFF" opacity="${.35*(1-f)}"/>`;return}
    if(prev&&t<prev.b){const r=io(P(t,sc.a,prev.b))*1250;clip=`<clipPath id="iris${i}"><circle cx="540" cy="${i===1?1300:960}" r="${r}"/></clipPath>`;
      s+=clip+`<g clip-path="url(#iris${i})">${sc.draw(t)}</g>`;}
    else s+=sc.draw(t);
  });
  // grano de papel sutil
  if(window.ESTILO==='ciencia')s+=`<radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></radialGradient><rect width="1080" height="1920" fill="url(#vig)"/>`;
  s+=`<filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="${Math.floor(t*12)%8}"/><feColorMatrix values="0 0 0 0 .4 0 0 0 0 .35 0 0 0 0 .3 0 0 0 .08 0"/></filter><rect width="1080" height="1920" filter="url(#paper)"/>`;
  s+='</g>';
  if(t<END){s+=subtitles(t);s+=progress(t);}
  document.getElementById('cv').innerHTML=s;
}


// ---------- 6. Piezas reutilizables de formatos virales ----------
// sello que cae de golpe (✗ / MENTIRA / ¡TOC!)
function stamp(txt,x,y,t0,t,{col=C.red,rot=-8,size=64}={}){
  const p=P(t,t0,t0+.22); if(p<=0)return '';
  const sc=lerp(1.9,1,out(p)), w=txt.length*size*.62+70;
  return g(`<rect x="${-w/2}" y="${-size*.85}" width="${w}" height="${size*1.6}" rx="14" fill="${C.paper}" fill-opacity=".92" stroke="${col}" stroke-width="9"/>
    <text y="${size*.36}" font-family="Fugaz" font-size="${size}" fill="${col}" text-anchor="middle">${txt}</text>`,
    `translate(${x},${y}) rotate(${rot}) scale(${sc})`,out(p));
}
function okMark(x,y,t0,t,s=1){const p=back(P(t,t0,t0+.35));if(p<=0)return '';
  return g(`<circle r="62" fill="${C.roble}"/><path d="M-28,2 l20,22 l38,-44" stroke="${C.acc}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,`translate(${x},${y}) scale(${p*s})`)}
function xMark(x,y,t0,t,s=1){const p=back(P(t,t0,t0+.35));if(p<=0)return '';
  return g(`<circle r="62" fill="${C.red}"/><path d="M-24,-24 L24,24 M24,-24 L-24,24" stroke="${C.paper}" stroke-width="14" stroke-linecap="round"/>`,`translate(${x},${y}) scale(${p*s})`)}
function cloud(x,y,s,dark=0){return g(`<g fill="${mix('#C9C3B6','#6F7470',dark)}"><circle cx="-120" cy="20" r="80"/><circle cx="-20" cy="-30" r="110"/><circle cx="110" cy="10" r="90"/><rect x="-200" y="20" width="400" height="80" rx="40"/></g>`,`translate(${x},${y}) scale(${s})`)}
function rain(t,amt,{y0=700,y1=1600,n=70,seed=9}={}){if(amt<=0)return '';srand(seed);let s='';for(let k=0;k<n;k++){const x=rnd()*1080,v=(rnd()+t*1.8)%1;s+=`<path d="M${x},${lerp(y0,y1,v)} l-10,40" stroke="#7FA3B8" stroke-width="5" stroke-linecap="round" opacity="${amt*.8}"/>`}return s}
// píldora oscura con texto (etiquetas)
function pill(txt,x,y,t0,t,{bg=C.ink,fg=C.paper,size=32,op=1}={}){const p=back(P(t,t0,t0+.35));if(p<=0)return '';const w=txt.length*size*.58+60;
  return g(`<rect x="${-w/2}" y="${-size*1.1}" width="${w}" height="${size*2.2}" rx="${size*1.1}" fill="${bg}"/><text y="${size*.36}" font-family="Inter" font-weight="800" font-size="${size}" fill="${fg}" text-anchor="middle">${txt}</text>`,`translate(${x},${y}) scale(${p})`,op)}
// llama animada
function flame(x,y,s,t,seed=1){const f=Math.sin(t*14+seed*3)*.08+1;return g(`<path d="M0,0 C-50,-20 -40,-90 0,-160 C10,-110 50,-90 40,-40 C38,-15 25,0 0,0Z" fill="#D9783F"/><path d="M0,0 C-25,-10 -20,-55 0,-95 C8,-65 25,-50 20,-25 C18,-8 12,0 0,0Z" fill="#F0C978"/>`,`translate(${x},${y}) scale(${s},${s*f})`)}
// pregunta a la comunidad con fichas de respuesta
function askCard(t,t0,l1,l2,chips){let s='';const q=back(P(t,t0+.2,t0+.6));
  s+=g(`<path d="M-330,-120 h660 a40,40 0 0 1 40,40 v160 a40,40 0 0 1 -40,40 h-470 l-70,70 l10,-70 h-130 a40,40 0 0 1 -40,-40 v-160 a40,40 0 0 1 40,-40Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/>
   <text y="-10" font-family="Fugaz" font-size="58" fill="${C.ink}" text-anchor="middle">${l1}</text><text y="62" font-family="Fugaz" font-size="58" fill="${C.roble}" text-anchor="middle">${l2}</text>`,`translate(540,460) scale(${q})`);
  chips.forEach((c,i)=>{const n=chips.length,x=n==2?[300,780][i]:640,y=n==2?760:700+i*115;s+=g(pill(c,0,0,t0+1+i*.35,t,{size:40}),`translate(${x},${y+Math.sin(t*4+i)*6})`)});
  return s}
// firma final (sin venta)
function endCard(t,msg){if(t<=END)return '';let s='';const a=P(t,END,END+.45);s+=`<rect width="1080" height="1920" fill="${C.paper}" opacity="${a}"/>`;
  const r=out(P(t,END+.2,END+.7));
  s+=g(`<image href="${ASSET}logo_dark.png" x="-280" y="-173" width="560"/>`,`translate(540,${800+(1-r)*30}) scale(${.92+.08*r})`,r);
  s+=textBlock([`EDUCA`],540,1080,64,END+.5,t,{color:C.roble});
  s+=textBlock([msg],540,1260,40,END+.9,t);return s}
// etiqueta POV arriba a la izquierda
function povTag(t){return g(`<rect x="0" y="-40" width="150" height="80" rx="18" fill="${C.ink}"/><text x="75" y="18" font-family="Fugaz" font-size="50" fill="${C.acc}" text-anchor="middle">POV</text>`,`translate(60,120)`,P(t,.05,.3))}
