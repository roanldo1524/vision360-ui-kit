/* 2026-12-06-2 · «Hojas amarillas: ¿qué le falta?» (nitrógeno = hojas viejas; hierro = hojas nuevas con venas verdes; encharcamiento) · estilo CIENCIA, con voz. */
window.ESTILO='ciencia';
const GR='#6FA35A', GRV='#3E6B33', YE='#E3C94A', YEV='#B79A2E';
// hoja: x,y base; ang; s escala; col lámina; vcol venas
function leafS(x,y,ang,s,col,vcol){return g(`<path d="M0,0 C60,-70 200,-80 300,0 C200,80 60,70 0,0Z" fill="${col}" stroke="${vcol}" stroke-width="4"/>
  <path d="M0,0 L295,0" stroke="${vcol}" stroke-width="7"/>${[70,130,190,240].map(k=>`<path d="M${k},0 q24,-22 48,-40 M${k},0 q24,22 48,40" stroke="${vcol}" stroke-width="4" fill="none"/>`).join('')}`,`translate(${x},${y}) rotate(${ang}) scale(${s})`)}
// planta con 4 pisos de hojas; yOld 0..1 amarillea las de abajo, yNew las de arriba, pale todas
function plantL(x,y,t,{yOld=0,yNew=0,pale=0,newVeins=false}={}){let s=`<path d="M${x},${y} L${x},${y-760}" stroke="${GRV}" stroke-width="18" stroke-linecap="round"/>`;
  for(let k=0;k<4;k++){const yy=y-140-k*170,sc=lerp(1.05,.7,k/3),amt=k<2?yOld*(k==0?1:.6):yNew*(k==3?1:.6);
    let col=mix(GR,YE,amt),vc=mix(GRV,YEV,amt);if(newVeins&&k>=2)vc=GRV;col=mix(col,'#C9C7A0',pale);
    const sw=Math.sin(t*2+k)*3;s+=leafS(x+10,yy,-20+sw,sc,col,vc)+leafS(x-10,yy-30,200-sw,sc,col,vc)}
  return s}

