/* 2026-12-10-3 · «La vaca NO tiene 4 estómagos» — fuera del nicho (animales de la finca).
   Datos reales: un solo estómago con 4 compartimentos (rumen, retículo, omaso, abomaso = estómago "verdadero", glandular, parecido al nuestro).
   Rumen de una vaca adulta: del orden de 100–200 litros. Microbios del rumen (miles de millones por mililitro) fermentan la fibra que la vaca
   no digiere sola. Rumia: regurgita el bolo y lo vuelve a masticar; rumia típica 7–10 h al día. Saliva: más de 100 L/día, con bicarbonato
   que amortigua la acidez del rumen. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {AvisoSeguir, Camara, Chip, COL, Escenas, Firma, Fondo, Grano, P, Pare, Progreso, Seguir, Subtitulos, Timeline, Vineta, clamp01, ease, glow, lerp, sp, useT, FONT} from "../kit";

const PASTO = "#6FBF4A", RUMEN = "#7FE0A0", RET = "#FFB347", OMA = "#E78BFF", ABO = "#FF6B8A";
const PARTES = [{n: "rumen", c: RUMEN}, {n: "retículo", c: RET}, {n: "omaso", c: OMA}, {n: "abomaso", c: ABO}];

const Vaca: React.FC<{x: number; y: number; s?: number; t: number; rayos?: number; mastica?: number}> = ({x, y, s = 1, t, rayos = 0, mastica = 0}) => {
  const jaw = Math.sin(t * 9) * 10 * mastica;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {[-170, -90, 120, 200].map((lx, k) => <rect key={k} x={lx} y={60} width={44} height={200} rx={16} fill="#F4F1EA" stroke="#2A2A2A" strokeWidth={4} />)}
      {[-170, -90, 120, 200].map((lx, k) => <rect key={`h${k}`} x={lx} y={240} width={44} height={30} rx={8} fill="#2A2A2A" />)}
      <path d={`M260,-40 C320,0 330,80 ${300 + Math.sin(t * 2) * 10},150`} stroke="#2A2A2A" strokeWidth={10} fill="none" />
      <ellipse cx={20} cy={-20} rx={290} ry={150} fill="#F4F1EA" stroke="#2A2A2A" strokeWidth={6} opacity={1 - rayos * .55} />
      {rayos < .9 && [[-80, -80, 70, 50], [120, -10, 80, 60], [10, 60, 50, 30]].map(([cx, cy, rx, ry], k) => <ellipse key={k} cx={cx} cy={cy} rx={rx} ry={ry} fill="#2A2A2A" opacity={1 - rayos} />)}
      {rayos > 0 && <ellipse cx={20} cy={-20} rx={290} ry={150} fill="none" stroke={COL.cyan} strokeWidth={6} opacity={rayos} style={{filter: glow(COL.cyan, 16)}} />}
      <g transform="translate(-290,-80)">
        <path d="M0,0 C-40,-40 -60,-30 -90,-60" stroke="#2A2A2A" strokeWidth={0} />
        <path d="M30,-30 L-60,-80 L-130,-40 L-150,40 L-110,90 L-30,90 Z" fill="#F4F1EA" stroke="#2A2A2A" strokeWidth={6} />
        <path d={`M-150,40 L-110,${90 + jaw} L-40,${80 + jaw * .5}`} stroke="#2A2A2A" strokeWidth={6} fill="#F4C8C0" />
        <ellipse cx={-130} cy={50} rx={34} ry={26} fill="#F4C8C0" stroke="#2A2A2A" strokeWidth={4} />
        <circle cx={-70} cy={-20} r={9} fill="#2A2A2A" />
        <path d="M-40,-75 L-10,-110 M-90,-75 L-110,-110" stroke="#D9C9A0" strokeWidth={10} strokeLinecap="round" />
        <ellipse cx={-10} cy={-60} rx={34} ry={14} fill="#F4F1EA" stroke="#2A2A2A" strokeWidth={4} transform="rotate(-30,-10,-60)" />
      </g>
    </g>
  );
};
/* estómago con 4 partes, dentro del cuerpo (dibujo): luz = qué parte se ilumina; lleno 0..1 del rumen */
const Estomago: React.FC<{x: number; y: number; s?: number; luz?: number; lleno?: number; op?: number}> = ({x, y, s = 1, luz = -1, lleno = 1, op = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
    <clipPath id="rumclip"><path d="M-40,-110 C120,-150 220,-60 200,40 C180,120 40,130 -40,90 C-100,50 -100,-80 -40,-110Z" /></clipPath>
    <path d="M-40,-110 C120,-150 220,-60 200,40 C180,120 40,130 -40,90 C-100,50 -100,-80 -40,-110Z" fill="rgba(127,224,160,.15)" stroke={RUMEN} strokeWidth={luz === 0 ? 10 : 6} style={{filter: luz === 0 ? glow(RUMEN, 20) : undefined}} />
    <g clipPath="url(#rumclip)"><rect x={-110} y={130 - 260 * lleno} width={330} height={260} fill={RUMEN} opacity={.55} /></g>
    <circle cx={-110} cy={-40} r={44} fill={RET} opacity={luz === 1 ? 1 : .55} style={{filter: luz === 1 ? glow(RET, 20) : undefined}} />
    {Array.from({length: 7}, (_, k) => <path key={k} d={`M${-130 + (k % 3) * 18},${-60 + Math.floor(k / 3) * 18} l8,-6 l8,6 l0,10 l-8,6 l-8,-6Z`} fill="none" stroke="#8A5A10" strokeWidth={2} />)}
    <circle cx={-150} cy={40} r={40} fill={OMA} opacity={luz === 2 ? 1 : .55} style={{filter: luz === 2 ? glow(OMA, 20) : undefined}} />
    {[-14, 0, 14].map((d) => <path key={d} d={`M${-170},${40 + d} L${-130},${40 + d}`} stroke="#7A2A8A" strokeWidth={3} />)}
    <path d="M-150,80 C-110,140 -20,150 40,130" stroke={ABO} strokeWidth={luz === 3 ? 44 : 34} fill="none" strokeLinecap="round" opacity={luz === 3 ? 1 : .6} style={{filter: luz === 3 ? glow(ABO, 20) : undefined}} />
  </g>
);

/* S0 · gancho: 4 estómagos → ¡Espere! → uno solo con 4 partes */
const S0: React.FC<{b: number}> = ({b}) => {
  const t = useT();
  const une = ease(P(t, 3.3, 4.3));
  return (
    <AbsoluteFill>
      <Fondo tint={RUMEN} seed={101} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Vaca x={560} y={1450} s={1.25 * sp(t, .05, 11)} t={t} />
        {[0, 1, 2, 3].map((k) => {const x0 = 180 + k * 240, y0 = 820, x = lerp(x0, 540, une), y = lerp(y0, 860, une);
          return <g key={k} transform={`translate(${x},${y}) scale(${sp(t, .5 + k * .2, 9) * (1 - une * .5)})`} opacity={1 - une}>
            <path d="M-70,-50 C20,-90 90,-30 80,30 C70,80 -20,90 -60,50 C-100,10 -110,-30 -70,-50Z" fill={PARTES[k].c} stroke="#fff" strokeWidth={5} />
            <text y={140} fontFamily={FONT} fontWeight={900} fontSize={70} fill="#fff" textAnchor="middle">{k + 1}</text></g>;})}
        {une > 0 && <Estomago x={540} y={860} s={1.3 * une} luz={-1} />}
      </svg>
      {une > .5 && <Chip x={540} y={1110} t0={3.9} txt="1 estómago, 4 partes" col={RUMEN} size={46} />}
    </AbsoluteFill>
  );
};
/* S1 · el rumen se llena: más de 100 litros, como 5 baldes de 20 litros */
const S1: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const ll = ease(P(lt, .3, L * .85));
  return (
    <AbsoluteFill>
      <Fondo tint={RUMEN} seed={102} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Vaca x={560} y={1050} s={1.25} t={t} rayos={P(lt, 0, .5)} />
        <Estomago x={600} y={1020} s={1.15} luz={0} lleno={ll} />
        {[0, 1, 2, 3, 4].map((k) => {const f = clamp01(ll * 5 - k); return <g key={k} transform={`translate(${170 + k * 185},1580) scale(${sp(t, a + .2 + k * .1, 10)})`}>
          <path d="M-60,-70 L60,-70 L48,70 L-48,70Z" fill="rgba(255,255,255,.1)" stroke="#fff" strokeWidth={5} />
          <path d={`M${-48 - 12 * f},${70 - 140 * f} L${48 + 12 * f},${70 - 140 * f} L48,70 L-48,70Z`} fill={RUMEN} opacity={.8} />
          <text y={115} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#fff" textAnchor="middle">20 L</text></g>;})}
        <text x={540} y={1800} fontFamily={FONT} fontWeight={900} fontSize={90} fill="#fff" textAnchor="middle" style={{filter: glow(RUMEN, 16)}}>{Math.round(ll * 100)}+ litros</text>
      </svg>
      <Chip x={300} y={700} t0={a + .4} txt="rumen" col={RUMEN} size={46} />
      <Chip x={850} y={700} t0={a + .6} txt="(dibujo)" col="#9AA3B5" size={30} />
    </AbsoluteFill>
  );
};
/* S2 · dentro del rumen: microbios deshacen el pasto */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: "radial-gradient(70% 55% at 50% 55%, #1E5A3A 0%, #071A12 100%)"}} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 14}, (_, k) => {const d = clamp01((lt - .5 - k * .15) / (L * .6)), x = 100 + random(`fx${k}`) * 880, y = 700 + random(`fy${k}`) * 1000, r = random(`fr${k}`) * 180;
          return <g key={k} opacity={1 - d * .9}>{[0, 1, 2, 3].map((j) => <line key={j} x1={x + j * 40 * (1 + d)} y1={y + j * 6} x2={x + j * 40 * (1 + d) + 36 * (1 - d)} y2={y + j * 6 - 8} stroke={PASTO} strokeWidth={14 * (1 - d * .6)} strokeLinecap="round" transform={`rotate(${r},${x},${y})`} />)}</g>;})}
        {Array.from({length: 70}, (_, k) => {const x = random(`mx${k}`) * 1080 + Math.sin(t * 2 + k) * 20, y = 650 + random(`my${k}`) * 1150 + Math.cos(t * 1.7 + k) * 20, s = sp(t, a + random(`ms${k}`) * 1.2, 10);
          const c = [COL.magenta, COL.cyan, COL.ambar, "#FFFFFF"][k % 4];
          return k % 3 ? <ellipse key={k} cx={x} cy={y} rx={16 * s} ry={9 * s} fill={c} opacity={.85} transform={`rotate(${k * 37 + t * 40},${x},${y})`} /> : <circle key={k} cx={x} cy={y} r={9 * s} fill={c} opacity={.85} />;})}
      </svg>
      <Chip x={540} y={660} t0={a + .4} txt="miles de millones de microbios" col={COL.magenta} size={40} />
    </AbsoluteFill>
  );
};
/* S3 · rumia: el bolo sube a la boca y mastica */
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const u = ease(P(lt, .3, 1.6));
  const px = lerp(620, 170, u), py = lerp(1000, 1010 - Math.sin(u * Math.PI) * 120, u);
  return (
    <AbsoluteFill>
      <Fondo tint={RET} seed={103} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Vaca x={600} y={1150} s={1.3} t={t} rayos={.8} mastica={P(lt, 1.6, 2)} />
        <Estomago x={640} y={1120} s={1.1} luz={0} op={.6} />
        <path d="M600,1050 C450,980 300,960 180,1010" stroke="#fff" strokeWidth={6} strokeDasharray="14 12" fill="none" opacity={.6} />
        {u < 1 && <circle cx={px} cy={py} r={38} fill={PASTO} stroke="#2E6A2A" strokeWidth={6} style={{filter: glow(PASTO, 12)}} />}
      </svg>
      <Chip x={540} y={700} t0={a + .3} txt="vuelve a la boca" col={RET} size={44} />
    </AbsoluteFill>
  );
};
/* S4 · 8 horas al día rumiando: reloj de 24 h que se llena */
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a;
  const f = ease(P(lt, .2, 1.8)) * 8 / 24;
  const end = -Math.PI / 2 + f * Math.PI * 2;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={104} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1150) scale(${sp(t, a, 11)})`}>
          <circle r={330} fill="#101A33" stroke="#fff" strokeWidth={12} />
          <path d={`M0,0 L0,-300 A300,300 0 ${f > .5 ? 1 : 0} 1 ${Math.cos(end) * 300},${Math.sin(end) * 300}Z`} fill={COL.violeta} opacity={.8} />
          {Array.from({length: 24}, (_, k) => {const an = k / 24 * Math.PI * 2; return <line key={k} x1={Math.sin(an) * 300} y1={-Math.cos(an) * 300} x2={Math.sin(an) * (k % 6 ? 280 : 255)} y2={-Math.cos(an) * (k % 6 ? 280 : 255)} stroke="#fff" strokeWidth={k % 6 ? 4 : 8} />;})}
          <text y={40} fontFamily={FONT} fontWeight={900} fontSize={140} fill="#fff" textAnchor="middle">{Math.round(f * 24)} h</text>
        </g>
      </svg>
      <Chip x={540} y={1620} t0={a + 1.2} txt="de 24 horas del día" col={COL.violeta} size={42} />
    </AbsoluteFill>
  );
};
/* S5 · saliva: más de 100 litros; medidor de acidez que vuelve a la calma */
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const ll = ease(P(lt, .3, L * .6)), calma = ease(P(lt, L * .55, L * .9));
  const ang = lerp(-70, 10, calma) + Math.sin(t * 8) * 3;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={105} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 18}, (_, k) => {const u = ((lt * .9 + k / 18) % 1 + 1) % 1; const x = 200 + (k % 6) * 60;
          return <path key={k} d={`M${x},${700 + u * 500} c14,20 14,34 0,40 c-14,-6 -14,-20 0,-40Z`} fill="#CFF4FF" opacity={(1 - u) * .9} />;})}
        <g transform="translate(330,1450)">
          <path d="M-170,-200 L170,-200 L140,200 L-140,200Z" fill="rgba(255,255,255,.1)" stroke="#fff" strokeWidth={8} />
          <path d={`M${-140 - 30 * ll},${200 - 400 * ll} L${140 + 30 * ll},${200 - 400 * ll} L140,200 L-140,200Z`} fill="#CFF4FF" opacity={.75} />
          <text y={270} fontFamily={FONT} fontWeight={900} fontSize={56} fill="#fff" textAnchor="middle">{Math.round(ll * 100)}+ L</text>
        </g>
        <g transform="translate(800,1350)">
          <path d="M-180,0 A180,180 0 0 1 180,0" stroke="url(#acid)" strokeWidth={40} fill="none" />
          <defs><linearGradient id="acid" x1="0" x2="1"><stop offset="0" stopColor={COL.rojo} /><stop offset=".5" stopColor={COL.ambar} /><stop offset="1" stopColor={COL.verde} /></linearGradient></defs>
          <line x1={0} y1={0} x2={Math.sin(ang * Math.PI / 180) * 160} y2={-Math.cos(ang * Math.PI / 180) * 160} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
          <circle r={22} fill="#fff" />
          <text y={90} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff" textAnchor="middle">acidez</text>
        </g>
      </svg>
      <Chip x={540} y={660} t0={a + .4} txt="saliva al día" col={COL.cyan} size={46} />
    </AbsoluteFill>
  );
};
/* S6 · el recorrido: rumen → retículo → omaso → abomaso (el más parecido al nuestro) */
const S6: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const paso = clamp01(lt / (L * .85)) * 4, luz = Math.min(3, Math.floor(paso));
  const pts = [[160, 0], [-110, -40], [-150, 40], [0, 140]];
  const i = Math.min(2, Math.floor(paso)), f = ease(clamp01(paso - i));
  const bx = lerp(pts[i][0], pts[i + 1][0], paso >= 3 ? 1 : f), by = lerp(pts[i][1], pts[i + 1][1], paso >= 3 ? 1 : f);
  return (
    <AbsoluteFill>
      <Fondo tint={PARTES[luz].c} seed={106} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform="translate(620,1080) scale(2.2)">
          <Estomago x={0} y={0} s={1} luz={luz} />
          <circle cx={bx} cy={by} r={16} fill={PASTO} stroke="#fff" strokeWidth={3} style={{filter: glow(PASTO, 10)}} />
        </g>
      </svg>
      {PARTES.map((p, k) => <Chip key={k} x={[880, 260, 170, 640][k]} y={[860, 820, 1290, 1520][k]} t0={a + k * L * .21} txt={p.n} col={p.c} size={40} />)}
      <Chip x={540} y={1700} t0={a + L * .75} txt="el más parecido al nuestro" col={ABO} size={38} />
    </AbsoluteFill>
  );
};
/* S7 · pregunta */
const S7: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fondo tint={RUMEN} seed={107} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><Vaca x={580} y={1050} s={1.2 * sp(t, a, 11)} t={t} mastica={1} /></svg>
      {["¡No sabía!", "Ya lo sabía"].map((o, i) => (
        <div key={i} style={{position: "absolute", left: 540, top: 1440 + i * 150, translate: "-50% -50%", scale: String(sp(t, a + .3 + i * .15, 10)), fontFamily: FONT, fontWeight: 800, fontSize: 54,
          color: "#fff", background: "rgba(10,15,36,.7)", border: `4px solid ${i ? COL.cyan : RUMEN}`, padding: "20px 56px", borderRadius: 26, whiteSpace: "nowrap"}}>{o}</div>
      ))}
    </AbsoluteFill>
  );
};

export const VacaEstomago: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const E = [S1, S2, S3, S4, S5, S6];
  const dirs = ["up", "zoom", "left", "up", "zoom", "left"] as const;
  const lista = [
    {from: 0, to: ST[1], el: <S0 b={ST[1]} />, dir: "zoom" as const},
    ...E.map((C, k) => ({from: ST[k + 1], to: ST[k + 2], el: <C a={ST[k + 1]} b={b(k + 1)} />, dir: dirs[k]})),
    {from: ST[7], to: end + 3, el: <S7 a={ST[7]} />, dir: "zoom" as const},
  ];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[ST[4]]}>
        <Escenas lista={lista} />
      </Camara>
      <Vineta />
      <Grano />
      <Pare tl={tl} />
      <Subtitulos tl={tl} />
      <Progreso tl={tl} />
      <AvisoSeguir t0={ST[3] + .5} />
      <Seguir t0={ST[8]} t1={end + .2} />
      <Firma tl={tl} msg="Comparta este video con alguien que tenga ganado." />
    </AbsoluteFill>
  );
};
