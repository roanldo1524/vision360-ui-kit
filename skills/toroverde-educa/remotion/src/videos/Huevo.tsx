/* 2026-12-13-3 · «¿El huevo café alimenta más que el blanco?» — fuera del nicho.
   Datos reales: el color de la cáscara depende de la raza (genética) de la gallina; por dentro, en nutrientes, son prácticamente iguales.
   Lo que más cambia el huevo es la alimentación de la gallina: el color de la yema depende de los pigmentos (carotenoides/xantofilas)
   de la comida, como los del maíz amarillo. La gallina pone sin gallo: el huevo sale sin fecundar y no da pollito.
   Formar un huevo tarda unas 24 a 26 horas, por eso normalmente pone como mucho uno al día. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {AvisoSeguir, Camara, Chip, COL, Escenas, Estela, Firma, Fondo, Grano, P, Pare, Progreso, Seguir, Subtitulos, Timeline, Vineta, clamp01, ease, glow, lerp, sp, useT, FONT} from "../kit";

const CAFE = "#C8864A", BLANCO = "#F4EEE2", CLARA = "#FFFFFF", MAIZ = "#F2C230";
const mix = (a: string, b: string, x: number) => {const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * clamp01(x)).toString(16).padStart(2, "0")).join("");};

const Huevo: React.FC<{x: number; y: number; s?: number; col: string; rot?: number}> = ({x, y, s = 1, col, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0,-130 C70,-130 100,-20 100,40 C100,100 55,130 0,130 C-55,130 -100,100 -100,40 C-100,-20 -70,-130 0,-130Z" fill={col} stroke="#00000033" strokeWidth={4} />
    <ellipse cx={-38} cy={-50} rx={18} ry={36} fill="#fff" opacity={.35} transform="rotate(20,-38,-50)" />
  </g>
);
/* huevo abierto (vista de arriba): clara + yema */
const Abierto: React.FC<{x: number; y: number; s?: number; yema?: string}> = ({x, y, s = 1, yema = "#F6B21E"}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-150,0 C-160,-90 -60,-130 20,-110 C120,-90 170,-20 150,50 C130,120 20,140 -60,110 C-130,90 -145,50 -150,0Z" fill={CLARA} opacity={.95} />
    <circle r={68} fill={yema} /><ellipse cx={-22} cy={-24} rx={18} ry={12} fill="#fff" opacity={.5} />
  </g>
);
const Gallina: React.FC<{x: number; y: number; s?: number; col: string; t: number; pica?: number; flip?: boolean; gallo?: boolean}> = ({x, y, s = 1, col, t, pica = 0, flip, gallo}) => {
  const p = pica > 0 ? Math.max(0, Math.sin(t * 9)) * pica : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <path d="M-120,-40 C-200,-120 -190,-200 -130,-210 C-140,-150 -110,-110 -80,-90Z" fill={mix(col, "#000000", .25)} />
      {gallo && [0, 1, 2, 3].map((k) => <path key={k} d={`M-110,-50 C${-200 - k * 20},${-200 - k * 30} ${-300 + k * 10},${-120 + k * 20} ${-250 + k * 25},${20 + k * 10}`} stroke={k % 2 ? "#1E6A4A" : "#2A2A4A"} strokeWidth={26} fill="none" strokeLinecap="round" />)}
      <ellipse rx={140} ry={105} fill={col} />
      <path d="M-40,-10 C0,-60 70,-50 80,0 C40,20 -10,20 -40,-10Z" fill={mix(col, "#000000", .15)} />
      <g transform={`translate(110,${-90 + p * 90}) rotate(${p * 40})`}>
        <circle r={58} fill={col} />
        <path d={gallo ? "M-40,-46 q6,-70 26,-14 q12,-70 28,-8 q16,-64 30,6Z" : "M-30,-50 q10,-40 22,-6 q12,-36 22,0 q14,-30 20,8Z"} fill="#E0302A" />
        <path d="M52,-6 L92,6 L52,18Z" fill="#F2B02A" />
        <path d="M40,22 q8,34 -12,40 q-10,-20 0,-40Z" fill="#E0302A" />
        <circle cx={20} cy={-12} r={9} fill="#1A1A1A" /><circle cx={23} cy={-15} r={3} fill="#fff" />
      </g>
      {[-30, 30].map((lx) => <path key={lx} d={`M${lx},95 L${lx},170 M${lx},170 l-22,12 M${lx},170 l22,12 M${lx},170 l0,18`} stroke="#E8A02A" strokeWidth={9} strokeLinecap="round" />)}
    </g>
  );
};

