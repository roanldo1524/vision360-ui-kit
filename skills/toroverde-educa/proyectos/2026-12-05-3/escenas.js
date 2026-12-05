/* 2026-12-05-3 · «¿Ganó o perdió con la cosecha?» (cuentas de la finca) · formato POV · fuera del nicho, sin venta. */

function bill(x,y,r=0,s=1,op=1){return g(`<rect x="-60" y="-32" width="120" height="64" rx="8" fill="#B9C8A0" stroke="#6E7F5A" stroke-width="4"/><circle r="18" fill="none" stroke="#6E7F5A" stroke-width="4"/><text y="10" font-family="Fugaz" font-size="28" fill="#56663F" text-anchor="middle">$</text>`,`translate(${x},${y}) rotate(${r}) scale(${s})`,op)}
function house(x,y,s){return g(`<path d="M-150,0 L0,-120 L150,0Z" fill="${C.red}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><rect x="-120" y="0" width="240" height="170" fill="${C.paper}" stroke="${C.ink}" stroke-width="7"/><rect x="-30" y="70" width="60" height="100" fill="${C.roble}"/><rect x="-100" y="40" width="50" height="50" fill="#BFD9E4" stroke="${C.ink}" stroke-width="5"/><rect x="50" y="40" width="50" height="50" fill="#BFD9E4" stroke="${C.ink}" stroke-width="5"/>`,`translate(${x},${y}) scale(${s})`)}
// cuaderno: x,y = esquina; open 0..1
function notebook(x,y,w,h,open){let s=`<rect x="${x+8}" y="${y+12}" width="${w}" height="${h*open}" rx="16" fill="#000" opacity=".12"/>`;
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${h*open}" rx="16" fill="#FBF8F1" stroke="${C.ink}" stroke-width="6"/>`;
  for(let k=1;k<12;k++){const ly=y+k*h/12;if(ly<y+h*open-10)s+=`<line x1="${x+20}" y1="${ly}" x2="${x+w-20}" y2="${ly}" stroke="#9CC5D9" stroke-width="3"/>`}
  for(let k=0;k<8;k++)s+=`<circle cx="${x+60+k*(w-120)/7}" cy="${y}" r="14" fill="none" stroke="${C.ink}" stroke-width="5"/>`;
  return s}
const NB={x:110,y:620,w:860,h:820}; const COLS=[NB.x+130,NB.x+430,NB.x+720];

