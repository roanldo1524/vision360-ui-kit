/* Estilo CIENCIA (oscuro, microscopio): paleta K y piezas: soil, root, rodB, vibrio, sci, label.
   Se carga después de kit.js. Úselo con window.ESTILO='ciencia' en escenas.js. */
const K={bg:'#120E0B',bg2:'#1C1510',agg:'#2C2119',agg2:'#3B2C20',root:'#E8D6B0',rootE:'#B89A6A',cyan:'#7FE3D6',lime:'#C8F520',amber:'#F2B356',bad:'#D9634A',white:'#EFECE4',pink:'#E59AA0'};

// ---------- mundo bajo el microscopio ----------
const DEFS=`<defs><filter id="glo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>
 <radialGradient id="bgG" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="${K.bg2}"/><stop offset="1" stop-color="#070504"/></radialGradient></defs>`;
function soil(t,seed=1,drift=0){
  let s=DEFS+`<rect width="1080" height="1920" fill="url(#bgG)"/>`;
  // agregados del suelo: grumos con luz de lado (look de macro)
  srand(seed);for(let k=0;k<70;k++){const x=rnd()*1180-50,y=rnd()*1960-20,r=18+rnd()*60,a=rnd()*180,c=rnd();
    const pts=[];for(let j=0;j<7;j++){const an=j/7*Math.PI*2,rr=r*(.75+rnd()*.35);pts.push(`${(x+Math.cos(an)*rr).toFixed(1)},${(y+Math.sin(an)*rr*.8).toFixed(1)}`)}
    s+=`<polygon points="${pts.join(' ')}" fill="${c<.4?'#2E2219':c<.75?'#3A2B1F':'#4A3726'}" stroke="#0E0A07" stroke-width="3" stroke-linejoin="round"/>`;
    s+=`<ellipse cx="${x-r*.3}" cy="${y-r*.3}" rx="${r*.38}" ry="${r*.16}" fill="#FFE2B0" opacity=".08" transform="rotate(${a} ${x} ${y})"/>`;
    if(rnd()<.25)s+=`<circle cx="${x+r*.2}" cy="${y-r*.1}" r="${3+rnd()*4}" fill="#FFF" opacity=".25"/>`}
  srand(seed+50);for(let k=0;k<40;k++){const x=(rnd()*1080+t*12*(rnd()-.5)+1080)%1080,y=(rnd()*1920-t*8*rnd()+1920)%1920;s+=`<circle cx="${x}" cy="${y}" r="${1+rnd()*2.5}" fill="${K.amber}" opacity="${.15+rnd()*.25}"/>`}
  return s}
function root(path,w=34,glow=.4){return `<path d="${path}" stroke="${K.rootE}" stroke-width="${w+8}" fill="none" stroke-linecap="round"/><path d="${path}" stroke="${K.root}" stroke-width="${w}" fill="none" stroke-linecap="round" ${glow?`filter="url(#glo)"`:''}/><path d="${path}" stroke="#FFF" stroke-width="${w*.18}" fill="none" stroke-linecap="round" opacity=".35" transform="translate(-${w*.2},-${w*.2})"/>`}
function rodB(x,y,a,len=46,col=K.cyan,op=1){len*=1.6;return `<rect x="${-len/2}" y="-14" width="${len}" height="28" rx="14" fill="${col}" filter="url(#glo)" transform="translate(${x},${y}) rotate(${a})" opacity="${op}"/>`}
function vibrio(x,y,a,t,col=K.cyan){return g(`<path d="M-22,6 Q0,-16 22,6" stroke="${col}" stroke-width="16" fill="none" stroke-linecap="round" filter="url(#glo)"/><path d="M22,6 q14,${8+Math.sin(t*20)*8} 28,0 t26,0" stroke="${col}" stroke-width="3" fill="none" opacity=".7"/>`,`translate(${x},${y}) rotate(${a}) scale(1.6)`)}
// título científico (como la referencia): blanco, condensado, con borde oscuro
function sci(name,sub,t0,t){const p=out(P(t,t0,t0+.35));let s=`<text x="540" y="${300+(1-p)*30}" font-family="Oswald" font-size="104" fill="#FFF" stroke="#0B0907" stroke-width="14" paint-order="stroke" text-anchor="middle" opacity="${p}">${name}</text>`;
  if(sub)s+=`<text x="540" y="${385+(1-p)*30}" font-family="Oswald" font-size="52" fill="${K.lime}" stroke="#0B0907" stroke-width="10" paint-order="stroke" text-anchor="middle" opacity="${P(t,t0+.2,t0+.5)}">${sub}</text>`;return s}
function label(txt,x,y,t0,t,col=K.white){const p=out(P(t,t0,t0+.3));if(p<=0)return '';return `<text x="${x}" y="${y}" font-family="Oswald" font-size="44" fill="${col}" stroke="#0B0907" stroke-width="8" paint-order="stroke" text-anchor="middle" opacity="${p}">${txt}</text>`}

