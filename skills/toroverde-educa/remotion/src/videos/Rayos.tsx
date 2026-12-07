/* 2026-12-08-3 · «Los rayos abonan la tierra» — el rayo rompe el nitrógeno del aire y la lluvia lo baja como nitrato;
   pero aportan poquito: lo que más aporta son las bacterias de los nódulos del frijol y otras leguminosas (dato real).
   Paleta eléctrica: azul tormenta, amarillo rayo, cian, magenta. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {Camara, Chip, COL, Escenas, Firma, Fondo, P, Pregunta, Progreso, Subtitulos, Timeline, Vineta, back, ease, glow, lerp, useT, FONT} from "../kit";

const RAYO = "#FFE45C", N = "#5B8CFF", O = "#FF5A6E", VERDE = "#5BD46A";

const rayoPath = (x0: number, y0: number, x1: number, y1: number, seed: string, n = 9) => {
  let d = `M${x0},${y0}`;
  for (let k = 1; k <= n; k++) {
    const u = k / n, x = lerp(x0, x1, u) + (k < n ? (random(`${seed}${k}`) - .5) * 160 : 0), y = lerp(y0, y1, u);
    d += ` L${x},${y}`;
  }
  return d;
};
const Rayo: React.FC<{x0: number; y0: number; x1: number; y1: number; t0: number; t: number; seed: string; w?: number}> = ({x0, y0, x1, y1, t0, t, seed, w = 14}) => {
  const p = P(t, t0, t0 + .12), f = 1 - P(t, t0 + .12, t0 + .7);
  if (p <= 0 || f <= 0) return null;
  const d = rayoPath(x0, y0, x1, y1, seed);
  return <g opacity={f} style={{filter: glow(RAYO, 30)}}>
    <path d={d} stroke={RAYO} strokeWidth={w * 2.2} fill="none" opacity={.35} strokeDasharray="3000" strokeDashoffset={3000 * (1 - p)} />
    <path d={d} stroke="#FFFFFF" strokeWidth={w} fill="none" strokeLinejoin="round" strokeDasharray="3000" strokeDashoffset={3000 * (1 - p)} />
  </g>;
};

/* molécula: dos bolas unidas (N≡N) o NO₃ */
const N2: React.FC<{x: number; y: number; s?: number; rot?: number; sep?: number}> = ({x, y, s = 1, rot = 0, sep = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {sep < .3 && [-8, 0, 8].map((k) => <line key={k} x1={-22} y1={k} x2={22} y2={k} stroke="#CFE0FF" strokeWidth={4} opacity={1 - sep * 3} />)}
    <circle cx={-26 - sep * 90} r={26} fill={N} stroke="#CFE0FF" strokeWidth={3} />
    <circle cx={26 + sep * 90} r={26} fill={N} stroke="#CFE0FF" strokeWidth={3} />
    <text x={-26 - sep * 90} y={9} fontFamily={FONT} fontWeight={800} fontSize={26} fill="#fff" textAnchor="middle">N</text>
    <text x={26 + sep * 90} y={9} fontFamily={FONT} fontWeight={800} fontSize={26} fill="#fff" textAnchor="middle">N</text>
  </g>
);
const Nitrato: React.FC<{x: number; y: number; s?: number; op?: number}> = ({x, y, s = 1, op = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={op} style={{filter: glow(VERDE, 14)}}>
    {[0, 120, 240].map((a) => <circle key={a} cx={Math.cos(a * Math.PI / 180) * 34} cy={Math.sin(a * Math.PI / 180) * 34} r={17} fill={O} />)}
    <circle r={24} fill={N} stroke={VERDE} strokeWidth={5} />
  </g>
);
const Nube: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = "#2B3566"}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[[-120, 20, 90], [-30, -30, 120], [90, 0, 100], [180, 40, 70], [-210, 50, 60]].map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill={c} />)}
    <rect x={-270} y={40} width={520} height={90} rx={45} fill={c} />
  </g>
);
const Planta: React.FC<{x: number; y: number; s?: number; t: number; verde?: number}> = ({x, y, s = 1, t, verde = 1}) => {
  const c = verde > .5 ? VERDE : "#C9C46A";
  return <g transform={`translate(${x},${y}) scale(${s}) rotate(${Math.sin(t * 1.5) * 3})`}>
    <path d="M0,0 C4,-120 -4,-220 0,-330" stroke="#3FA055" strokeWidth={14} fill="none" />
    {[[-90, -1], [-170, 1], [-250, -1]].map(([yy, sd], k) => <path key={k} d={`M0,${yy} C${sd * 60},${yy - 70} ${sd * 150},${yy - 60} ${sd * 190},${yy - 10} C${sd * 120},${yy - 20} ${sd * 50},${yy - 10} 0,${yy}Z`}
      fill={c} stroke="#2E9E52" strokeWidth={3} />)}
  </g>;
};

