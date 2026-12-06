/* 2026-12-06-1 · «La pelea bajo tierra» (competencia maleza–cultivo: agua, nitrógeno, luz) · estilo CIENCIA, con voz. */
window.ESTILO='ciencia';
const WEEDC='#9C8F5A', WEEDE='#6E6440';
// sistema de raíces ramificado (determinista); cuánto ha crecido: g 0..1
function rootSys(x,y,g,seed,col,colE,w=26,spread=1){srand(seed);let s='';
  const main=`M${x},${y} C${x+20},${y+300*g} ${x-30},${y+600*g} ${x+10},${y+900*g}`;
  for(let k=0;k<9;k++){const yy=y+90+k*90;if(yy>y+900*g)break;const side=k%2?1:-1,L=(140+rnd()*140)*spread*P(g,k/12,k/12+.4);
    s+=`<path d="M${x},${yy} q${side*L*.5},${30+rnd()*30} ${side*L},${60+rnd()*80}" stroke="${colE}" stroke-width="${w*.45+6}" fill="none" stroke-linecap="round"/><path d="M${x},${yy} q${side*L*.5},${30+rnd()*30} ${side*L},${60+rnd()*80}" stroke="${col}" stroke-width="${w*.45}" fill="none" stroke-linecap="round"/>`}
  s+=`<path d="${main}" stroke="${colE}" stroke-width="${w+8}" fill="none" stroke-linecap="round"/><path d="${main}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" filter="url(#glo)"/>`;
  return s}