/* S0 · huevo café vs blanco en una balanza: ¿cuál pesa más en alimento? */
const S0: React.FC = () => {
  const t = useT();
  const inc = Math.sin(t * 2.2) * 6 * (1 - P(t, 2.8, 3.2));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={161} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <path d="M540,1500 L540,1080 M440,1500 L640,1500" stroke="#E8E0D0" strokeWidth={18} strokeLinecap="round" />
        <g transform={`rotate(${inc},540,1080)`}>
          <line x1={220} y1={1080} x2={860} y2={1080} stroke="#E8E0D0" strokeWidth={14} strokeLinecap="round" />
          <Huevo x={260} y={950} s={sp(t, .1, 10)} col={CAFE} />
          <Huevo x={820} y={950} s={sp(t, .35, 10)} col={BLANCO} />
        </g>
        <text x={540} y={800} fontFamily={FONT} fontWeight={900} fontSize={160} fill="#fff" textAnchor="middle" opacity={P(t, .8, 1.1) * (1 - P(t, 2.8, 3))} style={{filter: glow(COL.ambar, 20)}}>?</text>
      </svg>
    </AbsoluteFill>
  );
};
/* S1 · la raza: gallina roja → huevo café, gallina blanca → huevo blanco */
const S1: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={162} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Gallina x={290} y={1000} s={.95 * sp(t, a + .05, 10)} col="#B0502A" t={t} />
        <Gallina x={800} y={1000} s={.95 * sp(t, a + .3, 10)} col="#F2EEE6" t={t} flip />
        <Huevo x={290} y={1420} s={.8 * sp(t, a + .8, 9)} col={CAFE} />
        <Huevo x={800} y={1420} s={.8 * sp(t, a + 1.1, 9)} col={BLANCO} />
        {[290, 800].map((x, k) => <path key={k} d={`M${x},1220 l0,${60 * P(lt, .6 + k * .3, .9 + k * .3)}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />)}
      </svg>
      <Chip x={540} y={700} t0={a + .4} txt="lo da la raza" col={COL.violeta} size={50} />
      <Chip x={850} y={1660} t0={a + 1} txt="(dibujo)" col="#9AA3B5" size={28} />
    </AbsoluteFill>
  );
};
/* S2 · se parten: las tapas saltan (estela) y adentro son iguales */
const S2: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const d = Math.max(0, lt - .6);
  const ig = sp(t, a + 1.6, 9);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={163} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g opacity={P(lt, .5, .7)}>
          <Abierto x={270} y={1220} s={1.2} />
          <Abierto x={810} y={1220} s={1.2} />
        </g>
        <g opacity={1 - P(lt, .55, .7)}><Huevo x={270} y={1180} col={CAFE} s={1.2} /><Huevo x={810} y={1180} col={BLANCO} s={1.2} /></g>
        <text x={540} y={1250} fontFamily={FONT} fontWeight={900} fontSize={170} fill="#fff" textAnchor="middle" transform={`translate(540,1200) scale(${ig}) translate(-540,-1200)`} style={{filter: glow(COL.cyan, 20)}}>=</text>
      </svg>
      <Estela capas={7} lag={.45} op={.7}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          {d > 0 && [[270, CAFE, -1], [810, BLANCO, 1]].map(([x, c, dir]) => {const xx = (x as number) + (dir as number) * 220 * d, yy = 1100 - 900 * d + 1400 * d * d;
            return yy < 2000 ? <g key={String(x)} transform={`rotate(${(dir as number) * d * 400},${xx},${yy})`}><path d={`M${xx - 100},${yy} C${xx - 100},${yy - 80} ${xx - 60},${yy - 150} ${xx},${yy - 150} C${xx + 60},${yy - 150} ${xx + 100},${yy - 80} ${xx + 100},${yy}Z`} fill={c as string} stroke="#00000033" strokeWidth={4} /></g> : null;})}
        </svg>
      </Estela>
      <Chip x={540} y={700} t0={a + 1.7} txt="por dentro, prácticamente iguales" col={COL.cyan} size={40} />
    </AbsoluteFill>
  );
};
/* S3 · lo que come la gallina: granos que caen con gravedad (estela) y ella pica */
const S3: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={164} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1400} width={1080} height={520} fill="#6A4A2A" />
        <Gallina x={420} y={1220} s={1.1} col="#B0502A" t={t} pica={P(lt, 1.2, 1.5)} />
      </svg>
      <Estela capas={6} lag={.45} op={.7}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          {Array.from({length: 26}, (_, k) => {const t0 = .2 + k * .06, d = lt - t0; if (d < 0) return null; const x0 = 610 + (random(`gx${k}`) - .5) * 140;
            let y = 500 + 1300 * d * d, x = x0 + (random(`gv${k}`) - .5) * 260 * d; if (y > 1410) {y = 1410 - Math.abs(Math.sin(d * 9)) * 30 * Math.exp(-d * 3); x = x0 + (random(`gv${k}`) - .5) * 160;}
            return <ellipse key={k} cx={x} cy={y} rx={13} ry={10} fill={MAIZ} stroke="#B08010" strokeWidth={2} />;})}
        </svg>
      </Estela>
      <Chip x={540} y={700} t0={a + .4} txt="lo que come" col={COL.verde} size={50} />
    </AbsoluteFill>
  );
};
/* S4 · la yema: se va poniendo naranja a medida que entra maíz amarillo */
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const yemas = ["#F8E07A", "#F6B21E", "#F0801A"];
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={165} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {yemas.map((y, k) => <g key={k} transform={`translate(${200 + k * 340},1100) scale(${sp(t, a + .3 + k * L * .25, 10)})`}>
          <Abierto x={0} y={0} s={.95} yema={y} />
          {Array.from({length: k + 1}, (_, j) => <ellipse key={j} cx={-40 + j * 40} cy={230} rx={18} ry={14} fill={MAIZ} stroke="#B08010" strokeWidth={2} />)}
        </g>)}
        <path d="M150,1450 L930,1450" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={P(lt, 1, 1.5)} />
        <path d="M930,1450 l-30,-20 m30,20 l-30,20" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={P(lt, 1, 1.5)} />
        <text x={540} y={1530} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff" textAnchor="middle" opacity={P(lt, 1.2, 1.6)}>más pigmentos en la comida</text>
      </svg>
      <Chip x={540} y={700} t0={a + .4} txt="la yema" col={COL.ambar} size={50} />
      <Chip x={540} y={1650} t0={a + L * .6} txt="maíz amarillo → yema más naranja" col={MAIZ} size={38} />
    </AbsoluteFill>
  );
};
/* S5 · sin gallo también pone; pero no sale pollito */
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const cae = ease(P(lt, .8, 1.4));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={166} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(800,850) scale(${.55 * sp(t, a + .1, 10)})`}>
          <Gallina x={0} y={0} col="#C8501E" t={t} gallo />
        </g>
        <g transform={`translate(800,850) scale(${sp(t, a + .5, 10)})`}><path d="M-170,-150 L170,150 M170,-150 L-170,150" stroke={COL.rojo} strokeWidth={26} strokeLinecap="round" opacity={P(lt, .5, .7)} /></g>
        <Gallina x={330} y={1150} s={1} col="#B0502A" t={t} />
        <Huevo x={250} y={lerp(1250, 1440, cae)} s={.6 * P(lt, .7, .8)} col={CAFE} />
        <g opacity={P(lt, L * .55, L * .65)}>
          <g transform="translate(700,1450) scale(.8)"><circle r={70} fill="#FFE07A" /><circle cx={50} cy={-70} r={46} fill="#FFE07A" /><path d="M90,-72 l26,8 l-26,8Z" fill="#F2A02A" /><circle cx={60} cy={-80} r={6} fill="#1A1A1A" /></g>
          <path d="M600,1340 L820,1560 M820,1340 L600,1560" stroke={COL.rojo} strokeWidth={20} strokeLinecap="round" />
        </g>
      </svg>
      <Chip x={800} y={620} t0={a + .4} txt="sin gallo" col={COL.violeta} size={44} />
      <Chip x={330} y={1640} t0={a + 1.2} txt="igual pone ✓" col={COL.verde} size={42} />
    </AbsoluteFill>
  );
};
/* S6 · un día entero: reloj que da la vuelta y el huevo crece adentro */
const S6: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const u = ease(P(lt, .3, L * .85));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={167} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1150) scale(${sp(t, a + .05, 10)})`}>
          <circle r={360} fill="rgba(10,15,36,.6)" stroke="#fff" strokeWidth={14} />
          {Array.from({length: 24}, (_, k) => {const an = k / 24 * Math.PI * 2 - Math.PI / 2; return <line key={k} x1={Math.cos(an) * 320} y1={Math.sin(an) * 320} x2={Math.cos(an) * (k % 6 ? 340 : 300)} y2={Math.sin(an) * (k % 6 ? 340 : 300)} stroke="#fff" strokeWidth={k % 6 ? 5 : 10} />;})}
          <path d={`M0,0 L0,-330 A330,330 0 ${u > .5 ? 1 : 0} 1 ${Math.sin(u * Math.PI * 2) * 330},${-Math.cos(u * Math.PI * 2) * 330}Z`} fill={COL.cyan} opacity={.25} />
          <line x1={0} y1={0} x2={Math.sin(u * Math.PI * 2) * 300} y2={-Math.cos(u * Math.PI * 2) * 300} stroke={COL.cyan} strokeWidth={14} strokeLinecap="round" />
          <Huevo x={0} y={0} s={lerp(.15, 1, u)} col={mix("#F8E8C8", CAFE, u)} />
        </g>
      </svg>
      <Chip x={540} y={660} t0={a + .3} txt="≈ 1 día por huevo" col={COL.cyan} size={50} />
    </AbsoluteFill>
  );
};
/* S7 · calendario: un huevo por día */
const S7: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT();
  const dias = ["L", "M", "M", "J", "V"];
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={168} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {dias.map((d, k) => {const x = 140 + k * 200, s = sp(t, a + .15 + k * .22, 8, 200);
          return <g key={k}>
            <rect x={x - 85} y={900} width={170} height={420} rx={26} fill="rgba(10,15,36,.55)" stroke="#fff" strokeWidth={5} />
            <text x={x} y={980} fontFamily={FONT} fontWeight={900} fontSize={60} fill="#fff" textAnchor="middle">{d}</text>
            <Huevo x={x} y={1170} s={.6 * s} col={k % 2 ? BLANCO : CAFE} />
          </g>;})}
      </svg>
      <Chip x={540} y={700} t0={a + .4} txt="máximo 1 al día" col={COL.verde} size={50} />
    </AbsoluteFill>
  );
};
/* S8 · pregunta */
const S8: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={169} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Huevo x={380} y={1050} s={sp(t, a, 10)} col={CAFE} rot={Math.sin(t * 3) * 6} />
        <Huevo x={700} y={1050} s={sp(t, a + .15, 10)} col={BLANCO} rot={-Math.sin(t * 3) * 6} />
      </svg>
      {["Café 🟤", "Blanco ⚪"].map((o, i) => (
        <div key={i} style={{position: "absolute", left: 540, top: 1400 + i * 150, translate: "-50% -50%", scale: String(sp(t, a + .3 + i * .15, 10)), fontFamily: FONT, fontWeight: 800, fontSize: 54,
          color: "#fff", background: "rgba(10,15,36,.7)", border: `4px solid ${i ? COL.cyan : COL.ambar}`, padding: "20px 56px", borderRadius: 26, whiteSpace: "nowrap"}}>{o}</div>
      ))}
    </AbsoluteFill>
  );
};

export const HuevoColor: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const E = [S1, S2, S3, S4, S5, S6, S7];
  const dirs = ["left", "zoom", "up", "left", "zoom", "up", "left"] as const;
  const lista = [
    {from: 0, to: ST[1], el: <S0 />, dir: "zoom" as const},
    ...E.map((C, k) => ({from: ST[k + 1], to: ST[k + 2], el: <C a={ST[k + 1]} b={b(k + 1)} />, dir: dirs[k]})),
    {from: ST[8], to: end + 3, el: <S8 a={ST[8]} />, dir: "zoom" as const},
  ];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[ST[2] + .6]}>
        <Escenas lista={lista} />
      </Camara>
      <Vineta />
      <Grano />
      <Pare tl={tl} />
      <Subtitulos tl={tl} />
      <Progreso tl={tl} />
      <AvisoSeguir t0={ST[3] + .3} />
      <Seguir t0={ST[9]} t1={end + .2} />
      <Firma tl={tl} msg="Comparta este video con alguien que tenga gallinas." />
    </AbsoluteFill>
  );
};
