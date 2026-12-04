/* viral-01 · «3 errores que hacen que la fumigada se pierda» (formato conteo 3-2-1, sin venta).
   Usa el kit (motor/kit.js). ST[i] = inicio de la línea i de voz. */

// ---------- piezas propias de este video ----------
// número gigante que cae, rebota y luego se va a la esquina como insignia
function badge(n,t0,t,col){
  const drop=back(P(t,t0,t0+.45)), park=io(P(t,t0+1.1,t0+1.6));
  const x=lerp(540,150,park), y=lerp(760,330,park), sc=lerp(lerp(3.2,1.9,drop),.78,park);
  const rot=lerp(-14,0,drop)+Math.sin(t*3)*2*(1-park);
  return g(`<circle r="110" fill="${col}"/><circle r="110" fill="none" stroke="${C.ink}" stroke-width="8"/>
    <text y="-58" font-family="Inter" font-weight="900" font-size="26" letter-spacing="4" fill="${C.paper}" text-anchor="middle">ERROR</text>
    <text y="62" font-family="Fugaz" font-size="150" fill="${C.paper}" text-anchor="middle">${n}</text>`,
    `translate(${x},${y}) scale(${sc}) rotate(${rot})`,P(t,t0,t0+.12));
}
// sello rojo que cae de golpe
function stamp(txt,x,y,t0,t,{col=C.red,rot=-8,size=64}={}){
  const p=P(t,t0,t0+.22); if(p<=0)return '';
  const sc=lerp(1.9,1,out(p)), w=txt.length*size*.62+70;
  return g(`<rect x="${-w/2}" y="${-size*.85}" width="${w}" height="${size*1.6}" rx="14" fill="${C.paper}" fill-opacity=".9" stroke="${col}" stroke-width="9"/>
    <text y="${size*.36}" font-family="Fugaz" font-size="${size}" fill="${col}" text-anchor="middle">${txt}</text>`,
    `translate(${x},${y}) rotate(${rot}) scale(${sc})`,out(p));
}
function okMark(x,y,t0,t,s=1){const p=back(P(t,t0,t0+.35));if(p<=0)return '';
  return g(`<circle r="62" fill="${C.roble}"/><path d="M-28,2 l20,22 l38,-44" stroke="${C.acc}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,`translate(${x},${y}) scale(${p*s})`)}
// hoja grande con gotas de mezcla
function leaf(x,y,s,rot){return g(`<path d="M0,0 C120,-95 300,-80 400,0 C300,80 120,95 0,0Z" fill="${C.leaf}" stroke="${C.leaf2}" stroke-width="5"/>
  <path d="M0,0 C140,-6 280,-4 400,0" stroke="${C.leaf2}" stroke-width="6" fill="none"/>
  ${[80,150,220,290].map(k=>`<path d="M${k},-2 q30,-26 60,-40 M${k},2 q30,26 60,40" stroke="${C.leaf2}" stroke-width="3" fill="none" opacity=".7"/>`).join('')}`,
  `translate(${x},${y}) scale(${s}) rotate(${rot})`)}
function cloud(x,y,s,dark){return g(`<g fill="${mix('#C9C3B6','#6F7470',dark)}"><circle cx="-120" cy="20" r="80"/><circle cx="-20" cy="-30" r="110"/><circle cx="110" cy="10" r="90"/><rect x="-200" y="20" width="400" height="80" rx="40"/></g>`,`translate(${x},${y}) scale(${s})`)}
function glass(x,y,water,fill,t){ // vaso: water 0..1
  const h=380,w=260,top=y-h, lvl=y-20-(h-40)*water;
  return `<path d="M${x-w/2},${top} L${x-w/2+24},${y} L${x+w/2-24},${y} L${x+w/2},${top}" fill="#FFFFFF" fill-opacity=".35"/>
   <clipPath id="gl${x}"><path d="M${x-w/2},${top} L${x-w/2+24},${y} L${x+w/2-24},${y} L${x+w/2},${top}Z"/></clipPath>
   <g clip-path="url(#gl${x})"><path d="M${x-w},${lvl+Math.sin(t*4)*4} Q${x},${lvl-10} ${x+w},${lvl+Math.cos(t*4)*4} V${y+10} H${x-w}Z" fill="${fill}"/></g>
   <path d="M${x-w/2},${top} L${x-w/2+24},${y} L${x+w/2-24},${y} L${x+w/2},${top}" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`;
}
function jug(x,y,s,rot){return g(`<rect x="-70" y="-120" width="140" height="190" rx="26" fill="#F7F4EE" stroke="${C.ink}" stroke-width="6"/>
  <rect x="-28" y="-160" width="56" height="44" rx="8" fill="${C.ink}"/><path d="M70,-80 q40,0 40,40 q0,40 -40,40" fill="none" stroke="${C.ink}" stroke-width="10"/>
  <rect x="-52" y="-50" width="104" height="70" rx="8" fill="${C.paper2}"/>`,`translate(${x},${y}) rotate(${rot}) scale(${s})`)}

const RIGHT=[620,330]; // centro del título cuando la insignia está en la esquina

window.SCENES=[
 // S0 · gancho: fumigó y la maleza sigue verde
 {a:0,b:ST[1]+.45,draw(t){
   let s=sky(), w=landscape(t);
   const XS=[230,330,430,530,630,730,830];
   XS.forEach((x,i)=>w+=weed(x,1300,1.05+Math.sin(i*1.7)*.12,0,i+7,t,1.15));
   // la nube de fumigada pasa de izquierda a derecha
   const sp=P(t,.2,2.1);
   if(sp>0&&sp<1){srand(3);for(let k=0;k<140;k++){const u=rnd(),v=(rnd()+t*1.3)%1,x=lerp(100,980,sp)+(u-.5)*220;
     w+=`<circle cx="${x+v*30}" cy="${lerp(1000,1290,v)}" r="${2+rnd()*3}" fill="#9CC5D9" opacity="${.85-v*.5}"/>`}}
   // pasa el tiempo… y nada
   if(t>2.2){const d=Math.min(5,1+Math.floor(P(t,2.2,3.4)*5));
     w+=g(`<rect x="-95" y="-42" width="190" height="84" rx="42" fill="${C.ink}"/><text y="16" font-family="Fugaz" font-size="46" fill="${C.paper}" text-anchor="middle">día ${d}</text>`,`translate(760,960) scale(${back(P(t,2.2,2.5))})`,1-P(t,ST[0]+DURS[0]-1.9,ST[0]+DURS[0]-1.6))}
   s+=WORLD(w,1.4);
   s+=textBlock([`¿Fumigó y la maleza`,`siguió verde?`],540,300,88,.1,t);
   s+=stamp(`¿Y NADA?`,540,690,2.9,t,{size:96,rot:-6});
   // los tres errores como fichas
   if(t>ST[0]+DURS[0]-1.6){['3','2','1'].forEach((n,i)=>{const p=back(P(t,ST[0]+DURS[0]-1.6+i*.18,ST[0]+DURS[0]-1.25+i*.18));
     s+=g(`<circle r="64" fill="${C.red}"/><text y="30" font-family="Fugaz" font-size="84" fill="${C.paper}" text-anchor="middle">${n}</text>`,`translate(${330+i*210},880) scale(${p})`)})}
   return s;}},

 // S1 · error 3: fumigar con el aguacero encima
 {a:ST[1],b:ST[2]+.45,draw(t){
   const t0=ST[1];
   let s=`<rect width="1080" height="1920" fill="${mix(C.sky,'#CFCBC0',P(t,t0+.8,t0+2))}"/>`;
   const dark=io(P(t,t0+.6,t0+1.8));
   s+=cloud(lerp(-200,560,io(P(t,t0+.3,t0+1.4))),640,1.25,dark);
   s+=cloud(lerp(1300,860,io(P(t,t0+.5,t0+1.6))),600,.9,dark);
   // lluvia
   const rain=P(t,t0+1.6,t0+2.2);
   if(rain>0){srand(9);for(let k=0;k<70;k++){const x=rnd()*1080,v=(rnd()+t*1.8)%1;s+=`<path d="M${x},${700+v*900} l-10,40" stroke="#7FA3B8" stroke-width="5" stroke-linecap="round" opacity="${rain*.8}"/>`}}
   // hoja con gotas de mezcla que se escurren
   s+=leaf(220,1150,1.55,-8);
   const wash=io(P(t,t0+2.2,t0+4.2));
   [[300,1120],[380,1150],[470,1110],[560,1140],[640,1120],[720,1130]].forEach(([x,y],i)=>{
     const p=clamp(wash*1.4-i*.08); const yy=y+p*p*520, xx=x+p*70;
     s+=`<ellipse cx="${xx}" cy="${yy}" rx="16" ry="${20+p*8}" fill="${C.acc}" stroke="${C.roble}" stroke-width="3" opacity="${1-P(p,.7,1)}"/>`});
   s+=g(`<rect x="-150" y="-34" width="300" height="68" rx="34" fill="${C.ink}"/><text y="12" font-family="Inter" font-weight="800" font-size="30" fill="${C.acc}" text-anchor="middle">LA MEZCLA</text>`,`translate(780,1000) scale(${back(P(t,t0+1.2,t0+1.5))})`,1-P(t,t0+2.4,t0+2.8));
   s+=stamp(`SE LAVA`,700,1360,t0+DURS[1]*.62,t,{size:90});
   s+=badge(3,t0,t,C.red);
   if(t>t0+1.3)s+=textBlock([`Fumigar con el`,`aguacero encima`],RIGHT[0],290,74,t0+1.3,t);
   return s;}},

 // S2 · error 2: agua sucia de caño
 {a:ST[2],b:ST[3]+.45,draw(t){
   const t0=ST[2], d=DURS[2];
   let s=`<rect width="1080" height="1920" fill="${C.paper}"/>`;
   // vaso sucio (izquierda) y, al final, vaso limpio (derecha)
   const slide=io(P(t,t0+d*.72,t0+d*.72+.5));
   const gx=lerp(540,300,slide);
   s+=glass(gx,1300,.78,'#9B7650',t);
   // partículas de barro
   srand(5);for(let k=0;k<26;k++){const px=gx+(rnd()-.5)*190,py=1000+rnd()*270+Math.sin(t*2+k)*8;s+=`<circle cx="${px}" cy="${py}" r="${5+rnd()*7}" fill="#6E5034" opacity=".8"/>`}
   // gotas de mezcla que caen y se pegan al barro (se apagan)
   const drop=P(t,t0+1.0,t0+3.2);
   srand(8);for(let k=0;k<8;k++){const p=P(drop,k*.08,k*.08+.4);if(p<=0)continue;const px=gx+(rnd()-.5)*150,py=lerp(760,1070+rnd()*160,io(p));
     s+=`<circle cx="${px}" cy="${py}" r="14" fill="${mix(C.acc,'#6E5034',P(p,.6,1))}" stroke="${C.roble}" stroke-width="3" opacity="${1-P(p,.85,1)*.5}"/>`}
   if(t>t0+2.2){s+=g(`<rect x="-170" y="-34" width="340" height="68" rx="34" fill="${C.ink}"/><text y="12" font-family="Inter" font-weight="800" font-size="30" fill="${C.paper}" text-anchor="middle">EL BARRO LA AMARRA</text>`,`translate(${gx},780) scale(${back(P(t,t0+2.2,t0+2.6))})`,1-slide)}
   s+=stamp(`SIN FUERZA`,gx,1000,t0+d*.5,t,{size:72,rot:6});
   if(slide>0){s+=g(glass(780,1300,.8,'#BFD9E4',t),'',slide);s+=okMark(780,820,t0+d*.72+.35,t);
     s+=g(`<text font-family="Fugaz" font-size="56" fill="${C.roble}" text-anchor="middle">agua limpia</text>`,`translate(780,1400)`,P(t,t0+d*.72+.4,t0+d*.72+.7))}
   s+=badge(2,t0,t,C.red);
   if(t>t0+1.3)s+=textBlock([`Preparar con`,`agua de caño`],RIGHT[0],290,74,t0+1.3,t);
   return s;}},

 // S3 · error 1: echarle al ojo (líneas 3 y 4)
 {a:ST[3],b:ST[5]+.45,draw(t){
   const t0=ST[3], d=DURS[3], t4=ST[4];
   let s=`<rect width="1080" height="1920" fill="${C.paper}"/>`;
   if(t<t4){
     // A · al ojo: chorro sin medir
     const phaseB=P(t,t0+d*.42,t0+d*.42+.3);
     if(phaseB<1){const op=1-phaseB;
       s+=g(`${jug(400,900,1.3,lerp(0,-115,io(P(t,t0+.5,t0+1.1))))}
         <path d="M${300},${960} q-20,200 -10,${380}" stroke="${C.acc}" stroke-width="${18+Math.sin(t*20)*3}" fill="none" stroke-linecap="round" opacity="${P(t,t0+1.0,t0+1.2)}"/>`,'',op);
       // ojo tachado
       const e=back(P(t,t0+1.4,t0+1.8));
       s+=g(`<path d="M-90,0 Q0,-70 90,0 Q0,70 -90,0Z" fill="#FFF" stroke="${C.ink}" stroke-width="8"/><circle r="28" fill="${C.ink}"/><line x1="-100" y1="70" x2="100" y2="-70" stroke="${C.red}" stroke-width="16" stroke-linecap="round"/>`,`translate(780,880) scale(${e*1.3})`,op);
       s+=stamp(`AL OJO`,700,1180,t0+1.9,t,{size:88,rot:-7});}
     // B · agite, mida, etiqueta
     if(phaseB>0){const tb=t0+d*.42;
       const shake=t<tb+1.1?Math.sin(t*40)*14*P(t,tb+.1,tb+.3):0;
       s+=g(`${jug(300,1100,1.25,shake)}`,'',phaseB);
       if(t>tb+.1&&t<tb+1.2)s+=g(`<path d="M-40,-20 q-20,20 0,40 M40,-20 q20,20 0,40" stroke="${C.ink}" stroke-width="6" fill="none"/>`,`translate(300,1000) scale(${1.6+Math.sin(t*30)*.1})`);
       // vaso medidor que se llena hasta la línea
       const fill=io(P(t,tb+1.2,tb+2.4));
       s+=g(glass(760,1300,.62*fill,C.acc,t)+`<line x1="660" y1="${1300-20-(340)*.62}" x2="860" y2="${1300-20-(340)*.62}" stroke="${C.red}" stroke-width="6" stroke-dasharray="14 8"/>`,'',phaseB);
       s+=okMark(760,820,tb+2.4,t);
       ['agite','mida','etiqueta'].forEach((w,i)=>{const p=back(P(t,tb+.2+i*.9,tb+.55+i*.9));
         s+=g(`<rect x="-120" y="-36" width="240" height="72" rx="36" fill="${C.ink}"/><text y="12" font-family="Inter" font-weight="800" font-size="32" fill="${C.paper}" text-anchor="middle">${i+1}. ${w}</text>`,`translate(${[300,540,780][i]},700) scale(${p})`)});}
     s+=badge(1,t0,t,C.roble);
     if(t>t0+1.3)s+=textBlock([`Echarle`,`al ojo`],RIGHT[0],290,84,t0+1.3,t);
   } else {
     // C · con menos de la cuenta: la maleza se dobla… y se vuelve a parar
     let w=landscape(t,30);
     const wilt=io(P(t,t4+.3,t4+1.6)), back2=spring(P(t,t4+2.0,t4+3.4));
     const dry=clamp(wilt*.6-back2*.6);
     w+=weed(540,1300,1.5,dry,4,t,2.0);
     s=sky()+WORLD(w,1.45);
     const day=t<t4+2?1:Math.min(7,1+Math.floor(P(t,t4+2,t4+3.2)*6));
     s+=g(`<rect x="-110" y="-46" width="220" height="92" rx="46" fill="${C.ink}"/><text y="18" font-family="Fugaz" font-size="52" fill="${C.paper}" text-anchor="middle">día ${day}</text>`,`translate(820,760) scale(${back(P(t,t4+.2,t4+.5))})`);
     s+=textBlock([`Se aguanta…`],540,300,90,t4+.1,t);
     if(t>t4+2)s+=textBlock([`y se vuelve a parar`],540,420,72,t4+2,t,{color:C.red});
     if(t>t4+2.2)s+=g(`<path d="M0,60 V-60 M-40,-20 L0,-60 L40,-20" stroke="${C.red}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,`translate(250,900) scale(${back(P(t,t4+2.2,t4+2.6))})`);
   }
   return s;}},

 // S4 · pregunta a la comunidad + firma
 {a:ST[5],b:DUR,draw(t){
   const t0=ST[5];
   let s=sky(), w=landscape(t,60);
   w+=farmer({x:300,y:1310,s:1,t,arm:lerp(10,-150,io(P(t,t0+.3,t0+.9)))+Math.sin(t*9)*8,arm2:15,face:'happy',lookX:4});
   s+=WORLD(w,1.3);
   const q=back(P(t,t0+.2,t0+.6));
   s+=g(`<path d="M-320,-120 h640 a40,40 0 0 1 40,40 v160 a40,40 0 0 1 -40,40 h-460 l-70,70 l10,-70 h-120 a40,40 0 0 1 -40,-40 v-160 a40,40 0 0 1 40,-40Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/>
     <text y="-10" font-family="Fugaz" font-size="60" fill="${C.ink}" text-anchor="middle">¿Cuál le ha pasado</text><text y="64" font-family="Fugaz" font-size="60" fill="${C.roble}" text-anchor="middle">a usted?</text>`,`translate(540,460) scale(${q})`);
   ['3','2','1'].forEach((n,i)=>{const p=back(P(t,t0+1.0+i*.4,t0+1.35+i*.4));const bob=Math.sin(t*5+i)*8;
     s+=g(`<circle r="80" fill="${i==2?C.roble:C.red}"/><circle r="80" fill="none" stroke="${C.ink}" stroke-width="7"/><text y="38" font-family="Fugaz" font-size="110" fill="${C.paper}" text-anchor="middle">${n}</text>`,`translate(${340+i*200},${790+bob}) scale(${p})`)});
   if(t>END){const a=P(t,END,END+.45);s+=`<rect width="1080" height="1920" fill="${C.paper}" opacity="${a}"/>`;
     const r=out(P(t,END+.2,END+.7));
     s+=g(`<image href="${ASSET}logo_dark.png" x="-280" y="-173" width="560"/>`,`translate(540,${800+(1-r)*30}) scale(${.92+.08*r})`,r);
     s+=textBlock([`EDUCA`],540,1080,64,END+.5,t,{color:C.roble});
     s+=textBlock([`Guarde este video para la próxima fumigada.`],540,1260,40,END+.9,t);}
   return s;}}
];
