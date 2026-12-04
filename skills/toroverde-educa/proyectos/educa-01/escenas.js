/* Escenas del video educa-01. Usa el kit (motor/kit.js). Una escena = {a,b,draw(t)}; ST[i] = inicio de la línea i de voz. */

const WEEDS=[200,290,380,470,560,650,740,830];
window.SCENES=[
 // S0 · el campesino guadaña y el monte vuelve
 {a:0,b:ST[1]+.5,draw(t){
   const cut=P(t,.7,1.7), regrow=io(P(t,2.2,4.0));
   let s=sky(), w=landscape(t);
   // ciclo de días (sol cruzando rápido)
   if(t>2.1&&t<4.1){const k=((t-2.1)/0.66)%1;s+=`<circle cx="${lerp(-80,1160,k)}" cy="${520-Math.sin(k*Math.PI)*260}" r="46" fill="#F0C978"/>`}
   WEEDS.forEach((x,i)=>{const isCut=cut>(i/WEEDS.length);const h=t<2.2?(isCut?.12:1):lerp(.12,1.15,regrow);w+=weed(x,1300,h,0,i+1,t,1.1)});
   // recortes volando
   if(t>.8&&t<2.2){srand(5);for(let k=0;k<14;k++){const p=P(t,.8+k*.06,1.8+k*.06);if(p>0&&p<1)w+=`<path d="M0,0 l20,-6 l-14,10Z" fill="${C.leaf}" transform="translate(${200+k*45+p*120},${1230-p*220+p*p*260}) rotate(${p*400})" opacity="${1-p}"/>`}}
   const swing=t<2?Math.sin(P(t,.6,1.8)*Math.PI*3)*55:0;
   w+=farmer({x:lerp(220,470,io(P(t,.5,1.9))),y:1310,s:1.05,arm:60+swing,arm2:30+swing*.6,tool:'scythe',t,face:t>3.4?'annoyed':'neutral',walk:t>.5&&t<1.9});
   s+=WORLD(w);
   // tarjeta de calendario
   if(t>2.2){const p=back(P(t,2.2,2.7));const m=Math.min(4,1+Math.floor(P(t,2.3,4.0)*4));
     s+=g(`<rect x="-110" y="-70" width="220" height="150" rx="18" fill="${C.paper}" stroke="${C.ink}" stroke-width="5"/><rect x="-110" y="-70" width="220" height="44" rx="18" fill="${C.red}"/><text x="0" y="56" font-family="Fugaz" font-size="56" fill="${C.ink}" text-anchor="middle">sem ${m}</text>`,`translate(830,760) scale(${p}) rotate(${Math.sin(t*3)*2})`);}
   s+=textBlock([`¿Por qué el monte`,`vuelve ${''}tan rápido?`],540,330,92,.15,t);
   if(t>3.5)s+=g(`<text font-family="Fugaz" font-size="120" fill="${C.red}" text-anchor="middle">¿OTRA VEZ?</text>`,`translate(540,${620}) scale(${back(P(t,3.5,3.9))}) rotate(-4)`);
   return s;}},
 // S1+S2 · corte transversal: corta arriba, la base sigue viva, rebrota
 {a:ST[1],b:ST[3]+.5,draw(t){
   const reg=io(P(t,ST[2]+.4,ST[2]+3.2)), glow=t>ST[1]+3.0&&t<ST[2]+2.6?(.6+.4*Math.sin(t*7)):0;
   let s=`<rect width="1080" height="1920" fill="${C.paper}"/>`;
   const GY=900;
   s+=`<rect y="${GY}" width="1080" height="1020" fill="${C.soil1}"/><path d="M0,${GY+260} C300,${GY+230} 700,${GY+290} 1080,${GY+250} V1920 H0Z" fill="${C.soil2}"/><path d="M0,${GY+640} C300,${GY+610} 760,${GY+670} 1080,${GY+630} V1920 H0Z" fill="${C.soil3}"/>`;
   srand(11);for(let k=0;k<50;k++)s+=`<ellipse cx="${rnd()*1080}" cy="${GY+40+rnd()*960}" rx="${4+rnd()*10}" ry="${3+rnd()*6}" fill="#000" opacity=".07"/>`;
   [220,540,860].forEach((x,i)=>{s+=roots(x,GY,i+3,glow,2.1);s+=weed(x,GY,t<ST[2]+.4?.14:lerp(.14,1.25,reg),0,i+3,t,2.1)});
   // savia subiendo
   if(t>ST[2]+.2&&t<ST[2]+3.4){[220,540,860].forEach((x,i)=>{for(let k=0;k<5;k++){const p=((t*0.9+k/5+i*.13)%1);s+=`<circle cx="${x+Math.sin(p*9+k)*14}" cy="${GY+240-p*300}" r="8" fill="${C.acc}" opacity="${Math.sin(p*Math.PI)}"/>`}})}
   // línea de corte
   if(t<ST[2]+.6){const p=io(P(t,ST[1]+.9,ST[1]+1.8));s+=`<line x1="60" y1="${GY-40}" x2="${60+960*p}" y2="${GY-40}" stroke="${C.ink}" stroke-width="5" stroke-dasharray="16 12"/>`;
     s+=`<text x="70" y="${GY-64}" font-family="Inter" font-weight="800" font-size="30" fill="${C.ink}" opacity="${p}" letter-spacing="2">CORTE DE GUADAÑA</text>`;}
   if(glow>0)s+=g(`<rect x="-150" y="-36" width="300" height="64" rx="32" fill="${C.ink}"/><text y="10" font-family="Inter" font-weight="800" font-size="30" fill="${C.acc}" text-anchor="middle">LA BASE SIGUE VIVA</text>`,`translate(700,${GY+470}) scale(${out(P(t,ST[1]+3,ST[1]+3.4))})`);
   // semanas
   if(t>ST[2]+.3&&t<ST[2]+3.25){const m=Math.min(4,1+Math.floor(reg*4));s+=g(`<rect x="-120" y="-50" width="240" height="96" rx="48" fill="${C.ink}"/><text y="18" font-family="Fugaz" font-size="50" fill="${C.paper}" text-anchor="middle">Semana ${m}</text>`,`translate(780,${560}) scale(${back(P(t,ST[2]+.3,ST[2]+.7))})`)}
   // bucle de plata: el mismo lote otra vez
   if(t>ST[2]+3.3){const p=io(P(t,ST[2]+3.3,ST[2]+4.6)),L=2*Math.PI*150;
     s+=g(`<circle r="190" fill="${C.paper}" stroke="${C.ink}" stroke-width="5"/><circle r="150" fill="none" stroke="${C.red}" stroke-width="16" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-p)}" transform="rotate(-90)" stroke-linecap="round"/>
       <path d="M0,-150 l26,-18 l-4,32Z" fill="${C.red}" transform="rotate(${p*360-90+90})"/>
       <text y="-6" font-family="Fugaz" font-size="44" fill="${C.ink}" text-anchor="middle">el mismo</text><text y="44" font-family="Fugaz" font-size="44" fill="${C.ink}" text-anchor="middle">lote</text>`,`translate(540,560) scale(${back(P(t,ST[2]+3.2,ST[2]+3.7))})`);
     for(let k=0;k<3;k++){const q=out(P(t,ST[2]+3.9+k*.35,ST[2]+4.3+k*.35));if(q>0)s+=g(`<circle r="30" fill="#E2C46A" stroke="#A88A35" stroke-width="4"/><text y="10" font-family="Fugaz" font-size="28" fill="#7A6220" text-anchor="middle">$</text>`,`translate(${540+Math.cos(k*2.1)*240*q},${560+Math.sin(k*2.1)*240*q-q*40})`,1-q*.3)}}
   // narrador
   const enter=back(P(t,ST[1]+.2,ST[1]+.7));
   s+=g(`<clipPath id="pip"><circle r="170"/></clipPath><circle r="182" fill="${C.paper}"/><g clip-path="url(#pip)"><rect x="-200" y="-200" width="400" height="400" fill="#DCE5D0"/><path d="M-200,60 C-60,20 60,40 200,10 V200 H-200Z" fill="${C.hill2}"/>${agronomist({x:0,y:375,s:.98,t,talk:amp(t),point:io(P(t,ST[1]+2.8,ST[1]+3.3))*(t<ST[2]+2?1:0)})}</g><circle r="176" fill="none" stroke="${C.ink}" stroke-width="6"/>`,`translate(230,1330) scale(${enter*.9})`);
   s+=textBlock(t<ST[1]+2.9?[`Corta lo de arriba…`]:[`…pero la base`,`sigue viva.`],540,250,84,t<ST[1]+2.9?ST[1]+.5:ST[1]+2.9,t);
   return s;}},
 // S3 · la lección: controle la maleza joven, antes de que espigue (líneas 3 y 4)
 {a:ST[3],b:ST[5]+.5,draw(t){
   let s=sky(), w=landscape(t,30);
   const grow=io(P(t,ST[3]+.3,ST[3]+2.6)), spike=out(P(t,ST[3]+2.2,ST[3]+3.2)), burst=P(t,ST[4]+.3,ST[4]+3.6);
   // una mata que crece y espiga
   w+=weed(540,1300,lerp(.35,1.5,grow),0,4,t,1.9);
   if(spike>0){srand(31);for(let k=0;k<5;k++){const x=540+(k-2)*44,h=lerp(0,190+rnd()*70,spike),y=1300-200*1.9*grow;
     w+=`<path d="M${x},${y+40} q${(k-2)*8},${-h*.5} ${(k-2)*20},${-h}" stroke="${C.dry2}" stroke-width="5" fill="none"/>`;
     for(let j=0;j<6;j++)w+=`<ellipse cx="${x+(k-2)*20*(j/6)}" cy="${y+40-h*(.5+j*.09)}" rx="7" ry="12" fill="${C.dry}" transform="rotate(${(k-2)*10} ${x} ${y})"/>`}}
   // las semillas caen y llenan el lote
   if(burst>0){srand(41);for(let k=0;k<120;k++){const d=P(burst,k/240,k/240+.45);if(d<=0)continue;const ang=rnd()*Math.PI*2,r=80+rnd()*460;
     const x=540+Math.cos(ang)*r*d,y=lerp(900,1300+rnd()*40,io(d))-Math.sin(d*Math.PI)*180;w+=`<ellipse cx="${x}" cy="${y}" rx="5" ry="8" fill="${C.dry2}"/>`;
     if(d>=1&&rnd()<.5)w+=weed(x,1305,.18*out(P(t,ST[4]+2.5+k*.004,ST[4]+3.2+k*.004)),0,k+50,t,.6)}}
   s+=WORLD(w,1.45);
   // regla visual: joven ✓ / espigada ✗
   if(t<ST[4]+.1){s+=textBlock([`Controle la maleza`,`joven,`],540,260,84,ST[3]+.1,t);s+=textBlock([`antes de que espigue.`],540,470,64,ST[3]+1.4,t,{color:C.roble});s+=underline(250,495,580,ST[3]+2.2,t)}
   else{s+=textBlock([`Una mata espigada`],540,260,80,ST[4]+.05,t);s+=textBlock([`= cientos de semillas`],540,380,70,ST[4]+.6,t,{color:C.red})}
   if(t>ST[3]+2.6&&t<ST[4]+.2){const q=back(P(t,ST[3]+2.6,ST[3]+3));
     s+=g(`<rect x="-170" y="-48" width="340" height="96" rx="48" fill="${C.roble}"/><text y="16" font-family="Fugaz" font-size="44" fill="${C.paper}" text-anchor="middle">joven ✓</text>`,`translate(300,640) scale(${q})`);
     s+=g(`<rect x="-170" y="-48" width="340" height="96" rx="48" fill="${C.paper}" stroke="${C.red}" stroke-width="5"/><text y="16" font-family="Fugaz" font-size="44" fill="${C.red}" text-anchor="middle">espigada ✗</text>`,`translate(780,640) scale(${back(P(t,ST[3]+3.1,ST[3]+3.5))})`);}
   return s;}},
 // S4 · fumigue dirigido: a la maleza, no al cultivo (línea 5)
 {a:ST[5],b:ST[6]+.5,draw(t){
   let s=sky(), w=landscape(t,40);
   WEEDS.slice(0,4).forEach((x,i)=>w+=weed(x-20,1300,.8,0,i+1,t,1.1));
   w+=coffee(760,1305,t,1.05,P(t,ST[5]+2.6,ST[5]+3.1));
   const p=io(P(t,ST[5]+.4,ST[5]+2.6)),nx=lerp(160,520,p),ny=1000;
   let m=`<path d="M${nx+10},${ny-30} L${nx+260},${ny-300}" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/><path d="M${nx-30},${ny+6} L${nx-110},1290 L${nx+130},1290 L${nx+50},${ny+6}Z" fill="${C.acc}" fill-opacity=".18" stroke="${C.ink}" stroke-width="4"/>`;
   srand(21);for(let k=0;k<90;k++){const u=rnd(),v=(rnd()+t*1.6)%1;m+=`<circle cx="${lerp(nx+8,lerp(nx-95,nx+115,u),v)}" cy="${lerp(ny+10,1285,v)}" r="${2+rnd()*3}" fill="#9CC5D9" opacity="${.8-v*.4}"/>`}
   w+=g(m,'',P(t,ST[5],ST[5]+.3));
   // etiqueta de la pantalla
   w+=g(`<path d="M0,0 L50,-70" stroke="${C.ink}" stroke-width="4"/><rect x="50" y="-130" width="250" height="64" rx="32" fill="${C.ink}"/><text x="175" y="-88" font-family="Inter" font-weight="800" font-size="28" fill="${C.paper}" text-anchor="middle">PANTALLA</text>`,`translate(${nx+70},1180)`,out(P(t,ST[5]+.8,ST[5]+1.2)));
   s+=WORLD(w);
   s+=textBlock([`Apunte a la maleza,`],540,270,80,ST[5]+.1,t);
   s+=textBlock([`no al cultivo.`],540,380,80,ST[5]+.7,t,{color:C.roble});
   return s;}},
 // S5 · pregunta a la comunidad + firma (línea 6)
 {a:ST[6],b:DUR,draw(t){
   let s=sky(), w=landscape(t,60);
   w+=coffee(780,1305,t,1.05);
   w+=farmer({x:420,y:1310,s:1,t,arm:lerp(10,-150,io(P(t,ST[6]+.3,ST[6]+.9)))+Math.sin(t*9)*8*P(t,ST[6]+.9,ST[6]+1),arm2:15,face:'happy',lookX:4});
   s+=WORLD(w,1.3);
   // globo de comentario
   const q=back(P(t,ST[6]+.6,ST[6]+1.1));
   s+=g(`<path d="M-300,-120 h600 a40,40 0 0 1 40,40 v160 a40,40 0 0 1 -40,40 h-460 l-70,70 l10,-70 h-80 a40,40 0 0 1 -40,-40 v-160 a40,40 0 0 1 40,-40Z" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/>
     <text y="-10" font-family="Fugaz" font-size="58" fill="${C.ink}" text-anchor="middle">¿Cada cuánto limpia</text><text y="62" font-family="Fugaz" font-size="58" fill="${C.roble}" text-anchor="middle">su lote?</text>`,`translate(540,520) scale(${q})`);
   if(t>ST[6]+1.6){const k=Math.floor((t-ST[6]-1.6)*2.5);['Cada mes','Cada 2 meses','Cada 15 días'].forEach((c,i)=>{if(i<=k)s+=g(`<rect x="-150" y="-36" width="300" height="72" rx="36" fill="${C.ink}"/><text y="12" font-family="Inter" font-weight="800" font-size="32" fill="${C.paper}" text-anchor="middle">${c}</text>`,`translate(${[300,780,540][i]},${[800,800,900][i]}) scale(${back(P(t,ST[6]+1.6+i*.4,ST[6]+2+i*.4))})`)})}
   // firma: Toro Verde Educa (sin venta)
   if(t>END){const a=P(t,END,END+.45);s+=`<rect width="1080" height="1920" fill="${C.paper}" opacity="${a}"/>`;
     const r=out(P(t,END+.2,END+.7));
     s+=g(`<image href="${ASSET}logo_dark.png" x="-280" y="-173" width="560"/>`,`translate(540,${800+(1-r)*30}) scale(${.92+.08*r})`,r);
     s+=textBlock([`EDUCA`],540,1080,64,END+.5,t,{color:C.roble});
     s+=textBlock([`Síganos: cada semana, un consejo de campo.`],540,1260,40,END+.9,t);}
   return s;}}
];
