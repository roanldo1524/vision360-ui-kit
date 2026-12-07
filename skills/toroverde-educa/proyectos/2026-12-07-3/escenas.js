/* 2026-12-07-3 · «Cuide la espalda en la finca» (alzar bultos: rodillas, carga pegada, no girar, pedir ayuda) · fuera del nicho, con voz. */
// figura con postura: squat 0..1 (dobla rodillas), lean 0..1 (dobla espalda), carry: dónde va el bulto (dx desde el pecho)
function poseFig({x,y,s:sc=1,squat=0,lean=0,carry=null,twist=0,col=C.shirt,bad=false,t=0}){
  const TH=150,SH=140, hipY=-lerp(285,170,squat), hipX=-lerp(0,55,squat);
  // rodilla por IK simple (rodilla hacia adelante)
  const dx=hipX,dy=hipY,dist=Math.min(TH+SH-1,Math.hypot(dx,dy)),a=Math.atan2(dy,dx),b=Math.acos((TH*TH+dist*dist-SH*SH)/(2*TH*dist));
  const kx=Math.cos(a-b)*TH,ky=Math.sin(a-b)*TH; // desde el pie hacia la cadera
  const ang=lerp(0,72,lean)*Math.PI/180, torso=230;
  const shX=hipX+Math.sin(ang)*torso, shY=hipY-Math.cos(ang)*torso;
  const hx=shX+Math.sin(ang)*60, hy=shY-Math.cos(ang)*60;
  let box='',handX=shX+40,handY=shY+170;
  if(carry!==null){const bx=shX+carry, by=lean>.4?-40:shY+110;handX=bx-20;handY=by-20;
    box=`<rect x="${bx-70}" y="${by-60}" width="140" height="110" rx="14" fill="#E8DCC0" stroke="${C.ink}" stroke-width="6"/><text x="${bx}" y="${by+10}" font-family="Fugaz" font-size="30" fill="${C.ink}" text-anchor="middle">bulto</text>`}
  let s='';
  // espalda en rojo si la postura es mala
  s+=`<path d="M0,0 L${kx},${ky} L${hipX},${hipY}" stroke="${C.pants}" stroke-width="40" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  s+=`<line x1="${hipX}" y1="${hipY}" x2="${shX}" y2="${shY}" stroke="${col}" stroke-width="64" stroke-linecap="round"/>`;
  if(bad)s+=`<line x1="${hipX}" y1="${hipY}" x2="${shX}" y2="${shY}" stroke="${C.red}" stroke-width="18" stroke-linecap="round" opacity="${.6+.4*Math.sin(t*10)}"/>`;
  s+=`<path d="M${shX},${shY+10} L${handX},${handY}" stroke="${C.skin}" stroke-width="22" stroke-linecap="round"/>`;
  s+=box;
  s+=`<circle cx="${hx}" cy="${hy}" r="44" fill="${C.skin}"/><ellipse cx="${hx}" cy="${hy-34}" rx="70" ry="14" fill="${C.hat}" stroke="${C.ink}" stroke-width="4"/><rect x="${hx-36}" y="${hy-74}" width="72" height="40" rx="12" fill="${C.hat}" stroke="${C.ink}" stroke-width="4"/><rect x="${hx-36}" y="${hy-48}" width="72" height="10" fill="${C.ink}"/>`;
  s+=`<path d="M${hx+10},${hy+8} q12,6 22,0" stroke="${C.ink}" stroke-width="5" fill="none"/>`;
  s+=`<ellipse cx="0" cy="6" rx="60" ry="12" fill="#000" opacity=".15"/>`;
  return g(s,`translate(${x},${y}) scale(${sc}) ${twist?`skewX(${twist})`:''}`)}
function ground(){return `<rect width="1080" height="1920" fill="${C.sky}"/><rect y="1360" width="1080" height="560" fill="${C.soil1}"/>`+furrows()}

window.SCENES=[
 // S0 · gancho: la espalda, su herramienta más importante
 {a:0,b:ST[1]+.4,draw(t){
   let s=ground();
   s+=poseFig({x:540,y:1400,s:1.2,t});
   // brillo sobre la espalda
   const p=back(P(t,.6,1));s+=g(`<path d="M0,-60 L14,-14 L60,0 L14,14 L0,60 L-14,14 L-60,0 L-14,-14Z" fill="${C.acc}"/>`,`translate(680,1000) scale(${p}) rotate(${t*60})`);
   s+=pill('su herramienta #1',540,560,ST[0]+DURS[0]*.4,t,{bg:C.roble,fg:C.acc,size:44});
   s+=textBlock([`Cuide`,`su espalda`],540,300,100,.1,t);
   return s;}},
 // S1 · un mal movimiento → días sin trabajar
 {a:ST[1],b:ST[2]+.4,draw(t){
   const t0=ST[1];let s=ground();
   s+=poseFig({x:440,y:1360,s:1.5,lean:io(P(t,t0+.2,t0+1)),carry:120,bad:true,t});
   s+=stamp(`¡AY!`,800,760,t0+1,t,{size:110,rot:8});
   const d=Math.min(5,1+Math.floor(P(t,t0+1.6,t0+DURS[1])*5));
   s+=g(`<rect x="-110" y="-50" width="220" height="100" rx="20" fill="${C.ink}"/><text y="18" font-family="Fugaz" font-size="52" fill="${C.paper}" text-anchor="middle">día ${d}</text>`,`translate(800,1000) scale(${back(P(t,t0+1.6,t0+1.9))})`);
   s+=textBlock([`Un mal movimiento…`],540,300,82,t0+.1,t);
   return s;}},
 // S2 · doble las rodillas, no la espalda (comparación)
 {a:ST[2],b:ST[3]+.4,draw(t){
   const t0=ST[2];let s=ground();
   s+=`<rect x="532" y="500" width="16" height="1420" fill="${C.paper}"/>`;
   const m=.5+.5*Math.sin((t-t0)*3);
   s+=poseFig({x:270,y:1360,s:1.05,lean:.9*m,carry:110,bad:true,t});
   s+=poseFig({x:800,y:1360,s:1.05,squat:.9*m,lean:.15*m,carry:80,t});
   s+=xMark(270,700,t0+.5,t)+okMark(800,700,t0+.8,t);
   s+=pill('espalda',270,1480,t0+.6,t,{bg:C.red,size:36})+pill('rodillas',800,1480,t0+.9,t,{bg:C.roble,fg:C.acc,size:36});
   s+=textBlock([`Doble las rodillas`],540,300,84,t0+.1,t);
   return s;}},
 // S3 · pegue la carga al cuerpo y suba con las piernas
 {a:ST[3],b:ST[4]+.4,draw(t){
   const t0=ST[3];let s=ground();
   const up=io(P(t,t0+DURS[3]*.4,t0+DURS[3]));
   s+=poseFig({x:480,y:1360,s:1.5,squat:lerp(.9,0,up),lean:lerp(.15,0,up),carry:lerp(120,40,io(P(t,t0+.3,t0+1))),t});
   // flecha de las piernas
   s+=g(`<path d="M0,60 V-60 M-34,-24 L0,-60 L34,-24" stroke="${C.roble}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,`translate(820,${1150-up*120})`,P(t,t0+DURS[3]*.4,t0+DURS[3]*.5));
   s+=pill('pegado al cuerpo',540,560,t0+.5,t,{bg:C.roble,fg:C.acc,size:42});
   s+=textBlock([`Suba con`,`las piernas`],540,300,90,t0+.1,t);
   return s;}},
 // S4 · no gire la cintura: mueva los pies
 {a:ST[4],b:ST[5]+.4,draw(t){
   const t0=ST[4];let s=ground();
   const bad=t<t0+DURS[4]*.5;
   if(bad){s+=poseFig({x:540,y:1360,s:1.5,carry:60,twist:Math.sin(t*5)*14,bad:true,t});s+=stamp(`NO GIRE`,540,700,t0+.3,t,{size:90,rot:-6});}
   else{const step=io(P(t,t0+DURS[4]*.5,t0+DURS[4]));s+=poseFig({x:lerp(400,680,step),y:1360,s:1.5,carry:60,t});
     for(let k=0;k<3;k++)s+=`<ellipse cx="${400+k*140}" cy="1380" rx="40" ry="12" fill="${C.ink}" opacity="${.25*P(step,k/3,k/3+.2)}"/>`;
     s+=okMark(540,700,t0+DURS[4]*.55,t);}
   s+=textBlock([`Mueva los pies`],540,300,90,t0+.1,t);
   return s;}},
 // S5 · si pesa mucho: pida ayuda o pártalo en dos
 {a:ST[5],b:ST[6]+.4,draw(t){
   const t0=ST[5];let s=ground();
   s+=poseFig({x:350,y:1360,s:1,carry:100,t})+poseFig({x:730,y:1360,s:1,carry:-100,col:'#8FA36B',t});
   s+=pill('ayuda',540,470,t0+.5,t,{bg:C.roble,fg:C.acc,size:44})+pill('o pártalo en dos',540,580,t0+DURS[5]*.6,t,{bg:C.ink,size:40});
   s+=textBlock([`¿Muy pesado?`],540,300,96,t0+.1,t);
   return s;}},
 // S6 · pregunta + firma
 {a:ST[6],b:DUR,draw(t){
   const t0=ST[6];let s=ground();
   s+=poseFig({x:500,y:1400,s:.8,squat:.5+.4*Math.sin(t*3),carry:80,t});
   s+=askCard(t,t0,'¿Usted cómo','alza los bultos?',['Con rodillas','Con espalda']);
   s+=endCard(t,'Comparta este video con los trabajadores de su finca.');
   return s;}}
];
