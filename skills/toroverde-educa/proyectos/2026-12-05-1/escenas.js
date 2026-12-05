/* 2026-12-05-1 · «¿Quemar el lote lo deja limpio?» · formato VERDAD O MENTIRA (sin venta). */

const GY=980; // nivel del suelo en los cortes
function soilCut(t,{burnt=0,cover=0}={}){
  let s=`<rect y="${GY}" width="1080" height="${1920-GY}" fill="${C.soil1}"/><path d="M0,${GY+300} C300,${GY+270} 700,${GY+330} 1080,${GY+290} V1920 H0Z" fill="${C.soil2}"/><path d="M0,${GY+660} C300,${GY+630} 760,${GY+690} 1080,${GY+650} V1920 H0Z" fill="${C.soil3}"/>`;
  srand(11);for(let k=0;k<40;k++)s+=`<ellipse cx="${rnd()*1080}" cy="${GY+60+rnd()*900}" rx="${4+rnd()*10}" ry="${3+rnd()*6}" fill="#000" opacity=".07"/>`;
  // capa vegetal: hojarasca encima del suelo
  const leafCol=mix(mix(C.dry,'#8C6A3C',.3),'#2B2623',burnt);
  s+=`<path d="M0,${GY-26} C200,${GY-44} 380,${GY-20} 540,${GY-36} C720,${GY-50} 900,${GY-22} 1080,${GY-34} V${GY+12} H0Z" fill="${leafCol}" opacity="${1-burnt*.6}"/>`;
  srand(17);for(let k=0;k<46;k++){const x=rnd()*1080,y=GY-30+rnd()*36,r=rnd()*180;s+=`<ellipse cx="${x}" cy="${y}" rx="22" ry="9" fill="${mix(rnd()<.5?C.dry:C.dry2,'#2B2623',burnt)}" transform="rotate(${r} ${x} ${y})" opacity="${1-burnt*.7}"/>`}
  return s;
}

