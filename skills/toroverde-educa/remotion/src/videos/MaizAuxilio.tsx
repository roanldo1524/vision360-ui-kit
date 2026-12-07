/* 2026-12-08-1 · «El maíz pide auxilio» — la planta mordida suelta un olor que atrae avispitas que parasitan al gusano.
   Escenas únicas: SOS, olor que sale de la mordida, avispa siguiendo el rastro, rayos X con huevos, flores aliadas, fumigar vs. no. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {Camara, Chip, COL, Escenas, Firma, Fondo, P, Pregunta, Progreso, Subtitulos, Timeline, Vineta, back, ease, glow, lerp, useT} from "../kit";

/* ---------- Dibujos ---------- */
const Hoja: React.FC<{d: string; c1?: string; c2?: string; id: string}> = ({d, c1 = "#7BE07F", c2 = COL.verde2, id}) => (
  <>
    <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
    <path d={d} fill={`url(#${id})`} stroke="#145C30" strokeWidth={4} />
  </>
);

const Maiz: React.FC<{x: number; y: number; s?: number; t: number; dano?: number; id?: string}> = ({x, y, s = 1, t, dano = 0, id = "m"}) => {
  const sw = Math.sin(t * 1.4) * 2;
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${sw})`}>
      <path d="M0,0 C6,-200 -6,-420 4,-760" stroke="#3FA055" strokeWidth={26} fill="none" strokeLinecap="round" />
      {[[-140, -1], [-300, 1], [-450, -1], [-590, 1]].map(([yy, side], i) => (
        <g key={i} transform={`translate(0,${yy}) scale(${side},1) rotate(${Math.sin(t * 2 + i) * 3})`}>
          <Hoja id={`${id}h${i}`} d="M0,0 C80,-70 220,-60 330,30 C220,-10 90,-10 0,18Z" />
          <path d="M10,6 C110,-30 220,-20 320,26" stroke="#BFF5B5" strokeWidth={3} fill="none" opacity={.6} />
        </g>
      ))}
      {/* mazorca */}
      <g transform="translate(14,-380) rotate(18)">
        <ellipse rx={38} ry={95} fill={COL.maiz} stroke="#C99A1C" strokeWidth={4} />
        {Array.from({length: 18}, (_, k) => <circle key={k} cx={(k % 3 - 1) * 20} cy={-70 + Math.floor(k / 3) * 26} r={9} fill="#FFE68A" />)}
        <path d="M-40,-20 C-60,40 -30,90 0,100 C-10,60 -20,20 -40,-20Z M40,-20 C60,40 30,90 0,100 C10,60 20,20 40,-20Z" fill="#7BD36F" stroke="#2E9E52" strokeWidth={3} />
      </g>
      {/* espiga */}
      {[-30, -10, 10, 30].map((a, i) => <path key={i} d={`M4,-760 q${a},-40 ${a * 1.6},-90`} stroke="#E8C66A" strokeWidth={7} fill="none" strokeLinecap="round" />)}
      {/* mordidas */}
      {dano > 0 && [0, 1, 2].map((k) => <circle key={k} cx={170 + k * 46} cy={-300 - k * 8} r={22 * clampD(dano * 3 - k)} fill={COL.bg1} />)}
    </g>
  );
};
const clampD = (x: number) => Math.max(0, Math.min(1, x));

const Gusano: React.FC<{x: number; y: number; s?: number; t: number; ang?: number; rx?: number; muerde?: boolean}> = ({x, y, s = 1, t, ang = 0, rx = 0, muerde = true}) => {
  const segs = Array.from({length: 9}, (_, k) => k);
  return (
    <g transform={`translate(${x},${y}) rotate(${ang}) scale(${s})`}>
      {segs.reverse().map((k) => {
        const cx = -k * 34, cy = Math.sin(t * 7 - k * .8) * 7 - (k % 2) * 2;
        const r = k === 0 ? 34 : 30 - k * .8;
        return (
          <g key={k}>
            <circle cx={cx} cy={cy} r={r} fill={rx ? `rgba(79,227,255,${.12 + .1 * (1 - rx)})` : k % 2 ? "#9BE86A" : "#7FD657"} stroke={rx ? COL.cyan : "#3C8F2E"} strokeWidth={rx ? 4 : 3} />
            {!rx && k > 0 && <circle cx={cx} cy={cy - r * .45} r={5} fill="#F4E04D" />}
            {!rx && k > 0 && <path d={`M${cx - 8},${cy + r - 2} l-6,14 M${cx + 8},${cy + r - 2} l6,14`} stroke="#3C8F2E" strokeWidth={4} />}
          </g>
        );
      })}
      {/* cabeza */}
      <circle cx={18} cy={0} r={32} fill={rx ? "rgba(79,227,255,.15)" : "#5DB94A"} stroke={rx ? COL.cyan : "#2F7A25"} strokeWidth={4} />
      {!rx && <><circle cx={28} cy={-10} r={9} fill="#fff" /><circle cx={31} cy={-10} r={5} fill="#111" /></>}
      {muerde && !rx && <path d={`M44,8 l${10 + Math.abs(Math.sin(t * 16)) * 8},-6 M44,14 l${10 + Math.abs(Math.cos(t * 16)) * 8},6`} stroke="#2F2F2F" strokeWidth={5} strokeLinecap="round" />}
    </g>
  );
};

const Avispa: React.FC<{x: number; y: number; s?: number; t: number; ang?: number; flip?: boolean}> = ({x, y, s = 1, t, ang = 0, flip = false}) => {
  const ala = .35 + .65 * Math.abs(Math.sin(t * 70));
  return (
    <g transform={`translate(${x},${y}) rotate(${ang}) scale(${flip ? -s : s},${s})`}>
      <g opacity={.75}>
        <ellipse cx={-6} cy={-34} rx={46} ry={18 * ala} fill="rgba(200,245,255,.55)" stroke={COL.cyan} strokeWidth={2} transform="rotate(-25)" />
        <ellipse cx={8} cy={-30} rx={36} ry={14 * ala} fill="rgba(200,245,255,.45)" stroke={COL.cyan} strokeWidth={2} transform="rotate(-8)" />
      </g>
      {/* abdomen */}
      <g transform="translate(-52,10) rotate(12)">
        <ellipse rx={40} ry={18} fill="#1B1B1B" />
        {[-20, -2, 16].map((k) => <rect key={k} x={k} y={-17} width={9} height={34} fill={COL.ambar} rx={3} />)}
        <path d="M-40,0 l-18,4" stroke="#1B1B1B" strokeWidth={4} />
      </g>
      <path d="M-18,6 L-10,6" stroke="#1B1B1B" strokeWidth={6} />
      <ellipse cx={0} cy={0} rx={20} ry={14} fill="#2A2A2A" />
      <circle cx={26} cy={-4} r={14} fill="#2A2A2A" />
      <circle cx={31} cy={-8} r={5} fill={COL.ambar} />
      <path d={`M32,-14 q14,-26 34,-30 M28,-16 q6,-28 22,-38`} stroke="#2A2A2A" strokeWidth={3} fill="none" />
      {[-8, 2, 12].map((k, i) => <path key={i} d={`M${k},10 l${-6 + i * 4},${22 + Math.sin(t * 9 + i) * 2}`} stroke="#2A2A2A" strokeWidth={3} />)}
    </g>
  );
};

const Flor: React.FC<{x: number; y: number; s?: number; col: string; t: number; i: number}> = ({x, y, s = 1, col, t, i}) => (
  <g transform={`translate(${x},${y}) rotate(${Math.sin(t * 1.5 + i) * 6}) scale(${s})`}>
    <path d="M0,0 C4,60 -4,120 0,200" stroke="#3FA055" strokeWidth={8} fill="none" />
    {Array.from({length: 8}, (_, k) => <ellipse key={k} cx={0} cy={-30} rx={14} ry={30} fill={col} transform={`rotate(${k * 45 + t * 10})`} />)}
    <circle r={18} fill={COL.ambar} stroke="#C98A10" strokeWidth={3} />
  </g>
);

/* ---------- Escenas (cada una con su animación propia) ---------- */
// S0 · SOS: la planta mordida lanza ondas de alarma
const S0: React.FC<{a: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.rojo} seed={1} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {[0, 1, 2, 3].map((k) => {
          const p = ((lt * .7 + k / 4) % 1);
          return <circle key={k} cx={560} cy={1120} r={80 + p * 620} fill="none" stroke={COL.rojo} strokeWidth={10 * (1 - p)} opacity={(1 - p) * P(lt, .6, 1)} />;
        })}
        <Maiz x={540} y={1760} s={1.25} t={t} dano={P(lt, .3, 2.4)} id="s0" />
        <Gusano x={720} y={1390} s={.95} t={t} ang={-8} />
      </svg>
      <div style={{position: "absolute", left: 540, top: 700, translate: "-50% -50%", scale: String(back(P(lt, .9, 1.3)) * (1 + .06 * Math.sin(lt * 10))),
        fontFamily: "Montserrat", fontWeight: 900, fontSize: 170, color: "#fff", background: COL.rojo, padding: "6px 46px", borderRadius: 30,
        boxShadow: `0 0 80px ${COL.rojo}`, letterSpacing: 8}}>SOS</div>
    </AbsoluteFill>
  );
};

// S1 · la mordida suelta un olor (estelas de color que suben)
const S1: React.FC<{a: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const bite = P(lt, .2, 2.2);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.magenta} seed={2} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <defs>
          <linearGradient id="olor" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={COL.magenta} /><stop offset="1" stopColor={COL.violeta} stopOpacity="0" /></linearGradient>
          <mask id="mord"><rect width={1080} height={1920} fill="#fff" />{[0, 1, 2, 3].map((k) => <circle key={k} cx={300 + k * 70} cy={1230 - k * 25} r={48 * clampD(bite * 4 - k)} fill="#000" />)}</mask>
        </defs>
        {/* hoja gigante en primer plano */}
        <g mask="url(#mord)">
          <Hoja id="s1h" d="M-80,1650 C150,1150 650,980 1160,880 C800,1140 420,1420 -80,1720Z" />
          <path d="M-60,1680 C300,1300 700,1040 1140,890" stroke="#BFF5B5" strokeWidth={6} fill="none" opacity={.5} />
        </g>
        <Gusano x={lerp(80, 250, ease(P(lt, 0, 1.2)))} y={1330} s={2.2} t={t} ang={-28} />
        {/* estelas de olor */}
        {[0, 1, 2, 3, 4].map((k) => {
          const x0 = 360 + k * 50;
          const d = `M${x0},1200 C${x0 - 120},1000 ${x0 + 140},850 ${x0 - 40},${620 - k * 20}`;
          const p = P(lt, .8 + k * .15, 2.2 + k * .15);
          return <path key={k} d={d} stroke="url(#olor)" strokeWidth={26 - k * 3} fill="none" strokeLinecap="round" strokeDasharray="900" strokeDashoffset={900 * (1 - p) + (lt * 60) % 40}
            style={{filter: glow(COL.magenta, 18)}} />;
        })}
        {Array.from({length: 24}, (_, k) => {
          const p = ((lt * .35 + random(`p${k}`)) % 1);
          return <circle key={k} cx={380 + Math.sin(p * 9 + k) * 120 + k * 4} cy={1180 - p * 640} r={6 + (k % 4) * 3} fill={k % 2 ? COL.magenta : COL.violeta}
            opacity={P(lt, 1, 1.4) * (1 - p)} />;
        })}
      </svg>
      <Chip x={720} y={620} t0={a + 1.6} txt="olor de auxilio" col={COL.magenta} rot={-4} />
    </AbsoluteFill>
  );
};

// S2 · el viento lleva el olor y la avispa lo sigue (radar)
const S2: React.FC<{a: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const fly = ease(P(lt, .6, 3.4));
  const trail = (u: number) => [lerp(-60, 860, u), 1150 + Math.sin(u * 7) * 120];
  const [wx, wy] = trail(fly);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={3} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {/* viento */}
        {Array.from({length: 9}, (_, k) => {
          const x = ((lt * 520 + k * 260) % 1500) - 300, y = 640 + k * 120;
          return <path key={k} d={`M${x},${y} q120,-30 240,0 t240,0`} stroke={COL.cyan} strokeWidth={5} fill="none" opacity={.25} strokeLinecap="round" />;
        })}
        {/* rastro de olor */}
        <path d={Array.from({length: 41}, (_, k) => {const [x, y] = trail(k / 40); return `${k ? "L" : "M"}${x},${y}`;}).join(" ")} stroke={COL.magenta} strokeWidth={34} fill="none"
          strokeLinecap="round" opacity={.35} strokeDasharray="30 26" strokeDashoffset={-lt * 120} style={{filter: glow(COL.magenta, 20)}} />
        {/* planta al final del rastro */}
        <Maiz x={930} y={1820} s={.75} t={t} dano={1} id="s2" />
        {/* radar de las antenas */}
        {[0, 1, 2].map((k) => {const p = (lt * 1.2 + k / 3) % 1; return <circle key={k} cx={wx + 40} cy={wy - 30} r={20 + p * 160} fill="none" stroke={COL.ambar} strokeWidth={6 * (1 - p)} opacity={1 - p} />;})}
        <Avispa x={wx} y={wy + Math.sin(lt * 9) * 14} s={2.6} t={t} ang={Math.cos(fly * 7) * -14} />
      </svg>
      <Chip x={300} y={1560} t0={a + 1.8} txt="avispita diminuta" col={COL.ambar} rot={3} />
    </AbsoluteFill>
  );
};

// S3 · rayos X: huevos adentro y crías
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const land = ease(P(lt, 0, 1));
  const xr = P(lt, L * .45, L * .55);
  const crias = P(lt, L * .62, L);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={4} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {xr > 0 && Array.from({length: 26}, (_, k) => <line key={k} x1={0} x2={1080} y1={800 + k * 30} y2={800 + k * 30} stroke={COL.cyan} strokeWidth={2} opacity={.08 * xr} />)}
        <Gusano x={720} y={1180} s={2.6} t={t} ang={0} rx={xr} muerde={xr < .5} />
        {/* huevos que brillan y crías que se mueven */}
        {xr > 0 && Array.from({length: 7}, (_, k) => {
          const ex = 720 - 60 - k * 70, ey = 1180 + Math.sin(t * 7 - k) * 10;
          const e = back(P(lt, L * .5 + k * .08, L * .6 + k * .08));
          return crias < .2 ? <ellipse key={k} cx={ex} cy={ey} rx={16 * e} ry={10 * e} fill={COL.ambar} style={{filter: glow(COL.ambar, 14)}} />
            : <path key={k} d={`M${ex - 22},${ey} q11,${Math.sin(t * 12 + k) * 12} 22,0 t22,0`} stroke={COL.ambar} strokeWidth={10} fill="none" strokeLinecap="round" style={{filter: glow(COL.ambar, 12)}} />;
        })}
        {/* avispa que aterriza y pone */}
        <g opacity={1 - P(lt, L * .55, L * .7)}>
          <Avispa x={lerp(1200, 600, land)} y={lerp(600, 980, land)} s={2} t={t} ang={lerp(-20, 22, land)} flip />
          {land >= 1 && <line x1={650} y1={1000} x2={650 + 0} y2={1000 + 60 * Math.abs(Math.sin(lt * 5))} stroke="#1B1B1B" strokeWidth={6} />}
        </g>
      </svg>
      <Chip x={540} y={1560} t0={a + L * .52} txt="huevos adentro" col={COL.ambar} />
      {xr > 0 && <div style={{position: "absolute", left: 80, top: 760, fontFamily: "Montserrat", fontWeight: 800, fontSize: 34, color: COL.cyan, letterSpacing: 6, opacity: xr}}>RAYOS X</div>}
    </AbsoluteFill>
  );
};

// S4 · flores del borde: casa y comida de las aliadas
const S4: React.FC<{a: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const cols = [COL.maiz, "#FFFFFF", COL.magenta, COL.violeta, COL.ambar, "#FF8A5B"];
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={5} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {[140, 400, 660, 920].map((x, i) => <Maiz key={i} x={x} y={1240} s={.55} t={t + i} id={`s4m${i}`} />)}
        <rect x={0} y={1230} width={1080} height={700} fill="#0B1430" />
        {Array.from({length: 9}, (_, k) => {
          const g = back(P(lt, .2 + k * .1, .6 + k * .1));
          return <Flor key={k} x={70 + k * 118} y={1420 + (k % 2) * 90} s={g * 1.2} col={cols[k % cols.length]} t={t} i={k} />;
        })}
        {[0, 1, 2].map((k) => {
          const u = (lt * .25 + k / 3) % 1;
          return <Avispa key={k} x={100 + u * 880} y={1300 + Math.sin(u * 14 + k) * 90} s={1.2} t={t + k} ang={Math.sin(u * 14) * 15} />;
        })}
      </svg>
      <div style={{position: "absolute", left: 540, top: 760, translate: "-50% -50%", scale: String(back(P(lt, .4, .8))), display: "flex", alignItems: "center", gap: 22,
        fontFamily: "Montserrat", fontWeight: 900, fontSize: 96, color: COL.verde, textShadow: `0 0 40px ${COL.verde}`}}>
        <svg width={110} height={110} viewBox="-55 -55 110 110"><circle r={50} fill={COL.verde} /><path d="M-24,2 L-6,20 L26,-16" stroke="#0A0F24" strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        ALIADAS
      </div>
    </AbsoluteFill>
  );
};

// S5 · fumigar todo vs. solo cuando haga falta
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const lado = (x0: number, malo: boolean) => {
    const sp = P(lt, .5, 1.6);
    return (
      <g>
        <Maiz x={x0} y={1560} s={.55} t={t} id={`s5${x0}`} />
        {malo && Array.from({length: 40}, (_, k) => {
          const p = (lt * .6 + random(`n${k}`)) % 1;
          return <circle key={k} cx={x0 - 230 + random(`q${k}`) * 460} cy={760 + p * 760} r={10 + (k % 3) * 6} fill="#B9C2D9" opacity={.35 * sp * (1 - p * .5)} />;
        })}
        {!malo && <g opacity={P(lt, .8, 1.2)}>
          <circle cx={x0 + 60} cy={1200} r={60} fill="none" stroke={COL.ambar} strokeWidth={6} strokeDasharray="14 10" />
          {Array.from({length: 8}, (_, k) => <circle key={k} cx={x0 + 60 + Math.cos(k) * 30} cy={1140 + ((lt * 200 + k * 20) % 80)} r={6} fill="#B9C2D9" />)}
        </g>}
        {[0, 1].map((k) => {
          const cae = malo ? ease(P(lt, 1 + k * .3, 2.2 + k * .3)) : 0;
          return <Avispa key={k} x={x0 - 90 + k * 170 + (malo ? 0 : Math.sin(lt * 2 + k) * 50)} y={lerp(900 + k * 120, 1500, cae) + (malo ? 0 : Math.sin(lt * 5 + k) * 30)} s={1} t={malo && cae > .1 ? 0 : t} ang={cae * 160} />;
        })}
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={6} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect x={536} y={640} width={8} height={1100} fill="#fff" opacity={.25} />
        {lado(270, true)}
        {lado(810, false)}
      </svg>
      <Chip x={270} y={640} t0={a + .2} txt="fumigar todo" col={COL.rojo} size={40} />
      <Chip x={810} y={640} t0={a + .5} txt="solo si hace falta" col={COL.verde} size={40} />
      {/* marcas */}
      <div style={{position: "absolute", left: 270, top: 1690, translate: "-50% -50%", scale: String(back(P(lt, L * .5, L * .6))), fontSize: 120, fontFamily: "Montserrat", fontWeight: 900, color: COL.rojo}}>✕</div>
      <div style={{position: "absolute", left: 810, top: 1690, translate: "-50% -50%", scale: String(back(P(lt, L * .6, L * .7))), fontSize: 120, fontFamily: "Montserrat", fontWeight: 900, color: COL.verde}}>✓</div>
    </AbsoluteFill>
  );
};

// S6 · pregunta + firma
const S6: React.FC<{a: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={7} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <circle cx={540} cy={980} r={250} fill="none" stroke={COL.ambar} strokeWidth={6} strokeDasharray="20 16" transform={`rotate(${lt * 30} 540 980)`} opacity={.6} />
        <Avispa x={560} y={990 + Math.sin(lt * 4) * 16} s={3.2 * back(P(lt, 0, .5))} t={t} ang={-6} />
      </svg>
      <Pregunta t0={a} opciones={["Sí, las he visto", "Nunca me fijé"]} y={1420} />
    </AbsoluteFill>
  );
};

export const MaizAuxilio: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const lista = [
    {from: 0, to: ST[1], el: <S0 a={0} />, dir: "zoom" as const},
    {from: ST[1], to: ST[2], el: <S1 a={ST[1]} />, dir: "left" as const},
    {from: ST[2], to: ST[3], el: <S2 a={ST[2]} />, dir: "up" as const},
    {from: ST[3], to: ST[4], el: <S3 a={ST[3]} b={b(3)} />, dir: "zoom" as const},
    {from: ST[4], to: ST[5], el: <S4 a={ST[4]} />, dir: "left" as const},
    {from: ST[5], to: ST[6], el: <S5 a={ST[5]} b={b(5)} />, dir: "up" as const},
    {from: ST[6], to: end + 3, el: <S6 a={ST[6]} />, dir: "zoom" as const},
  ];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[.9]}>
        <Escenas lista={lista} />
      </Camara>
      <Vineta />
      <Subtitulos tl={tl} />
      <Progreso tl={tl} />
      <Firma tl={tl} msg="Comparta este video con alguien que siembre maíz." />
    </AbsoluteFill>
  );
};
