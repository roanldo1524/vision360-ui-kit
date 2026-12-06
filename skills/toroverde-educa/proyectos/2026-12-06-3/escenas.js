/* 2026-12-06-3 · «Antes del invierno: 3 cosas» (zanjas, techos, cobertura; guardar en seco) · lista con números, fuera del nicho, con voz. */
function numBadge(n,x,y,t0,t){const p=back(P(t,t0,t0+.4));if(p<=0)return '';return g(`<circle r="86" fill="${C.roble}"/><circle r="86" fill="none" stroke="${C.ink}" stroke-width="7"/><text y="44" font-family="Fugaz" font-size="128" fill="${C.acc}" text-anchor="middle">${n}</text>`,`translate(${x},${y}) scale(${p}) rotate(${(1-p)*-30})`)}
function checklist(t,done){let s='';['zanjas','techos','cobertura'].forEach((w,i)=>{const y=1500+i*0;});return s}

window.SCENES=[
 // S0 · se viene el invierno: nubes que llegan y calendario
 {a:0,b:ST[1]+.4,draw(t){
   const dark=io(P(t,.3,2.2));
   let s=`<rect width="1080" height="1920" fill="${mix(C.sky,'#C9C6BC',dark)}"/>`;let w=landscape(t);
   w+=farmer({x:420,y:1310,s:1.05,t,arm:lerp(10,-120,io(P(t,1.2,1.7))),arm2:20,face:'neutral',lookX:4});
   s+=WORLD(w,1.38);
   s+=cloud(lerp(1300,780,io(P(t,.2,1.6))),780,1.1,dark)+cloud(lerp(1500,980,io(P(t,.4,1.8))),720,.8,dark);
   s+=rain(t,P(t,2.2,2.8)*.6,{y0:700,y1:1300});
   s+=textBlock([`Antes de que`,`entre el invierno…`],540,300,88,.1,t);
   ['1','2','3'].forEach((n,i)=>s+=g(`<circle r="58" fill="${C.roble}"/><text y="26" font-family="Fugaz" font-size="76" fill="${C.acc}" text-anchor="middle">${n}</text>`,`translate(${330+i*210},560) scale(${back(P(t,ST[0]+DURS[0]-1.4+i*.2,ST[0]+DURS[0]-1.05+i*.2))})`));
   return s;}},
 // S1 · uno: zanjas y desagües
 {a:ST[1],b:ST[2]+.4,draw(t){
   const t0=ST[1];let s=`<rect width="1080" height="1920" fill="${C.sky}"/>`;
   // corte de una zanja: tierra a los lados, canal en el medio
   s+=`<path d="M0,1000 L380,1000 L460,1300 L620,1300 L700,1000 L1080,1000 V1920 H0Z" fill="${C.soil1}"/><path d="M0,1000 L380,1000 M700,1000 L1080,1000" stroke="${C.hill3}" stroke-width="24"/>`;
   const clean=io(P(t,t0+.6,t0+DURS[1]*.5));
   // basura / maleza que tapa (se va)
   for(let k=0;k<6;k++)s+=g(`<ellipse rx="36" ry="20" fill="${C.dry2}"/>`,`translate(${470+k*28},${1270-((k*37)%50)}) rotate(${k*30})`,1-clean);
   s+=weed(480,1300,1-clean,.3,3,t,1)+weed(600,1300,1-clean,.3,4,t,1);
   // agua que corre cuando está limpia
   const fl=P(t,t0+DURS[1]*.5,t0+DURS[1]);
   if(fl>0){s+=`<path d="M470,1260 L610,1260 L620,1300 L460,1300Z" fill="#7FB7E6" opacity="${.8*fl}"/>`;for(let k=0;k<5;k++){const v=((t*1.2+k/5)%1);s+=`<path d="M${480+v*120},1275 l20,0" stroke="#FFF" stroke-width="5" stroke-linecap="round" opacity="${fl}"/>`}}
   s+=g(`<path d="M0,0 h140 M100,-34 L140,0 L100,34" stroke="${C.roble}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,`translate(750,1150)`,fl);
   s+=numBadge(1,150,330,t0,t);
   s+=textBlock([`Limpie zanjas`,`y desagües`],600,300,80,t0+.3,t);
   s+=okMark(540,760,t0+DURS[1]*.55,t);
   return s;}},
 // S2 · dos: techos, canales, beneficiadero
 {a:ST[2],b:ST[3]+.4,draw(t){
   const t0=ST[2];let s=`<rect width="1080" height="1920" fill="${C.sky}"/><rect y="1350" width="1080" height="570" fill="${C.hill2}"/>`;
   // casa con techo de teja y canal
   const fix=P(t,t0+DURS[2]*.45,t0+DURS[2]*.7);
   s+=`<rect x="250" y="900" width="580" height="450" fill="${C.paper}" stroke="${C.ink}" stroke-width="7"/><rect x="480" y="1150" width="120" height="200" fill="${C.roble}"/>`;
   s+=`<path d="M190,920 L540,640 L890,920Z" fill="${C.red}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`;
   for(let k=0;k<6;k++)s+=`<path d="M${260+k*100},${900-k*0} q50,-24 100,0" stroke="${C.ink}" stroke-width="3" fill="none" opacity=".4" transform="translate(0,${-((k%3)*40)})"/>`;
   // hueco en el techo (antes de arreglar) y gota que cae
   s+=`<path d="M600,760 l40,10 l-10,40 l-45,-8Z" fill="${C.sky}" opacity="${1-fix}"/>`;
   if(fix<1){const v=((t*1.3)%1);s+=`<path d="M620,${800+v*300} C628,${812+v*300} 628,${826+v*300} 620,${830+v*300} C612,${826+v*300} 612,${812+v*300} 620,${800+v*300}Z" fill="#7FB7E6" opacity="${1-fix}"/>`}
   if(fix>0)s+=g(`<path d="M600,760 l40,10 l-10,40 l-45,-8Z" fill="${C.red}" stroke="${C.ink}" stroke-width="4"/>`,'',fix);
   // canal
   s+=`<rect x="180" y="920" width="720" height="22" rx="11" fill="#8A8F92" stroke="${C.ink}" stroke-width="4"/>`;
   s+=g(stamp(`¡GOTERA!`,780,600,t0+.6,t,{size:64,rot:6}),'',1-P(t,t0+DURS[2]*.66,t0+DURS[2]*.72));
   s+=okMark(780,600,t0+DURS[2]*.72,t);
   s+=numBadge(2,150,330,t0,t);
   s+=textBlock([`Revise techos`,`y canales`],600,300,80,t0+.3,t);
   return s;}},
 // S3 · tres: no deje el suelo pelado en las lomas
 {a:ST[3],b:ST[4]+.4,draw(t){
   const t0=ST[3];let s=`<rect width="1080" height="1920" fill="${mix(C.sky,'#C9C6BC',.6)}"/>`;
   s+=cloud(540,600,1.2,.6)+rain(t,1,{y0:650,y1:1500,n:50});
   const cover=io(P(t,t0+DURS[3]*.5,t0+DURS[3]));
   // ladera
   s+=`<path d="M0,900 L1080,1350 V1920 H0Z" fill="${C.soil1}"/>`;
   // sin cobertura: tierra que se va
   if(cover<1){for(let k=0;k<16;k++){const v=((t*.5+k/16)%1);const x=v*1080;s+=`<ellipse cx="${x}" cy="${900+x/1080*450+8}" rx="12" ry="7" fill="${C.soil3}" opacity="${1-cover}"/>`}}
   // cobertura viva que crece
   for(let k=0;k<22;k++){const x=20+k*50;s+=weed(x,900+x/1080*450+6,.35*cover,0,k+60,t,.6)}
   s+=`<path d="M0,900 L1080,1350" stroke="${mix(C.soil3,C.leaf2,cover)}" stroke-width="${10+cover*16}"/>`;
   s+=g(stamp(`PELADO`,760,860,t0+.8,t,{size:70,rot:-6}),'',1-P(t,t0+DURS[3]*.5,t0+DURS[3]*.6));
   s+=okMark(760,860,t0+DURS[3]*.8,t);
   s+=numBadge(3,150,330,t0,t);
   s+=textBlock([`Cubra el suelo`,`de las lomas`],600,300,80,t0+.3,t);
   return s;}},
 // S4 · guardar semilla e insumos en lugar seco y alto
 {a:ST[4],b:ST[5]+.4,draw(t){
   const t0=ST[4];let s=`<rect width="1080" height="1920" fill="${C.paper2}"/>`;
   // estante alto
   s+=`<rect x="200" y="760" width="680" height="24" fill="${C.pants}"/><rect x="200" y="1040" width="680" height="24" fill="${C.pants}"/><rect x="200" y="740" width="24" height="700" fill="${C.pants}"/><rect x="856" y="740" width="24" height="700" fill="${C.pants}"/>`;
   // agua en el piso
   s+=`<rect y="${lerp(1920,1460,io(P(t,t0+.3,t0+1.2)))}" width="1080" height="500" fill="#7FB7E6" opacity=".6"/>`;
   // costales que suben al estante
   ['semilla','abono','herram.'].forEach((it,i)=>{const p=io(P(t,t0+.6+i*.3,t0+1.2+i*.3));const x=320+i*220,y=lerp(1500,740,p);
     s+=g(`<path d="M-80,-140 q80,-30 160,0 l10,140 h-180Z" fill="#E8DCC0" stroke="${C.ink}" stroke-width="5"/><text y="-50" font-family="Fugaz" font-size="34" fill="${C.ink}" text-anchor="middle">${it}</text>`,`translate(${x},${y})`)});
   s+=pill('seco y alto',540,1250,t0+DURS[4]*.6,t,{bg:C.roble,fg:C.acc,size:40});
   s+=textBlock([`Guarde todo`,`en seco`],540,300,90,t0+.1,t);
   return s;}},
 // S5 · pregunta + firma
 {a:ST[5],b:DUR,draw(t){
   const t0=ST[5];let s=sky(),w=landscape(t,60);
   w+=farmer({x:300,y:1310,s:1,t,arm:lerp(10,-150,io(P(t,t0+.3,t0+.9)))+Math.sin(t*9)*8,arm2:15,face:'happy',lookX:4});
   s+=WORLD(w,1.3);
   s+=askCard(t,t0,'¿Qué alista primero','para el invierno?',['Zanjas','Techos','Coberturas']);
   s+=endCard(t,'Comparta este video con su vecino antes de las lluvias.');
   return s;}}
];