/* S0 · tormenta + rayo que cae */
const S0: React.FC<{b: number}> = ({b}) => {
  const t = useT();
  const strikes = [.75, 1.7];
  const fl = Math.max(...strikes.map((s) => (t >= s ? Math.exp(-(t - s) * 9) : 0)));
  return (
    <AbsoluteFill>
      <Fondo tint={N} seed={21} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Nube x={lerp(300, 380, t / b)} y={560} s={1.2} />
        <Nube x={lerp(860, 780, t / b)} y={650} s={.9} c="#222B57" />
        {Array.from({length: 50}, (_, k) => {const y = ((t * 1400 + random(`ry${k}`) * 1400) % 1300) + 650; const x = random(`rx${k}`) * 1080; return <line key={k} x1={x} y1={y} x2={x - 10} y2={y + 40} stroke="#9FB6FF" strokeWidth={3} opacity={.35} />;})}
        <rect y={1600} width={1080} height={320} fill="#2A1C12" />
        <Rayo x0={420} y0={700} x1={560} y1={1600} t0={strikes[0]} t={t} seed="a" />
        <Rayo x0={760} y0={760} x1={700} y1={1600} t0={strikes[1]} t={t} seed="b" w={10} />
        <Planta x={300} y={1600} t={t} />
        <Planta x={820} y={1600} s={.85} t={t + 1} />
      </svg>
      <AbsoluteFill style={{background: "#EAF0FF", opacity: fl * .55}} />
      <Chip x={540} y={1760} t0={1.9} txt="¿abono del cielo?" col={RAYO} size={50} rot={-3} />
    </AbsoluteFill>
  );
};

/* S1 · aire lleno de N₂ que rebota en la hoja */
const S1: React.FC<{a: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint={N} seed={22} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 22}, (_, k) => {
          const x = (random(`nx${k}`) * 1300 + lt * (40 + k * 4)) % 1300 - 110, y = 560 + random(`ny${k}`) * 820 + Math.sin(lt * 2 + k) * 20;
          return <N2 key={k} x={x} y={y} s={.75 + random(`ns${k}`) * .5} rot={lt * 40 + k * 30} />;
        })}
        <Planta x={540} y={1750} s={1.3} t={t} verde={0} />
        {/* molécula que choca y rebota */}
        {(() => {const p = P(lt, .6, 1.6), q = P(lt, 1.6, 2.6); const x = lerp(1000, 640, ease(p)) + q * 300, y = lerp(1000, 1420, ease(p)) - q * 420;
          return <><N2 x={x} y={y} s={1.6} rot={lt * 200} />{p >= 1 && q < .5 && <circle cx={640} cy={1420} r={40 + q * 200} fill="none" stroke={O} strokeWidth={8} opacity={1 - q * 2} />}</>;})()}
      </svg>
      <Chip x={540} y={560} t0={a + .4} txt="78 % del aire es nitrógeno" col={N} size={46} />
      <div style={{position: "absolute", left: 760, top: 1360, fontFamily: FONT, fontWeight: 900, fontSize: 130, color: O, scale: String(back(P(lt, 1.6, 1.9))), textShadow: `0 0 40px ${O}`}}>✕</div>
    </AbsoluteFill>
  );
};

/* S2 · el rayo rompe el N₂ y lo une al oxígeno */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const hit = .5, sep = ease(P(lt, hit + .1, hit + .8)), une = ease(P(lt, L * .55, L * .8));
  return (
    <AbsoluteFill>
      <Fondo tint={RAYO} seed={23} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Rayo x0={540} y0={420} x1={540} y1={1080} t0={a + hit} t={t} seed="c" w={18} />
        {/* calor */}
        <circle cx={540} cy={1080} r={120 + 380 * P(lt, hit, hit + .4)} fill={RAYO} opacity={.35 * (1 - P(lt, hit + .2, hit + 1))} />
        {une < 1 && <g opacity={1 - une}><N2 x={540} y={1080} s={2.4} sep={sep} /></g>}
        {/* oxígenos que llegan */}
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const side = k < 3 ? -1 : 1, x0 = 540 + side * 470, y0 = 820 + (k % 3) * 260;
          const xt = 540 + side * 220 + Math.cos(k * 2.1) * 70, yt = 1080 + Math.sin(k * 2.1) * 70;
          return <circle key={k} cx={lerp(x0, xt, une)} cy={lerp(y0, yt, une)} r={28} fill={O} opacity={P(lt, L * .4, L * .5) * (1 - P(une, .95, 1))} />;
        })}
        {une > .9 && <><Nitrato x={320} y={1080} s={1.6 * back(P(une, .9, 1))} /><Nitrato x={760} y={1080} s={1.6 * back(P(une, .9, 1))} /></>}
      </svg>
      <Chip x={540} y={1500} t0={a + hit + .3} txt="más caliente que el sol por fuera" col={RAYO} size={42} />
      <Chip x={540} y={1640} t0={a + L * .82} txt="nitrógeno + oxígeno" col={VERDE} size={46} />
    </AbsoluteFill>
  );
};