function plantUp(x,y,h,col,lean=0,t=0){let s=`<path d="M${x},${y} q${lean*.5},${-h*.5} ${lean},${-h}" stroke="${col}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  for(let k=0;k<5;k++){const yy=y-h*(.2+k*.16),sd=k%2?1:-1,L=h*.32*(1-k*.08);s+=`<path d="M${x+lean*(yy-y)/-h},${yy} q${sd*L*.6},${-L*.5} ${sd*L},${-L*.1+Math.sin(t*2+k)*6}" stroke="${col}" stroke-width="${18-k*2}" fill="none" stroke-linecap="round"/>`}return s}

window.SCENES=[
 // S0 · gancho: dos raíces, una pelea · VS
 {a:0,b:ST[1]+.3,draw(t){
   let s=soil(t,21);
   const gg=out(P(t,.1,1.6));
   s+=rootSys(330,520,gg,3,K.root,K.rootE)+rootSys(760,520,gg,7,WEEDC,WEEDE);
   s+=label('cultivo',330,1720,.5,t,K.root)+label('maleza',760,1720,.6,t,WEEDC);
   const v=back(P(t,1.2,1.5));
   if(v>0)s+=g2vs(v,t);
   s+=sci('La pelea','bajo tierra',.05,t);
   return s;}},
 // S1 · el agua
 {a:ST[1],b:ST[2]+.3,draw(t){
   const t0=ST[1];let s=soil(t,22);
   s+=rootSys(330,520,1,3,K.root,K.rootE)+rootSys(760,520,1,7,WEEDC,WEEDE,30,1.3);
   // gotas que viajan: la mayoría hacia la maleza
   for(let k=0;k<16;k++){const p=((t-t0)*.45+k/16)%1;const toW=k%4!==0;const sx=540+Math.sin(k*2.3)*120,sy=900+Math.cos(k*1.7)*380;
     const tx=toW?760:330,ty=800+(k%5)*120;s+=`<path d="M0,-16 C10,-2 12,8 0,14 C-12,8 -10,-2 0,-16Z" fill="#7FB7E6" filter="url(#glo)" transform="translate(${lerp(sx,tx,io(p))},${lerp(sy,ty,io(p))}) scale(${1.4*(1-P(p,.85,1))})"/>`}
   s+=meter('agua',330,1660,.3+.1*Math.sin(t),'#7FB7E6',t0+.4,t)+meter('agua',760,1660,.85,'#7FB7E6',t0+.5,t);
   s+=sci('El agua','',t0,t);
   return s;}},
 // S2 · el nitrógeno
 {a:ST[2],b:ST[3]+.3,draw(t){
   const t0=ST[2];let s=soil(t,23);
   const dim=P(t,t0+1,t0+DURS[2]);
   s+=rootSys(330,520,1,3,mix(K.root,'#6B6152',dim*.7),K.rootE)+rootSys(760,520,1,7,WEEDC,WEEDE,30,1.3);
   for(let k=0;k<22;k++){const p=((t-t0)*.5+k/22)%1;const sx=200+((k*137)%700),sy=700+((k*211)%800);
     s+=g(`<circle r="13" fill="${K.lime}" filter="url(#glo)"/><text y="-18" font-family="Oswald" font-size="22" fill="${K.lime}" text-anchor="middle">N</text>`,`translate(${lerp(sx,760,io(p))},${lerp(sy,900,io(p))})`,1-P(p,.8,1))}
   s+=label('ya no le llega',330,1720,t0+DURS[2]*.55,t,K.bad);
   s+=sci('El nitrógeno','',t0,t);
   return s;}},
 // S3 · la luz: arriba, la maleza hace sombra
 {a:ST[3],b:ST[4]+.3,draw(t){
   const t0=ST[3];
   let s=`${DEFS}<rect width="1080" height="1920" fill="#0D1418"/><circle cx="880" cy="560" r="${90}" fill="${K.amber}" filter="url(#glo)"/>`;
   const tall=out(P(t,t0+.2,t0+1.4));
   // rayos de luz que la maleza ataja
   for(let k=0;k<7;k++){const x=880-k*70,blocked=x<760&&tall>.6;s+=`<line x1="880" y1="560" x2="${x-300}" y2="${blocked?1050:1400}" stroke="${K.amber}" stroke-width="10" opacity="${.25+.1*Math.sin(t*3+k)}"/>`}
   s+=`<rect y="1400" width="1080" height="520" fill="${K.agg}"/>`;
   s+=plantUp(640,1400,lerp(300,820,tall),WEEDC,-120,t);
   s+=`<path d="M360,1400 L360,1400" />`+plantUp(380,1400,260,mix('#7FA36A','#4C5A3E',P(t,t0+1.2,t0+2.2)),10,t);
   s+=`<ellipse cx="380" cy="1250" rx="${200*tall}" ry="${160*tall}" fill="#000" opacity=".35"/>`;
   s+=label('sombra',380,1150,t0+1.4,t,K.white)+label('maleza',700,560+(1-tall)*300,t0+.6,t,WEEDC);
   s+=sci('La luz','',t0,t);
   return s;}},
 // S4 · resultado: flaco y produce menos
 {a:ST[4],b:ST[5]+.3,draw(t){
   const t0=ST[4];let s=`${DEFS}<rect width="1080" height="1920" fill="#0D1418"/><rect y="1400" width="1080" height="520" fill="${K.agg}"/>`;
   const gr=out(P(t,t0+.2,t0+1.4));
   s+=plantUp(300,1400,lerp(200,420,gr),'#6E7F55',0,t)+plantUp(780,1400,lerp(200,760,gr),'#7FA36A',0,t);
   for(let k=0;k<3;k++)s+=weed(220+k*70,1400,.9,0,k+3,t,1.1);
   [[300,1400-lerp(200,420,gr)*.6,1],[780,1400-lerp(200,760,gr)*.55,4]].forEach(([x,y,n],i)=>{for(let k=0;k<n;k++)s+=`<circle cx="${x+(k-n/2+.5)*44}" cy="${y}" r="${18*back(P(t,t0+1.4+k*.15,t0+1.7+k*.15))}" fill="${K.bad}"/>`});
   s+=label('con monte',300,1720,t0+.6,t,K.bad)+label('limpio',780,1720,t0+.8,t,K.lime);
   s+=sci('El cultivo enmontado','crece flaco',t0,t);
   return s;}},
 // S5 · las primeras semanas
 {a:ST[5],b:ST[6]+.3,draw(t){
   const t0=ST[5];let s=soil(t,24);
   const bx=120,bw=840,by=1000;
   s+=`<rect x="${bx}" y="${by}" width="${bw}" height="26" rx="13" fill="#3A2E24"/>`;
   const z=out(P(t,t0+.6,t0+1.2));s+=`<rect x="${bx}" y="${by}" width="${bw*.4*z}" height="26" rx="13" fill="${K.lime}" filter="url(#glo)"/>`;
   for(let k=0;k<=8;k++)s+=`<text x="${bx+k*bw/8}" y="${by+80}" font-family="Oswald" font-size="34" fill="${K.white}" text-anchor="middle" opacity=".8">${k?'s'+k:''}</text>`;
   const m=P(t,t0+.3,t0+DURS[5]);const px=bx+bw*m;s+=plantUp(px,by-20,lerp(40,260,m),'#7FA36A',0,t);
   s+=g(`<path d="M0,0 L0,-60" stroke="${K.lime}" stroke-width="6"/>`,`translate(${bx+bw*.2},${by-10})`,z);
   s+=label('aquí es donde más se pierde',bx+bw*.25,by-330,t0+1.2,t,K.lime);
   s+=sci('Las primeras','semanas',t0,t);
   return s;}},
 // S6 · pregunta + firma
 {a:ST[6],b:DUR,draw(t){
   const t0=ST[6];let s=soil(t,25);
   s+=rootSys(330,980,1,3,K.root,K.rootE);
   s+=askCard(t,t0,'¿Cada cuánto revisa','su lote?',['Cada semana','Cada mes']);
   s+=endCard(t,'Guarde este video y compártalo con su vecino.');
   return s;}}
];
// medidor horizontal
function meter(lab,x,y,v,col,t0,t){const p=out(P(t,t0,t0+.6));return `<rect x="${x-140}" y="${y}" width="280" height="30" rx="15" fill="#2A211A"/><rect x="${x-140}" y="${y}" width="${280*v*p}" height="30" rx="15" fill="${col}"/>`+label(lab,x,y-14,t0,t,col)}
// "VS" grande
function g2vs(v,t){return g(`<circle r="110" fill="${K.bad}"/><text y="42" font-family="Oswald" font-size="130" fill="#FFF" text-anchor="middle">VS</text>`,`translate(545,1020) scale(${v}) rotate(${Math.sin(t*6)*4})`)}