window.SCENES=[
 // S0 · POV: le pagan… y la plata se va volando
 {a:0,b:ST[1]+.45,draw(t){
   let s=sky(), w=landscape(t);
   const face=t>2.4?'annoyed':'happy';
   w+=farmer({x:540,y:1310,s:1.1,t,arm:lerp(10,-60,io(P(t,.3,.9))),arm2:20,face,tool:t<2.2?'money':'none'});
   s+=WORLD(w,1.38);
   // los billetes llegan…
   for(let k=0;k<6;k++){const p=io(P(t,.2+k*.12,.9+k*.12));if(p<=0||t>2.2)continue;s+=bill(lerp(-100+k*40,520,p),lerp(500+k*30,1080,p),lerp(-40,10,p)+k*6,1.3)}
   // …y se van para todos lados
   if(t>2.2){for(let k=0;k<10;k++){const p=out(P(t,2.2+k*.05,3.4+k*.05));const a=-Math.PI*(.1+.8*(k/9));s+=bill(540+Math.cos(a)*620*p,1060+Math.sin(a)*520*p,p*360*(k%2?1:-1),1.2,1-P(p,.7,1))}}
   s+=povTag(t);
   s+=textBlock([`Vendió la cosecha…`],540,300,84,.15,t);
   s+=stamp(`¿GANÓ O PERDIÓ?`,540,520,ST[0]+DURS[0]*.68,t,{size:80,rot:-5});
   return s;}},

 // S1 · la plata entra y sale, nadie la anota
 {a:ST[1],b:ST[2]+.45,draw(t){
   const t0=ST[1];
   let s=`<rect width="1080" height="1920" fill="${C.sky}"/>`;
   s+=`<rect y="1250" width="1080" height="670" fill="${C.hill2}"/>`;
   s+=house(540,1080,1.3);
   // billetes entrando por la izquierda y saliendo por la derecha
   for(let k=0;k<5;k++){const v=((t-t0)*.55+k/5)%1;const op=P(t,t0+.3,t0+.6);
     s+=bill(lerp(-80,400,v),lerp(820,1060,v)+Math.sin(v*9)*12,v*30,1,op*(v<.92?1:0));
     const u=((t-t0)*.55+k/5+.5)%1;s+=bill(lerp(680,1160,u),lerp(1060,820,u)+Math.sin(u*9)*12,-u*30,1,op*(u>.05?1:0))}
   s+=pill('entra',220,760,t0+.9,t,{bg:C.roble,fg:C.acc});
   s+=pill('sale',860,760,t0+1.5,t,{bg:C.red,fg:C.paper});
   s+=stamp(`NADIE LA ANOTA`,540,1450,t0+DURS[1]*.78,t,{size:62,rot:-4});
   s+=textBlock([`La plata entra,`,`sale… y ya`],540,280,86,t0+.1,t);
   return s;}},

 // S2 · un cuaderno solo para la finca, 3 columnas
 {a:ST[2],b:ST[3]+.45,draw(t){
   const t0=ST[2], d=DURS[2];
   let s=`<rect width="1080" height="1920" fill="${C.paper2}"/>`;
   const op=out(P(t,t0+.3,t0+1));
   s+=notebook(NB.x,NB.y,NB.w,NB.h,op);
   ['FECHA','EN QUÉ','CUÁNTO'].forEach((h,i)=>{const p=P(t,t0+d*.55+i*.45,t0+d*.55+i*.45+.3);
     s+=g(`<text font-family="Fugaz" font-size="54" fill="${C.roble}" text-anchor="middle">${h}</text>`,`translate(${COLS[i]},${NB.y+110}) scale(${back(p)})`,p);
     if(i>0)s+=`<line x1="${COLS[i]-150}" y1="${NB.y+40}" x2="${COLS[i]-150}" y2="${NB.y+40+(NB.h-60)*P(t,t0+d*.55,t0+d*.55+.6)}" stroke="${C.red}" stroke-width="5"/>`});
   s+=g(pill('3 columnas',0,0,t0+d*.5,t,{bg:C.ink,size:36}),`translate(540,${NB.y-80})`);
   s+=textBlock([`Un cuaderno`,`solo para la finca`],540,280,84,t0+.1,t);
   return s;}},

 // S3 · anote cada gasto el mismo día
 {a:ST[3],b:ST[4]+.45,draw(t){
   const t0=ST[3], d=DURS[3];
   let s=`<rect width="1080" height="1920" fill="${C.paper2}"/>`+notebook(NB.x,NB.y,NB.w,NB.h,1);
   ['FECHA','EN QUÉ','CUÁNTO'].forEach((h,i)=>s+=`<text x="${COLS[i]}" y="${NB.y+110}" font-family="Fugaz" font-size="54" fill="${C.roble}" text-anchor="middle">${h}</text>`);
   [1,2].forEach(i=>s+=`<line x1="${COLS[i]-150}" y1="${NB.y+40}" x2="${COLS[i]-150}" y2="${NB.y+NB.h-20}" stroke="${C.red}" stroke-width="5"/>`);
   ['abono','jornal','transporte','almuerzo'].forEach((it,k)=>{const tk=t0+.9+k*.8, p=P(t,tk,tk+.3);if(p<=0)return;const y=NB.y+220+k*140;
     s+=g(`<text x="${COLS[0]}" y="${y}" font-family="Fugaz" font-size="44" fill="${C.ink}" text-anchor="middle">hoy</text>
       <text x="${COLS[1]}" y="${y}" font-family="Fugaz" font-size="44" fill="${C.ink}" text-anchor="middle">${it}</text>
       <text x="${COLS[2]-70}" y="${y}" font-family="Fugaz" font-size="44" fill="${C.ink}">$</text><path d="M${COLS[2]-30},${y+4} q40,-14 80,0 t70,-4" stroke="${C.ink}" stroke-width="5" fill="none"/>`,`translate(${(1-out(p))*60},0)`,out(p));
     s+=okMark(NB.x+NB.w-10,y-14,tk+.2,t,.5)});
   // lápiz que escribe
   const k=Math.min(3,Math.floor(P(t,t0+.9,t0+.9+3.2)*4)), py=NB.y+220+k*140;
   s+=g(`<rect x="-12" y="-150" width="24" height="150" fill="#E2B33E" stroke="${C.ink}" stroke-width="4"/><path d="M-12,0 L0,30 L12,0Z" fill="${C.skin}" stroke="${C.ink}" stroke-width="4"/>`,`translate(${COLS[1]+120+Math.sin(t*16)*14},${py-20}) rotate(25)`,P(t,t0+.8,t0+1)*(1-P(t,t0+d,t0+d+.3)));
   s+=stamp(`EL MISMO DÍA`,540,NB.y-80,t0+.2,t,{size:66,rot:-3,col:C.roble});
   s+=textBlock([`Cada gasto,`,`por pequeño que sea`],540,250,72,t0+.1,t);
   return s;}},

 // S4 · vendió − gastó = ganó
 {a:ST[4],b:ST[5]+.45,draw(t){
   const t0=ST[4], d=DURS[4];
   let s=`<rect width="1080" height="1920" fill="${C.sky}"/>`;
   const blocks=[['VENDIÓ',C.roble,C.acc,t0+.5],['GASTÓ',C.red,C.paper,t0+d*.45],['GANÓ',C.acc,C.roble,t0+d*.72]];
   blocks.forEach(([lab,bg,fg,tk],i)=>{const p=back(P(t,tk,tk+.4));if(p<=0)return;const y=760+i*250;
     const glow=i==2?(.5+.5*Math.sin(t*6))*P(t,tk+.4,tk+.8):0;
     if(glow)s+=`<rect x="${540-330}" y="${y-110}" width="660" height="220" rx="44" fill="${C.acc}" opacity="${glow*.35}"/>`;
     s+=g(`<rect x="-280" y="-80" width="560" height="160" rx="36" fill="${bg}" stroke="${C.ink}" stroke-width="6"/><text y="26" font-family="Fugaz" font-size="82" fill="${fg}" text-anchor="middle">${lab}</text>`,`translate(${540+(1-p)*(i%2?600:-600)},${y})`)});
   s+=g(`<text font-family="Fugaz" font-size="140" fill="${C.ink}" text-anchor="middle">−</text>`,`translate(150,915)`,P(t,t0+d*.45,t0+d*.45+.2));
   s+=g(`<text font-family="Fugaz" font-size="140" fill="${C.ink}" text-anchor="middle">=</text>`,`translate(150,1170)`,P(t,t0+d*.72,t0+d*.72+.2));
   if(t>t0+d*.72+.4){for(let k=0;k<8;k++){const p=out(P(t,t0+d*.72+.4+k*.05,t0+d*.72+1.2+k*.05));const a=k/8*Math.PI*2;s+=`<circle cx="${540+Math.cos(a)*380*p}" cy="${1260+Math.sin(a)*160*p}" r="14" fill="#E2C46A" opacity="${1-p}"/>`}}
   s+=textBlock([`La cuenta`,`que sí sirve`],540,300,90,t0+.1,t);
   return s;}},

 // S5 · pregunta + firma
 {a:ST[5],b:DUR,draw(t){
   const t0=ST[5];
   let s=sky(), w=landscape(t,60);
   w+=farmer({x:300,y:1310,s:1,t,arm:lerp(10,-150,io(P(t,t0+.3,t0+.9)))+Math.sin(t*9)*8,arm2:15,face:'happy',lookX:4});
   s+=WORLD(w,1.3);
   s+=askCard(t,t0,'¿Usted lleva las','cuentas de su finca?',['En cuaderno','En el celular','No llevo']);
   s+=endCard(t,'Guarde este video para la próxima cosecha.');
   return s;}}
];