/* S3 · la lluvia lo baja; la raíz lo toma y la planta se pone verde */
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const toma = P(lt, L * .5, L * .9);
  return (
    <AbsoluteFill>
      <Fondo tint={VERDE} seed={24} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <defs><linearGradient id="suelo3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A2F1C" /><stop offset="1" stopColor="#1E120B" /></linearGradient></defs>
        <Nube x={540} y={540} s={1.3} />
        <rect y={1180} width={1080} height={740} fill="url(#suelo3)" />
        {/* gotas con nitrato que caen y se meten al suelo */}
        {Array.from({length: 14}, (_, k) => {
          const u = (lt * .45 + random(`g${k}`)) % 1, x = 120 + random(`gx${k}`) * 840, y = lerp(660, 1500, u);
          return <g key={k}>
            <g transform={`translate(${x},${y}) scale(2)`}><path d="M0,-30 C16,-6 18,12 0,20 C-18,12 -16,-6 0,-30Z" fill="#7FB7FF" opacity={y < 1190 ? .55 : .2} /></g>
            <Nitrato x={x} y={y + 6} s={.62} op={P(lt, .2, .6)} />
          </g>;
        })}
        {/* raíces que se encienden */}
        {[[-1, 1], [0, 1.2], [1, 1]].map(([sd, l], k) => <path key={k} d={`M540,1190 C${540 + sd * 60},1350 ${540 + sd * 180},${1450 + k * 30} ${540 + sd * 220},${1600 + l * 120}`}
          stroke={`rgba(232,214,176,${.6 + .4 * toma})`} strokeWidth={14} fill="none" style={{filter: toma > 0 ? glow(VERDE, 20 * toma) : undefined}} />)}
        <Planta x={540} y={1190} s={1.5} t={t} verde={toma} />
      </svg>
      <Chip x={800} y={1680} t0={a + L * .55} txt="la raíz sí lo toma" col={VERDE} />
    </AbsoluteFill>
  );
};

/* S4 · balanza: rayo poquito vs bacterias mucho */
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const r = ease(P(lt, .3, 1.2)), bac = ease(P(lt, L * .55, L * .95));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.magenta} seed={25} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <line x1={160} y1={1450} x2={920} y2={1450} stroke="#fff" strokeWidth={6} opacity={.4} />
        <rect x={210} y={1450 - 120 * r} width={240} height={120 * r} rx={20} fill={RAYO} style={{filter: glow(RAYO, 20)}} />
        <rect x={630} y={1450 - 640 * bac} width={240} height={640 * bac} rx={20} fill={COL.cyan} style={{filter: glow(COL.cyan, 24)}} />
        <path d="M330,1560 l-40,70 h40 l-30,70 l80,-100 h-40 l30,-40Z" fill={RAYO} />
        {[0, 1, 2, 3, 4].map((k) => <g key={k} transform={`translate(${690 + (k % 3) * 60},${1590 + Math.floor(k / 3) * 60}) rotate(${t * 60 + k * 70})`}>
          <rect x={-24} y={-11} width={48} height={22} rx={11} fill={COL.cyan} /></g>)}
      </svg>
      <Chip x={330} y={1180} t0={a + 1.1} txt="poquito" col={RAYO} />
      <Chip x={750} y={760} t0={a + L * .9} txt="bacterias: mucho" col={COL.cyan} />
    </AbsoluteFill>
  );
};