window.SCENES=[
 // S0 · el lote arde y "queda limpio" → ¿verdad o mentira?
 {a:0,b:ST[1]+.45,draw(t){
   let s=sky(), w=landscape(t);
   const burn=P(t,.3,2.6);
   const XS=[180,260,340,420,500,580,660,740,820,900];
   XS.forEach((x,i)=>{const local=P(burn,i/14,i/14+.35);w+=weed(x,1300,lerp(1,.05,local),.9,i+3,t,1.05);
     if(local>0&&local<1)w+=flame(x,1302,lerp(.4,1.1,Math.sin(local*Math.PI)),t,i)});
   // humo
   if(t>.5){srand(4);for(let k=0;k<12;k++){const v=((t*.35+k/12)%1);w+=`<circle cx="${300+rnd()*500+v*120}" cy="${1250-v*600}" r="${30+v*70}" fill="#8E8A84" opacity="${.35*(1-v)*P(t,.5,1)}"/>`}}
   // suelo negro
   w+=`<rect x="-300" y="1296" width="1680" height="14" fill="#2B2623" opacity="${burn}"/>`;
   s+=WORLD(w,1.38);
   s+=textBlock([`¿Quemar el lote`,`lo deja limpio?`],540,300,90,.1,t);
   s+=stamp(`¿LIMPIECITO?`,540,640,2.7,t,{size:76,rot:-5,col:C.roble});
   // fichas VERDAD / MENTIRA que tiemblan
   const tv=ST[0]+DURS[0]-1.8;
   if(t>tv){const wig=Math.sin(t*22)*3;
     s+=g(pill('VERDAD',0,0,tv,t,{bg:C.roble,fg:C.paper,size:44}),`translate(310,860) rotate(${wig})`);
     s+=g(pill('MENTIRA',0,0,tv+.2,t,{bg:C.red,fg:C.paper,size:44}),`translate(770,860) rotate(${-wig})`);}
   return s;}},

 // S1 · MENTIRA: el fuego se lleva la capa vegetal
 {a:ST[1],b:ST[2]+.45,draw(t){
   const t0=ST[1];
   const burnt=io(P(t,t0+1.2,t0+3.2));
   let s=`<rect width="1080" height="1920" fill="${C.paper}"/>`+soilCut(t,{burnt});
   if(burnt>0&&burnt<1){for(let k=0;k<9;k++){const x=60+k*120;s+=flame(x,GY-20,.55*Math.sin(burnt*Math.PI)+.1,t,k)}}
   // lombrices y vida que se escapan hacia abajo
   for(let k=0;k<3;k++){const x=250+k*290,y=GY+90+burnt*160;s+=`<path d="M${x-40},${y} q20,-18 40,0 t40,0" stroke="#C98B7B" stroke-width="12" fill="none" stroke-linecap="round" transform="translate(0,${Math.sin(t*6+k)*4})"/>`}
   s+=pill('CAPA VEGETAL',360,GY-110,t0+.9,t,{size:34});
   s+=g(`<path d="M0,0 L0,60" stroke="${C.ink}" stroke-width="5"/>`,`translate(360,${GY-80})`,P(t,t0+.9,t0+1.2));
   s+=pill('protege y alimenta',700,GY+230,t0+DURS[1]*.7,t,{bg:C.roble,fg:C.acc,size:32});
   s+=stamp(`MENTIRA`,540,560,t0,t,{size:130,rot:-6});
   if(t>t0+1)s+=textBlock([`El fuego se lleva`,`la capa de encima`],540,250,70,t0+1,t);
   return s;}},

 // S2 · suelo pelado + aguacero = la tierra se va
 {a:ST[2],b:ST[3]+.45,draw(t){
   const t0=ST[2];
   let s=`<rect width="1080" height="1920" fill="${mix(C.sky,'#CFCBC0',P(t,t0+.6,t0+1.6))}"/>`;
   s+=cloud(lerp(-200,400,io(P(t,t0+.2,t0+1.2))),640,1.1,io(P(t,t0+.4,t0+1.6)));
   s+=cloud(lerp(1300,820,io(P(t,t0+.4,t0+1.4))),600,.9,io(P(t,t0+.4,t0+1.6)));
   s+=rain(t,P(t,t0+1.3,t0+1.8),{y0:700,y1:1400});
   // ladera pelada
   s+=`<path d="M0,960 L1080,1260 V1920 H0Z" fill="${C.soil1}"/><path d="M0,960 L1080,1260" stroke="#2B2623" stroke-width="10"/>`;
   // la tierra buena se escurre ladera abajo
   const run=P(t,t0+1.9,t0+DURS[2]+.3);
   if(run>0){srand(21);for(let k=0;k<40;k++){const v=((rnd()+t*.6)%1)*run;const x=lerp(80,1060,v)+rnd()*30,y=960+(x/1080)*300+6+rnd()*14;s+=`<ellipse cx="${x}" cy="${y}" rx="12" ry="7" fill="#7C5D43" opacity="${.9*P(run,0,.2)}"/>`}
     s+=`<path d="M60,${978} L1080,${1280}" stroke="#9C7A55" stroke-width="${8+run*14}" stroke-linecap="round" opacity=".55"/>`}
   s+=g(`<path d="M0,0 L120,34 M90,6 L120,34 L84,58" stroke="${C.red}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,`translate(520,1220) scale(${back(P(t,t0+2.4,t0+2.8))*1.4})`);
   s+=stamp(`SE VA LA TIERRA BUENA`,540,1470,t0+DURS[2]*.62,t,{size:52,rot:-4});
   s+=textBlock([`Suelo pelado`,`+ aguacero`],540,260,86,t0+.1,t);
   return s;}},

 // S3 · el monte no se acaba: semillas vivas que brotan
 {a:ST[3],b:ST[4]+.45,draw(t){
   const t0=ST[3];
   let s=`<rect width="1080" height="1920" fill="${C.paper}"/>`+soilCut(t,{burnt:1});
   const SEEDS=[[160,1120],[300,1210],[420,1100],[560,1260],[680,1140],[800,1230],[930,1110],[240,1340],[740,1350]];
   const glow=P(t,t0+.8,t0+1.3), sprout=io(P(t,t0+DURS[3]*.55,t0+DURS[3]+.3));
   SEEDS.forEach(([x,y],i)=>{const pulse=.5+.5*Math.sin(t*6+i);
     s+=`<circle cx="${x}" cy="${y}" r="${26*glow}" fill="${C.acc}" opacity="${.25*glow*pulse}"/><ellipse cx="${x}" cy="${y}" rx="11" ry="16" fill="${C.dry2}" stroke="${C.ink}" stroke-width="3"/>`;
     const sp=P(sprout,i*.05,i*.05+.5);if(sp>0){s+=`<path d="M${x},${y-14} Q${x+12},${lerp(y,GY,.5)} ${x},${lerp(y-14,GY,sp)}" stroke="${C.leaf2}" stroke-width="6" fill="none"/>`;
       if(sp>=1)s+=weed(x,GY,.55*out(P(t,t0+DURS[3]*.55+.8+i*.06,t0+DURS[3]*.55+1.6+i*.06)),0,i+30,t,1)}});
   s+=pill('semillas vivas',780,GY+400,t0+1.1,t,{bg:C.roble,fg:C.acc,size:34});
   s+=stamp(`¡VUELVE!`,540,700,t0+DURS[3]*.8,t,{size:96,rot:5});
   s+=textBlock([`Y el monte`,`no se acaba`],540,260,90,t0+.1,t);
   return s;}},

 // S4 · la cobija de la tierra
 {a:ST[4],b:ST[5]+.45,draw(t){
   const t0=ST[4];
   let s=`<rect width="1080" height="1920" fill="${C.sky}"/>`+soilCut(t,{burnt:0});
   // cobija de cuadros que cae sobre el suelo
   const fall=out(P(t,t0+.6,t0+1.4)), yb=lerp(600,GY-60,fall);
   let q=`<path d="M60,0 Q540,${-30+Math.sin(t*3)*8} 1020,0 L1020,90 Q540,${70+Math.sin(t*3+1)*8} 60,90Z" fill="${C.red}" opacity=".9"/>`;
   for(let k=0;k<9;k++)q+=`<line x1="${110+k*110}" y1="-10" x2="${110+k*110}" y2="95" stroke="${C.paper}" stroke-width="6" opacity=".6"/>`;
   q+=`<path d="M60,45 Q540,${20+Math.sin(t*3)*8} 1020,45" stroke="${C.paper}" stroke-width="6" fill="none" opacity=".6"/>`;
   s+=g(q,`translate(0,${yb})`,fall);
   // sol y lluvia rebotan
   if(t>t0+1.6){s+=`<circle cx="840" cy="560" r="70" fill="#F0C978"/>`;srand(3);for(let k=0;k<14;k++){const v=((rnd()+t*1.4)%1);const x=150+rnd()*780;s+=`<path d="M${x},${lerp(600,yb-10,Math.min(1,v*1.3))} l-8,30" stroke="#7FA3B8" stroke-width="5" stroke-linecap="round" opacity="${v<.77?.8:0}"/>`}}
   s+=okMark(160,620,t0+1.8,t);
   s+=pill('humedad',300,GY+180,t0+2.0,t,{bg:C.roble,fg:C.acc});
   s+=pill('vida del suelo',760,GY+180,t0+2.3,t,{bg:C.roble,fg:C.acc});
   s+=textBlock([`Deje la capa:`,`es la cobija de su tierra`],540,260,70,t0+.1,t);
   return s;}},

 // S5 · pregunta + firma
 {a:ST[5],b:DUR,draw(t){
   const t0=ST[5];
   let s=sky(), w=landscape(t,60);
   w+=farmer({x:300,y:1310,s:1,t,arm:lerp(10,-150,io(P(t,t0+.3,t0+.9)))+Math.sin(t*9)*8,arm2:15,face:'happy',lookX:4});
   s+=WORLD(w,1.3);
   s+=askCard(t,t0,'¿Usted todavía','quema el lote?',['Todavía quemo','Ya no quemo']);
   s+=endCard(t,'Guarde este video y compártalo con su vecino.');
   return s;}}
];
