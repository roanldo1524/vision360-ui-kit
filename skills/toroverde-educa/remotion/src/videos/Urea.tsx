/* 2026-12-10-2 · «La urea que se va al aire» — suelo y nutrición.
   Datos reales: la urea se hidroliza por la enzima ureasa del suelo a amonio (carbonato de amonio); en superficie, con pH local alto,
   parte pasa a amoníaco (NH₃) gaseoso y se volatiliza. Aumenta con temperatura, viento, suelo húmedo que se seca, y rastrojo
   (mucha ureasa). Manejo: incorporar, aplicar antes de lluvia suave o riego que la lleve al suelo, evitar rastrojo y horas calientes. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {AvisoSeguir, Camara, Chip, COL, Escenas, Firma, Fondo, Grano, Numero, P, Pare, Progreso, Puntos, Seguir, Subtitulos, Timeline, Vineta, clamp01, ease, glow, lerp, sp, useT, FONT} from "../kit";

const TIERRA = "#3B2616", TIERRA2 = "#2A1A0E", GAS = "#9FF2D8";

const Suelo: React.FC<{y: number; seed: string}> = ({y, seed}) => (
  <g><rect y={y} width={1080} height={1920 - y} fill={TIERRA} />
    {Array.from({length: 50}, (_, k) => <circle key={k} cx={random(seed + k) * 1080} cy={y + 20 + random(seed + "y" + k) * (1900 - y)} r={4 + random(seed + "r" + k) * 10} fill={TIERRA2} />)}
    <rect y={y - 6} width={1080} height={14} fill="#5A3A1E" /></g>
);
const Grano_: React.FC<{x: number; y: number; r?: number; op?: number}> = ({x, y, r = 16, op = 1}) => (
  <g opacity={op}><circle cx={x} cy={y} r={r} fill="#F6F7FA" stroke="#C8CCD6" strokeWidth={2} /><circle cx={x - r * .3} cy={y - r * .3} r={r * .3} fill="#fff" /></g>
);
const Vapor: React.FC<{x: number; y: number; t: number; k: number; op?: number; h?: number}> = ({x, y, t, k, op = 1, h = 500}) => {
  const u = ((t * .5 + k * .17) % 1 + 1) % 1;
  return <path d={`M${x},${y - u * h} q20,-30 0,-60 q-20,-30 0,-60`} stroke={GAS} strokeWidth={10 * (1 - u) + 2} fill="none" strokeLinecap="round" opacity={op * (1 - u) * .9} style={{filter: glow(GAS, 10)}} />;
};
const Mata: React.FC<{x: number; y: number; s?: number; t: number; palida?: number}> = ({x, y, s = 1, t, palida = 0}) => {
  const c = palida > .5 ? "#B8C86A" : "#4FBF6A";
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M0,0 L0,-360" stroke={c} strokeWidth={12} />
    {[-300, -220, -140, -60].map((yy, k) => [-1, 1].map((d) => <path key={`${k}${d}`} d={`M0,${yy} C${d * 80},${yy - 60} ${d * 180},${yy - 20} ${d * 220},${yy + 40 + Math.sin(t * 1.4 + k) * 6}`} stroke={c} strokeWidth={16} fill="none" strokeLinecap="round" />))}
  </g>;
};

/* S0 · gancho: la mano riega la urea al voleo; los granos caen con gravedad y empiezan a soltar gas */
const S0: React.FC<{b: number}> = ({b}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fondo tint={GAS} seed={91} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Suelo y={1450} seed="s0" />
        <g transform={`translate(${lerp(120, 180, Math.sin(t * 4) * .5 + .5)},800) rotate(${Math.sin(t * 4) * 15})`}>
          <path d="M0,0 l0,-70 a18,18 0 0 1 36,0 l0,50 l70,0 l10,80 l-116,10Z" fill="#FFE0C2" stroke="#3A2A1E" strokeWidth={5} /></g>
        {Array.from({length: 26}, (_, k) => {const t0 = .2 + k * .06, d = t - t0; if (d < 0) return null;
          const vx = 500 + random(`vx${k}`) * 500, vy = -300 - random(`vy${k}`) * 300, x = 220 + vx * d, y0 = 800 + vy * d + .5 * 2400 * d * d;
          const yf = 1440 - random(`yf${k}`) * 30, y = Math.min(y0, yf), xf = y0 >= yf ? 220 + vx * ((-vy + Math.sqrt(vy * vy + 2 * 2400 * (yf - 800))) / 2400) : x;
          return <g key={k}><Grano_ x={y0 >= yf ? xf : x} y={y} r={13} />{y0 >= yf && t > 2.2 && <Vapor x={xf} y={y - 10} t={t} k={k} op={P(t, 2.2, 3)} h={400} />}</g>;})}
      </svg>
    </AbsoluteFill>
  );
};
/* S1 · la ureasa corta la urea → amonio */
const S1: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const corta = ease(P(lt, 1.2, L * .7));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={92} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1150) scale(${sp(t, a, 11) * (1 - corta * .3)})`} opacity={1 - corta}>
          <Grano_ x={0} y={0} r={200} />
          <text y={30} fontFamily={FONT} fontWeight={900} fontSize={80} fill="#5A6170" textAnchor="middle">urea</text>
        </g>
        {Array.from({length: 4}, (_, k) => {const an = k / 4 * Math.PI * 2 + .4, r = lerp(520, 230, ease(P(lt, .3, 1.3))), boca = Math.abs(Math.sin(lt * 8 + k)) * 30;
          return <g key={k} transform={`translate(${540 + Math.cos(an) * r},${1150 + Math.sin(an) * r}) rotate(${an * 57 + 180})`} opacity={1 - corta}>
            <path d={`M0,0 L60,${-boca} A70,70 0 1 0 60,${boca}Z`} fill={COL.magenta} style={{filter: glow(COL.magenta, 12)}} /></g>;})}
        {corta > 0 && Array.from({length: 10}, (_, k) => {const an = k / 10 * Math.PI * 2, r = 80 + corta * 260;
          return <g key={k} transform={`translate(${540 + Math.cos(an) * r},${1150 + Math.sin(an) * r})`} opacity={corta}>
            <circle r={52} fill="#FFD23F" /><text y={14} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#3A2A00" textAnchor="middle">NH₄⁺</text></g>;})}
      </svg>
      <Chip x={270} y={700} t0={a + .6} txt="ureasa" col={COL.magenta} size={44} />
      <Chip x={540} y={1700} t0={a + L * .7} txt="amonio" col="#FFD23F" size={46} />
    </AbsoluteFill>
  );
};
/* S2 · en la superficie: parte se vuelve gas y sube */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint={GAS} seed={93} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Suelo y={1350} seed="s2" />
        {Array.from({length: 14}, (_, k) => {const x = 60 + k * 72, u = ((lt * .4 + random(`g${k}`)) % 1 + 1) % 1, y = lerp(1330, 650, u);
          return <g key={k} opacity={P(lt, .2, .6) * (1 - u)}><circle cx={x + Math.sin(u * 10 + k) * 20} cy={y} r={36} fill="rgba(159,242,216,.25)" stroke={GAS} strokeWidth={4} />
            <text x={x + Math.sin(u * 10 + k) * 20} y={y + 10} fontFamily={FONT} fontWeight={800} fontSize={24} fill="#fff" textAnchor="middle">NH₃</text></g>;})}
        {Array.from({length: 14}, (_, k) => <circle key={k} cx={60 + k * 72} cy={1340} r={22} fill="#FFD23F" />)}
      </svg>
      <Chip x={540} y={1600} t0={a + .5} txt="amoníaco: se escapa al aire" col={GAS} size={42} />
    </AbsoluteFill>
  );
};
/* S3 · cuándo pasa más: calor, viento, suelo apenas húmedo, rastrojo */
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const items = [{n: "calor", c: COL.ambar}, {n: "viento", c: "#CFE9FF"}, {n: "suelo apenas húmedo", c: COL.cyan}, {n: "rastrojo", c: "#D9B86A"}];
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={94} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {items.map((it, k) => {const x = k % 2 ? 790 : 290, y = 860 + Math.floor(k / 2) * 420, s = sp(t, a + .3 + k * L * .18, 10);
          return <g key={k} transform={`translate(${x},${y}) scale(${s})`}>
            <circle r={150} fill="rgba(255,255,255,.06)" stroke={it.c} strokeWidth={8} />
            {k === 0 && <g><circle r={60} fill={COL.ambar} style={{filter: glow(COL.ambar, 20)}} />{Array.from({length: 8}, (_, j) => {const an = j / 8 * 6.28 + lt; return <line key={j} x1={Math.cos(an) * 80} y1={Math.sin(an) * 80} x2={Math.cos(an) * 110} y2={Math.sin(an) * 110} stroke={COL.ambar} strokeWidth={10} strokeLinecap="round" />;})}</g>}
            {k === 1 && [0, 1, 2].map((j) => <path key={j} d={`M${-90 + ((lt * 120 + j * 40) % 60)},${-40 + j * 40} q60,-20 120,0 t60,0`} stroke="#CFE9FF" strokeWidth={10} fill="none" strokeLinecap="round" />)}
            {k === 2 && [[-40, -10], [30, 20], [-10, 50]].map(([dx, dy], j) => <path key={j} d={`M${dx},${dy - 40} C${dx + 24},${dy} ${dx + 20},${dy + 20} ${dx},${dy + 20} C${dx - 20},${dy + 20} ${dx - 24},${dy} ${dx},${dy - 40}Z`} fill={COL.cyan} opacity={.4 + .6 * Math.abs(Math.sin(lt * 2 + j))} />)}
            {k === 3 && Array.from({length: 9}, (_, j) => <line key={j} x1={-90 + j * 20} y1={50 - (j % 3) * 30} x2={-40 + j * 20} y2={-60 + (j % 2) * 30} stroke="#D9B86A" strokeWidth={10} strokeLinecap="round" />)}
            <text y={200} fontFamily={FONT} fontWeight={800} fontSize={k === 2 ? 34 : 42} fill="#fff" textAnchor="middle">{it.n}</text>
          </g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};
/* S4 · nitrógeno comprado que la mata no recibe: el bulto se vacía hacia arriba, la mata se queda pálida */
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const sale = ease(P(lt, .3, L * .8));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.rojo} seed={95} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Suelo y={1550} seed="s4" />
        <g transform="translate(300,1250)">
          <path d="M-170,-230 L170,-230 L190,290 L-190,290Z" fill="#E9E4DA" stroke="#B8B0A0" strokeWidth={8} />
          <rect x={-150} y={290 - 480 * (1 - sale * .5)} width={300} height={480 * (1 - sale * .5)} fill="#F6F7FA" opacity={.6} />
          <text y={80} fontFamily={FONT} fontWeight={900} fontSize={160} fill="#2B6CFF" textAnchor="middle">N</text>
        </g>
        {Array.from({length: 14}, (_, k) => {const u = ((lt * .6 + k / 14) % 1 + 1) % 1; return <circle key={k} cx={300 + Math.sin(u * 8 + k) * 60} cy={lerp(1000, 600, u)} r={16} fill={GAS} opacity={(1 - u) * P(lt, .3, .6)} />;})}
        <Mata x={800} y={1560} s={1.1} t={t} palida={sale} />
      </svg>
      <Chip x={800} y={1000} t0={a + L * .55} txt="la mata no lo recibe" col={COL.rojo} size={40} />
    </AbsoluteFill>
  );
};
/* S5 · 1) tápela: la tierra cae sobre los granos y el gas se corta */
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const tapa = ease(P(lt, .8, L * .7));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={96} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Suelo y={1350} seed="s5" />
        {Array.from({length: 10}, (_, k) => <g key={k}><Grano_ x={100 + k * 95} y={1336} r={14} />{tapa < .9 && <Vapor x={100 + k * 95} y={1320} t={t} k={k} op={1 - tapa} h={300} />}</g>)}
        {Array.from({length: 60}, (_, k) => {const x = random(`tp${k}`) * 1080, t0 = .8 + random(`tt${k}`) * 1.4, d = Math.max(0, lt - t0); const y = Math.min(1310 + random(`ty${k}`) * 30, 900 + .5 * 2600 * d * d);
          return d > 0 ? <circle key={k} cx={x} cy={y} r={14 + random(`tr${k}`) * 12} fill="#5A3A1E" /> : null;})}
        <rect y={1340 - 40 * tapa} width={1080} height={40 * tapa} fill="#5A3A1E" />
      </svg>
      <Chip x={540} y={700} t0={a + .4} txt="tape la urea" col={COL.verde} size={46} />
    </AbsoluteFill>
  );
};
/* S6 · 2) antes de lluvia suave o riego: el agua la lleva a la tierra, hasta la raíz */
const S6: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const baja = ease(P(lt, 1, L * .85));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={97} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {[-1, 0, 1].map((k) => <ellipse key={k} cx={540 + k * 180} cy={700} rx={160} ry={90} fill="#C8D2E0" opacity={sp(t, a + .1 * k, 10)} />)}
        {Array.from({length: 30}, (_, k) => {const y = 780 + ((lt * 500 + random(`r${k}`) * 500) % 500); const x = 340 + random(`rx${k}`) * 400; return <line key={k} x1={x} y1={y} x2={x - 4} y2={y + 26} stroke={COL.cyan} strokeWidth={5} opacity={.7} />;})}
        <Suelo y={1300} seed="s6" />
        {[-1, 1].map((d) => <path key={d} d={`M540,1300 C${540 + d * 40},1450 ${540 + d * 160},1560 ${540 + d * 220},1760`} stroke="#E8D6B0" strokeWidth={14} fill="none" />)}
        <Mata x={540} y={1300} s={.7} t={t} />
        {Array.from({length: 8}, (_, k) => {const x = 200 + k * 95, y = lerp(1290, 1560 + (k % 3) * 40, baja); return <g key={k}>
          <circle cx={x} cy={y} r={lerp(14, 8, baja)} fill={baja > .3 ? "#FFD23F" : "#F6F7FA"} opacity={1 - P(baja, .85, 1) * .5} />
          <path d={`M${x},${y - 60} l0,40 m-12,-12 l12,12 l12,-12`} stroke={COL.cyan} strokeWidth={5} fill="none" opacity={baja > 0 && baja < .95 ? .8 : 0} /></g>;})}
      </svg>
      <Chip x={540} y={560} t0={a + .3} txt="lluvia suave o riego" col={COL.cyan} size={44} />
    </AbsoluteFill>
  );
};
/* S7 · 3) no sobre rastrojo ni en horas calientes; dosis del técnico */
const S7: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={98} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(290,1000) scale(${sp(t, a + .3, 10)})`}>
          <rect x={-180} y={-60} width={360} height={140} rx={20} fill="#3B2616" />
          {Array.from({length: 16}, (_, j) => <line key={j} x1={-170 + j * 22} y1={60 - (j % 3) * 30} x2={-120 + j * 22} y2={-40 + (j % 2) * 30} stroke="#D9B86A" strokeWidth={9} strokeLinecap="round" />)}
          {[-80, 0, 80].map((x, j) => <Grano_ key={j} x={x} y={-30} r={14} />)}
          <path d="M-170,-170 L170,170 M170,-170 L-170,170" stroke={COL.rojo} strokeWidth={26} strokeLinecap="round" opacity={sp(t, a + 1, 9)} />
          <text y={230} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff" textAnchor="middle">sobre rastrojo</text>
        </g>
        <g transform={`translate(790,1000) scale(${sp(t, a + L * .3, 10)})`}>
          <circle r={90} fill={COL.ambar} style={{filter: glow(COL.ambar, 30)}} />
          {Array.from({length: 10}, (_, j) => {const an = j / 10 * 6.28 + lt; return <line key={j} x1={Math.cos(an) * 115} y1={Math.sin(an) * 115} x2={Math.cos(an) * 150} y2={Math.sin(an) * 150} stroke={COL.ambar} strokeWidth={12} strokeLinecap="round" />;})}
          <path d="M-170,-170 L170,170 M170,-170 L-170,170" stroke={COL.rojo} strokeWidth={26} strokeLinecap="round" opacity={sp(t, a + L * .3 + .7, 9)} />
          <text y={230} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff" textAnchor="middle">horas calientes</text>
        </g>
      </svg>
      <Chip x={540} y={1560} t0={a + L * .65} txt="dosis: la que diga su técnico" col={COL.violeta} size={42} />
    </AbsoluteFill>
  );
};
/* S8 · pregunta */
const S8: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fondo tint={GAS} seed={99} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><g transform={`translate(540,950) scale(${sp(t, a, 11)})`}><Grano_ x={0} y={0} r={150} />
        {[0, 1, 2].map((k) => <Vapor key={k} x={-60 + k * 60} y={-140} t={t} k={k} h={300} />)}</g></svg>
      {["La tapo", "Antes de que llueva", "Al voleo, encima"].map((o, i) => (
        <div key={i} style={{position: "absolute", left: 540, top: 1320 + i * 140, translate: "-50% -50%", scale: String(sp(t, a + .3 + i * .15, 10)), fontFamily: FONT, fontWeight: 800, fontSize: 50,
          color: "#fff", background: "rgba(10,15,36,.7)", border: `4px solid ${[COL.verde, COL.cyan, COL.ambar][i]}`, padding: "18px 52px", borderRadius: 26, whiteSpace: "nowrap"}}>{o}</div>
      ))}
    </AbsoluteFill>
  );
};

export const UreaAire: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const E = [S1, S2, S3, S4, S5, S6, S7];
  const dirs = ["zoom", "up", "left", "zoom", "up", "left", "zoom"] as const;
  const lista = [
    {from: 0, to: ST[1], el: <S0 b={ST[1]} />, dir: "zoom" as const},
    ...E.map((C, k) => ({from: ST[k + 1], to: ST[k + 2], el: <C a={ST[k + 1]} b={b(k + 1)} />, dir: dirs[k]})),
    {from: ST[8], to: end + 3, el: <S8 a={ST[8]} />, dir: "up" as const},
  ];
  const sol = [ST[5], ST[6], ST[7]];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={sol}>
        <Escenas lista={lista} />
      </Camara>
      {sol.map((d, i) => <Numero key={i} n={i + 1} total={3} t0={d} />)}
      <Vineta />
      <Grano />
      <Pare tl={tl} />
      <Subtitulos tl={tl} />
      <Puntos inicios={sol} />
      <Progreso tl={tl} />
      <AvisoSeguir t0={ST[3] + 1.2} />
      <Seguir t0={ST[9]} t1={end + .2} />
      <Firma tl={tl} msg="Comparta este video con quien abona su cultivo." />
    </AbsoluteFill>
  );
};