/* S5 · nódulos (bolitas) en la raíz del frijol, con bacterias adentro */
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const zoom = ease(P(lt, L * .4, L * .65));
  const nod = [[430, 1180], [610, 1260], [480, 1400], [660, 1460], [520, 1580]];
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={26} />
      <AbsoluteFill style={{scale: String(1 + zoom * 1.6), transformOrigin: "610px 1260px"}}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          <rect y={900} width={1080} height={1020} fill="#2A1A10" />
          {/* frijol arriba */}
          <g transform="translate(540,900)">
            <path d="M0,0 C-6,-100 10,-200 0,-300" stroke="#3FA055" strokeWidth={14} fill="none" />
            {[[-1, -120], [1, -200], [-1, -270]].map(([sd, y], k) => <ellipse key={k} cx={sd * 90} cy={y} rx={90} ry={50} fill={VERDE} stroke="#2E9E52" strokeWidth={4} transform={`rotate(${sd * 20} ${sd * 90} ${y})`} />)}
            {[0, 1].map((k) => <path key={k} d={`M${30 + k * 26},-160 q20,90 0,170`} stroke="#9BD36F" strokeWidth={16} fill="none" strokeLinecap="round" />)}
          </g>
          <path d="M540,900 C560,1100 500,1300 540,1700 M540,1050 C460,1150 420,1250 420,1300 M540,1150 C640,1200 660,1300 660,1480" stroke="#E8D6B0" strokeWidth={14} fill="none" />
          {nod.map(([x, y], k) => <g key={k} style={{filter: glow("#FF9AC2", 12)}}>
            <circle cx={x} cy={y} r={30 * back(P(lt, .3 + k * .15, .6 + k * .15))} fill="#F2A3B5" stroke="#C86A82" strokeWidth={4} />
          </g>)}
          {/* bacterias dentro del nódulo enfocado */}
          {zoom > .3 && Array.from({length: 10}, (_, k) => <rect key={k} x={610 + Math.cos(k * 1.7 + t) * 16 - 7} y={1260 + Math.sin(k * 2.3 + t * 1.3) * 16 - 3} width={14} height={6} rx={3}
            fill={COL.cyan} opacity={P(zoom, .3, .6)} transform={`rotate(${k * 40} ${610 + Math.cos(k * 1.7 + t) * 16} ${1260 + Math.sin(k * 2.3 + t * 1.3) * 16})`} />)}
          {/* N₂ del aire del suelo entrando */}
          {zoom > .5 && [0, 1, 2].map((k) => {const u = (lt * .6 + k / 3) % 1; return <g key={k} opacity={1 - u}><N2 x={lerp(700, 625, u)} y={lerp(1180 + k * 30, 1255, u)} s={.25} /></g>;})}
        </svg>
      </AbsoluteFill>
      <Chip x={540} y={560} t0={a + .6} txt="bolitas = nódulos" col="#F2A3B5" />
      <Chip x={540} y={1760} t0={a + L * .7} txt="bacterias que toman N del aire" col={COL.cyan} size={40} />
    </AbsoluteFill>
  );
};

/* S6 · pregunta */
const S6: React.FC<{a: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint={VERDE} seed={27} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1260} width={1080} height={660} fill="#2A1A10" />
        {[200, 540, 880].map((x, k) => <Planta key={k} x={x} y={1260} s={back(P(lt, k * .15, .4 + k * .15)) * (k === 1 ? 1.4 : 1)} t={t + k} />)}
      </svg>
      <Pregunta t0={a} opciones={["Sí, frijol o guandul", "Todavía no"]} y={1450} />
    </AbsoluteFill>
  );
};

export const Rayos: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const lista = [
    {from: 0, to: ST[1], el: <S0 b={ST[1]} />, dir: "zoom" as const},
    {from: ST[1], to: ST[2], el: <S1 a={ST[1]} />, dir: "left" as const},
    {from: ST[2], to: ST[3], el: <S2 a={ST[2]} b={b(2)} />, dir: "zoom" as const},
    {from: ST[3], to: ST[4], el: <S3 a={ST[3]} b={b(3)} />, dir: "up" as const},
    {from: ST[4], to: ST[5], el: <S4 a={ST[4]} b={b(4)} />, dir: "left" as const},
    {from: ST[5], to: ST[6], el: <S5 a={ST[5]} b={b(5)} />, dir: "zoom" as const},
    {from: ST[6], to: end + 3, el: <S6 a={ST[6]} />, dir: "up" as const},
  ];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[.75, 1.7, ST[2] + .5]}>
        <Escenas lista={lista} />
      </Camara>
      <Vineta />
      <Subtitulos tl={tl} />
      <Progreso tl={tl} />
      <Firma tl={tl} msg="Comparta este dato con alguien que siembre." />
    </AbsoluteFill>
  );
};