window.SCENES=[
 // S0 · gancho: planta que se pone amarilla + lupa
 {a:0,b:ST[1]+.3,draw(t){
   let s=soil(t,31);
   const y=P(t,.3,2.2);s+=plantL(540,1450,t,{yOld:y,yNew:y*.5});
   const lx=lerp(200,700,io(P(t,1.6,ST[0]+DURS[0]))),ly=lerp(1300,800,io(P(t,1.6,ST[0]+DURS[0])));
   s+=g(`<circle r="110" fill="#FFF" fill-opacity=".08" stroke="${K.white}" stroke-width="12"/><line x1="78" y1="78" x2="170" y2="170" stroke="${K.white}" stroke-width="22" stroke-linecap="round"/>`,`translate(${lx},${ly})`,P(t,1.4,1.7));
   s+=sci('¿Hojas amarillas?','vea dónde empieza',.05,t);
   return s;}},
 // S1 · hojas viejas → nitrógeno
 {a:ST[1],b:ST[2]+.3,draw(t){
   const t0=ST[1];let s=soil(t,32);
   s+=plantL(540,1450,t,{yOld:io(P(t,t0+.3,t0+1.8))});
   s+=g(`<path d="M0,0 h-90 M-60,-30 L-90,0 L-60,30" stroke="${K.amber}" stroke-width="10" fill="none" stroke-linecap="round"/>`,`translate(260,1300)`,P(t,t0+.4,t0+.7));
   s+=label('hojas viejas (abajo)',540,1720,t0+.5,t,YE);
   s+=g(`<circle r="92" fill="${K.lime}" filter="url(#glo)"/><text y="38" font-family="Oswald" font-size="110" fill="#0B0907" text-anchor="middle">N</text>`,`translate(850,700) scale(${back(P(t,t0+DURS[1]*.6,t0+DURS[1]*.6+.35))})`);
   s+=sci('Abajo primero','= nitrógeno',t0,t);
   return s;}},
 // S2 · la planta mueve el nitrógeno de abajo hacia arriba
 {a:ST[2],b:ST[3]+.3,draw(t){
   const t0=ST[2];let s=soil(t,33);
   s+=plantL(540,1450,t,{yOld:1});
   for(let k=0;k<14;k++){const p=((t-t0)*.6+k/14)%1;const y=lerp(1310,800,io(p)),x=540+Math.sin(p*8+k)*16;s+=g(`<circle r="13" fill="${K.lime}" filter="url(#glo)"/><text y="-17" font-family="Oswald" font-size="22" fill="${K.lime}" text-anchor="middle">N</text>`,`translate(${x},${y})`,P(t,t0+.3,t0+.6)*(1-P(p,.85,1)))}
   s+=label('viejas → nuevas',820,1050,t0+.6,t,K.lime);
   s+=sci('Se lo pasa','a las nuevas',t0,t);
   return s;}},
 // S3 · hojas nuevas con venas verdes → hierro
 {a:ST[3],b:ST[4]+.3,draw(t){
   const t0=ST[3];let s=soil(t,34);
   const z=out(P(t,t0+.2,t0+1));
   s+=g(plantL(540,1450,t,{yNew:1,newVeins:true}),'',1-z*.85);
   // hoja grande: lámina amarilla, venas verdes
   const a=io(P(t,t0+.8,t0+2.2));
   s+=g(leafS(-300,0,0,2,mix(GR,YE,a),GRV),`translate(540,${1000}) scale(${z})`);
   s+=label('venas verdes',540,1340,t0+DURS[3]*.45,t,GR);
   s+=g(`<circle r="92" fill="${K.amber}" filter="url(#glo)"/><text y="38" font-family="Oswald" font-size="100" fill="#0B0907" text-anchor="middle">Fe</text>`,`translate(850,1540) scale(${back(P(t,t0+DURS[3]*.75,t0+DURS[3]*.75+.35))})`);
   s+=sci('Arriba, con venas verdes','= hierro',t0,t);
   return s;}},
 // S4 · encharcado: raíz sin aire, planta pálida
 {a:ST[4],b:ST[5]+.3,draw(t){
   const t0=ST[4];let s=soil(t,35);
   const w=io(P(t,t0+.3,t0+1.6));
   s+=`<rect y="${lerp(1920,1150,w)}" width="1080" height="1000" fill="#2E6C93" opacity=".55"/>`;
   s+=root('M540,1150 C560,1350 520,1550 540,1800',34,0);
   // burbujas de aire que se escapan
   for(let k=0;k<10;k++){const p=((t-t0)*.7+k/10)%1;s+=`<circle cx="${380+k*36}" cy="${lerp(1750,1150,p)}" r="${10+k%3*4}" fill="none" stroke="#CFE8F5" stroke-width="4" opacity="${(1-w*.9)*(1-p)}"/>`}
   s+=g(plantL(540,1150,t,{pale:io(P(t,t0+1.4,t0+DURS[4]))}),'translate(270,575) scale(.5)');
   s+=label('sin aire',820,1300,t0+DURS[4]*.35,t,K.bad);
   s+=sci('Suelo encharcado','la raíz se ahoga',t0,t);
   return s;}},
 // S5 · antes de abonar: análisis de suelo + mirar la hoja
 {a:ST[5],b:ST[6]+.3,draw(t){
   const t0=ST[5];let s=soil(t,36);
   // bolsa de muestra de suelo
   const b=back(P(t,t0+.3,t0+.7));
   s+=g(`<path d="M-130,-170 h260 l-20,330 h-220Z" fill="#E8E2D2" stroke="#0B0907" stroke-width="6"/><rect x="-100" y="-60" width="200" height="90" rx="10" fill="#FFF"/><text y="0" font-family="Oswald" font-size="38" fill="#0B0907" text-anchor="middle">MUESTRA</text><path d="M-130,110 h260" stroke="#6B4E36" stroke-width="80" opacity=".6"/>`,`translate(330,1100) scale(${b})`);
   s+=g(`<path d="M0,180 v-120 M-40,60 h80 M-50,-140 h100 v200 h-100Z" stroke="${K.white}" stroke-width="10" fill="none"/><rect x="-44" y="-20" width="88" height="76" fill="${K.cyan}" opacity=".6"/>`,`translate(760,1060) scale(${back(P(t,t0+.7,t0+1.1))})`);
   s+=label('análisis de suelo',330,1380,t0+.6,t,K.white)+label('+ mire la hoja',760,1380,t0+1.1,t,K.lime);
   s+=sci('Antes de abonar','mida primero',t0,t);
   return s;}},
 // S6 · pregunta + firma
 {a:ST[6],b:DUR,draw(t){
   const t0=ST[6];let s=soil(t,37);
   s+=g(plantL(540,1450,t,{yOld:.6}),'translate(270,520) scale(.5)');
   s+=askCard(t,t0,'¿Hojas amarillas','en su cultivo?',['Las de abajo','Las nuevas','Toda la mata']);
   s+=endCard(t,'Guarde este video para cuando vea hojas amarillas.');
   return s;}}
];
