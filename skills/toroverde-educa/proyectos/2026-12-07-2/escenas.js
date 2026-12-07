/* 2026-12-07-2 · «Cada hoja es una fábrica» (aire + agua + luz → azúcar; parte va a los microbios) · estilo CIENCIA, con voz. */
window.ESTILO='ciencia';
const LF='#6FA35A', LFV='#3E6B33';
function bigLeaf(x,y,s,col=LF,vcol=LFV,shade=0){return g(`<path d="M-300,0 C-200,-200 160,-230 320,0 C160,230 -200,200 -300,0Z" fill="${mix(col,'#2E3A2A',shade)}" stroke="${vcol}" stroke-width="6"/>
  <path d="M-300,0 L315,0" stroke="${vcol}" stroke-width="10"/>${[-200,-100,0,100,200].map(k=>`<path d="M${k},0 q40,-50 90,-100 M${k},0 q40,50 90,100" stroke="${vcol}" stroke-width="6" fill="none"/>`).join('')}`,`translate(${x},${y}) scale(${s})`)}
function sugar(x,y,s=1,op=1){return g(`<polygon points="0,-22 19,-11 19,11 0,22 -19,11 -19,-11" fill="${K.amber}" stroke="#FFF3D6" stroke-width="3" filter="url(#glo)"/>`,`translate(${x},${y}) scale(${s})`,op)}
function co2(x,y,op=1){return g(`<circle r="14" fill="#9AA0A6"/><circle cx="-24" r="11" fill="#E07A6A"/><circle cx="24" r="11" fill="#E07A6A"/>`,`translate(${x},${y})`,op)}
function sunTop(t){return `<circle cx="880" cy="520" r="90" fill="${K.amber}" filter="url(#glo)"/>`+[0,1,2,3,4,5].map(k=>`<line x1="880" y1="520" x2="${600-k*60}" y2="${900+k*30}" stroke="${K.amber}" stroke-width="8" opacity="${.25+.15*Math.sin(t*4+k)}"/>`).join('')}

window.SCENES=[
 // S0 · gancho: la hoja con engranajes, encendida por el sol
 {a:0,b:ST[1]+.3,draw(t){
   let s=`${DEFS}<rect width="1080" height="1920" fill="#0D1418"/>`+sunTop(t);
   s+=bigLeaf(520,1050,back(P(t,.1,.6))*1.05);
   [[420,1010,60,1],[560,1080,44,-1.4],[660,990,36,1.8]].forEach(([x,y,r,sp],i)=>{const p=P(t,.6+i*.2,.9+i*.2);
     let tooth='';for(let k=0;k<10;k++)tooth+=`<rect x="-8" y="${-r-12}" width="16" height="16" fill="${K.white}" transform="rotate(${k*36})"/>`;
     s+=g(`${tooth}<circle r="${r}" fill="none" stroke="${K.white}" stroke-width="10"/><circle r="${r*.3}" fill="${K.white}"/>`,`translate(${x},${y}) rotate(${t*60*sp}) scale(${p})`,.9)});
   s+=label('fábrica',520,1400,ST[0]+DURS[0]*.4,t,K.lime);
   s+=sci('Cada hoja','es una fábrica',.05,t);
   return s;}},
 // S1 · entra el aire por los poros, la raíz manda agua
 {a:ST[1],b:ST[2]+.3,draw(t){
   const t0=ST[1];let s=`${DEFS}<rect width="1080" height="1920" fill="#0D1418"/>`;
   s+=bigLeaf(540,820,.9);
   // tallo y agua subiendo
   s+=`<path d="M540,960 L540,1900" stroke="${LFV}" stroke-width="34"/>`;
   for(let k=0;k<10;k++){const p=((t-t0)*.6+k/10)%1;s+=`<path d="M0,-12 C8,-2 9,6 0,10 C-9,6 -8,-2 0,-12Z" fill="#7FB7E6" filter="url(#glo)" transform="translate(540,${lerp(1880,900,p)})" opacity="${P(t,t0+DURS[1]*.4,t0+DURS[1]*.5)}"/>`}
   // lupa sobre un poro (estoma)
   const z=back(P(t,t0+.2,t0+.6));
   s+=g(`<circle r="170" fill="#1B2B20" stroke="${K.white}" stroke-width="10"/><path d="M-20,-80 C-90,-60 -90,60 -20,80 C-50,30 -50,-30 -20,-80Z M20,-80 C90,-60 90,60 20,80 C50,30 50,-30 20,-80Z" fill="${LF}" stroke="${LFV}" stroke-width="5"/>`,`translate(800,1250) scale(${z})`);
   for(let k=0;k<6;k++){const p=((t-t0)*.5+k/6)%1;s+=co2(lerp(1060,800,p),lerp(1050+k*40,1250,p),P(t,t0+.6,t0+.9)*(1-P(p,.85,1)))}
   s+=label('poro',800,1480,t0+.6,t,K.white)+label('aire (CO₂)',840,980,t0+.9,t,'#C8CDD2')+label('agua',380,1700,t0+DURS[1]*.5,t,'#7FB7E6');
   s+=sci('Aire + agua','',t0,t);
   return s;}},
 // S2 · con la luz → azúcar
 {a:ST[2],b:ST[3]+.3,draw(t){
   const t0=ST[2];let s=`${DEFS}<rect width="1080" height="1920" fill="#0D1418"/>`+sunTop(t);
   s+=bigLeaf(520,1050,1.05);
   const mk=P(t,t0+DURS[2]*.4,t0+DURS[2]);
   for(let k=0;k<9;k++){const p=back(P(mk,k/12,k/12+.25));if(p<=0)continue;s+=sugar(300+(k%3)*170,940+Math.floor(k/3)*95+Math.sin(t*3+k)*6,p*1.3)}
   s+=g(`<text font-family="Oswald" font-size="64" fill="#FFF" stroke="#0B0907" stroke-width="10" paint-order="stroke" text-anchor="middle">luz + aire + agua = <tspan fill="${K.amber}">azúcar</tspan></text>`,`translate(540,1300)`,P(t,t0+.4,t0+.8));
   s+=sci('Con la luz','fabrica azúcar',t0,t);
   return s;}},
 // S3 · el azúcar baja a la raíz y alimenta a los microbios
 {a:ST[3],b:ST[4]+.3,draw(t){
   const t0=ST[3];let s=soil(t,51);
   s+=`<rect width="1080" height="620" fill="#0D1418"/><rect y="600" width="1080" height="30" fill="#3E5A2C"/>`;
   s+=bigLeaf(540,500,.33);
   s+=`<path d="M540,540 L540,620" stroke="${LFV}" stroke-width="24"/>`+root('M540,620 C560,900 520,1200 540,1500',34,.3);
   for(let k=0;k<10;k++){const p=((t-t0)*.45+k/10)%1;s+=sugar(540+Math.sin(p*10+k)*8,lerp(420,1400,p),.8,1-P(p,.9,1))}
   // azúcares que salen al suelo y microbios que se encienden
   const rel=P(t,t0+DURS[3]*.45,t0+DURS[3]);
   for(let k=0;k<8;k++){const a=k/8*Math.PI*2,r=lerp(30,220,rel);s+=sugar(540+Math.cos(a)*r,1250+Math.sin(a)*r*.7,.6,rel*(1-P(rel,.8,1)))}
   srand(3);for(let k=0;k<14;k++){const x=180+rnd()*720,y=1050+rnd()*500;s+=rodB(x+Math.sin(t+k)*8,y,rnd()*180,34,mix('#4A433C',k%3?K.cyan:K.lime,rel),.6+.4*rel)}
   s+=label('alimenta a los microbios',540,1720,t0+DURS[3]*.55,t,K.lime);
   s+=sci('Baja a la raíz','',t0,t);
   return s;}},
 // S4 · hojas tapadas o enfermas → produce menos
 {a:ST[4],b:ST[5]+.3,draw(t){
   const t0=ST[4];let s=`${DEFS}<rect width="1080" height="1920" fill="#0D1418"/>`;
   const sh=io(P(t,t0+.3,t0+1.4));
   s+=bigLeaf(540,1000,1,LF,LFV,sh*.7);
   // manchas de enfermedad
   srand(9);for(let k=0;k<9;k++){const x=300+rnd()*480,y=900+rnd()*200;s+=`<circle cx="${x}" cy="${y}" r="${24*P(t,t0+DURS[4]*.45+k*.06,t0+DURS[4]*.45+k*.06+.3)}" fill="#5B3A22" stroke="#8C6A3C" stroke-width="4"/>`}
   // sombra que la tapa
   s+=`<path d="M0,560 L1080,560 L1080,${lerp(560,1250,sh)} C700,${lerp(560,1150,sh)} 300,${lerp(560,1300,sh)} 0,${lerp(560,1200,sh)}Z" fill="#000" opacity=".55"/>`;
   // medidor de producción que baja
   const v=lerp(.9,.25,P(t,t0+.4,t0+DURS[4]));
   s+=`<rect x="240" y="1400" width="600" height="40" rx="20" fill="#2A211A"/><rect x="240" y="1400" width="${600*v}" height="40" rx="20" fill="${mix(K.lime,K.bad,1-v)}"/>`+label('producción',540,1380,t0+.4,t,K.white);
   s+=sci('Tapada o enferma','produce menos',t0,t);
   return s;}},
 // S5 · pregunta + firma
 {a:ST[5],b:DUR,draw(t){
   const t0=ST[5];let s=soil(t,52);
   s+=root('M540,980 C560,1200 520,1450 540,1900',34,.3);
   for(let k=0;k<8;k++)s+=rodB(540+Math.cos(t+k)*200,1350+Math.sin(t*1.3+k*2)*240,t*50+k*30,32,k%3?K.cyan:K.lime);
   s+=askCard(t,t0,'¿Sabía que la planta','alimenta a los microbios?',['¡Sí sabía!','No sabía']);
   s+=endCard(t,'Guarde este video y compártalo.');
   return s;}}
];
