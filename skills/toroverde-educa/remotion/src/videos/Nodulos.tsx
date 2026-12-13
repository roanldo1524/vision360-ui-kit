/* 2026-12-13-2 · «Las bolitas de la raíz del frijol» — suelo/planta.
   Datos reales: las leguminosas forman nódulos con bacterias (rizobios) que fijan el nitrógeno del aire (N₂) y se lo pasan a la planta;
   la planta les da carbohidratos (simbiosis). Nódulo activo: rosado/rojizo por dentro por la leghemoglobina
   (proteína de la familia de las globinas, pariente de la hemoglobina). Blanco = inmaduro o inactivo; verde/café = no fija o envejecido.
   Se revisa mejor en floración. Diferencia con agallas de nematodo: el nódulo va pegado a un lado y se desprende;
   la agalla es la raíz misma hinchada. Leguminosas: frijol, arveja, maní, soya, entre otras. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {AvisoSeguir, Camara, Chip, COL, Escenas, Estela, Firma, Fondo, Grano, P, Pare, Progreso, Seguir, Subtitulos, Timeline, Vineta, clamp01, ease, glow, lerp, sp, useT, FONT} from "../kit";

const TIERRA = "#3B2616", RAIZ = "#EAD9B4", NOD = "#E8C8A0", ROSA = "#E0506A", HOJA = "#4FB35A";

/* bacteria (bastoncito) */
const Bac: React.FC<{x: number; y: number; rot: number; s?: number}> = ({x, y, rot, s = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}><rect x={-22} y={-9} width={44} height={18} rx={9} fill="#7FE0C0" stroke="#2A8A70" strokeWidth={3} /><path d="M22,0 q14,-8 24,2" stroke="#2A8A70" strokeWidth={3} fill="none" /></g>
);
/* nódulo con interior (al partir) */
const Nodulo: React.FC<{x: number; y: number; r?: number; dentro?: string; abre?: number}> = ({x, y, r = 40, dentro = ROSA, abre = 0}) => (
  <g transform={`translate(${x},${y})`}>
    {abre > 0 ? <>
      <g transform={`translate(${-abre * r * .9},0) rotate(${-abre * 20})`}><path d={`M0,${-r} A${r},${r} 0 0 0 0,${r}Z`} fill={NOD} stroke="#A0805A" strokeWidth={4} /><path d={`M0,${-r * .82} A${r * .82},${r * .82} 0 0 0 0,${r * .82}Z`} fill={dentro} /></g>
      <g transform={`translate(${abre * r * .9},0) rotate(${abre * 20})`}><path d={`M0,${-r} A${r},${r} 0 0 1 0,${r}Z`} fill={NOD} stroke="#A0805A" strokeWidth={4} /><path d={`M0,${-r * .82} A${r * .82},${r * .82} 0 0 1 0,${r * .82}Z`} fill={dentro} /></g>
    </> : <><circle r={r} fill={NOD} stroke="#A0805A" strokeWidth={4} /><ellipse cx={-r * .3} cy={-r * .3} rx={r * .3} ry={r * .2} fill="#fff" opacity={.35} /></>}
  </g>
);
/* mata de frijol con raíz y nódulos */
const Frijol: React.FC<{x: number; y: number; s?: number; t: number; nod?: number; vainas?: boolean; flor?: boolean}> = ({x, y, s = 1, t, nod = 1, vainas, flor}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[[-90, 170], [-30, 230], [40, 210], [100, 150]].map(([rx, ry], k) => <path key={k} d={`M0,0 C${rx * .3},${ry * .4} ${rx},${ry * .6} ${rx * 1.1},${ry}`} stroke={RAIZ} strokeWidth={7} fill="none" />)}
    <path d="M0,0 L0,240" stroke={RAIZ} strokeWidth={10} />
    {[[-40, 60], [-75, 120], [-20, 150], [30, 90], [60, 140], [8, 200], [-50, 190], [90, 110]].map(([nx, ny], k) => <circle key={k} cx={nx} cy={ny} r={16 * clamp01(nod * 3 - k * .25)} fill={NOD} stroke="#A0805A" strokeWidth={3} />)}
    <path d="M0,0 C-6,-80 8,-160 0,-260" stroke="#5A9A3A" strokeWidth={10} fill="none" />
    {[[-1, -110], [1, -170], [-1, -230]].map(([d, yy], k) => <g key={k} transform={`translate(0,${yy}) rotate(${d * 35 + Math.sin(t * 1.4 + k) * 4})`}>
      {[-1, 0, 1].map((j) => <ellipse key={j} cx={d * 70 + j * 18} cy={j * 34 - 10} rx={46} ry={30} fill={HOJA} stroke="#2A7A38" strokeWidth={3} transform={`rotate(${j * 30},${d * 70 + j * 18},${j * 34 - 10})`} />)}
    </g>)}
    {vainas && [[-30, -120], [26, -150]].map(([vx, vy], k) => <path key={k} d={`M${vx},${vy} c-6,40 -2,80 10,110`} stroke="#8ACB4A" strokeWidth={16} strokeLinecap="round" fill="none" />)}
    {flor && [[-40, -260], [40, -240]].map(([fx, fy], k) => <g key={k} transform={`translate(${fx},${fy})`}>{[0, 1, 2, 3].map((j) => <circle key={j} cx={Math.cos(j * 1.57) * 12} cy={Math.sin(j * 1.57) * 12} r={12} fill="#F2B6E0" />)}<circle r={7} fill="#FFE07A" /></g>)}
  </g>
);
const N2: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x},${y}) scale(1.5)`}><circle cx={-16} r={20} fill={COL.cyan} /><circle cx={16} r={20} fill={COL.cyan} /><text y={9} x={-16} fontFamily={FONT} fontWeight={900} fontSize={24} fill="#0A0F24" textAnchor="middle">N</text><text y={9} x={16} fontFamily={FONT} fontWeight={900} fontSize={24} fill="#0A0F24" textAnchor="middle">N</text></g>
);

/* S0 · la mata sale del suelo de un tirón (estela) y aparecen las bolitas; ¿a la basura? no */
const S0: React.FC = () => {
  const t = useT();
  const sube = sp(t, .3, 10, 160);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={141} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1500} width={1080} height={420} fill={TIERRA} />
        {Array.from({length: 14}, (_, k) => {const d = t - .5; if (d < 0) return null; const vx = (random(`tx${k}`) - .5) * 600, vy = -300 - random(`ty${k}`) * 500;
          const x = 540 + vx * d, y = 1500 + vy * d + 980 * d * d; return y < 1540 ? <circle key={k} cx={x} cy={y} r={10 + random(`tr${k}`) * 10} fill="#5A3A1E" /> : null;})}
      </svg>
      <Estela capas={6} lag={.5} op={.6}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          <Frijol x={540} y={lerp(1520, 1000, sube)} s={1.5} t={t} />
        </svg>
      </Estela>
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(880,1700) scale(${sp(t, 2.4, 10)})`}>
          <path d="M-60,-70 L60,-70 L50,70 L-50,70Z" fill="#6A7280" /><rect x={-70} y={-90} width={140} height={22} rx={8} fill="#8A92A0" />
          <path d="M-90,-110 L90,90 M90,-110 L-90,90" stroke={COL.rojo} strokeWidth={22} strokeLinecap="round" opacity={P(t, 3, 3.3)} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
/* S1 · zoom al nódulo: casita llena de bacterias que se mueven */
const S1: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const z = sp(t, a + .05, 12, 90);
  return (
    <AbsoluteFill>
      <Fondo tint="#2A8A70" seed={142} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <path d="M-50,1180 C300,1160 700,1200 1130,1170" stroke={RAIZ} strokeWidth={90} fill="none" />
        <g transform={`translate(540,1100) scale(${lerp(.3, 1, z)})`}>
          <circle r={320} fill={NOD} stroke="#A0805A" strokeWidth={14} />
          <circle r={290} fill="#F4DCC0" />
          {Array.from({length: 26}, (_, k) => {const an = random(`ba${k}`) * Math.PI * 2, r = random(`br${k}`) * 230;
            return <Bac key={k} x={Math.cos(an) * r + Math.sin(lt * 3 + k) * 10} y={Math.sin(an) * r + Math.cos(lt * 2.6 + k) * 10} rot={k * 40 + lt * 60 * (k % 2 ? 1 : -1)} s={1.3 * P(lt, .2 + k * .02, .5 + k * .02)} />;})}
        </g>
      </svg>
      <Chip x={540} y={700} t0={a + .3} txt="nódulo" col={NOD} size={56} />
      <Chip x={540} y={1560} t0={a + .9} txt="bacterias amigas" col="#7FE0C0" size={46} />
      <Chip x={850} y={1660} t0={a + 1.2} txt="(dibujo)" col="#9AA3B5" size={28} />
    </AbsoluteFill>
  );
};
/* S2 · el nitrógeno del aire baja al nódulo y sube a la planta (estela en las moléculas) */
const S2: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={143} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1250} width={1080} height={670} fill={TIERRA} />
        <Frijol x={540} y={1260} s={1.6} t={t} />
      </svg>
      <Estela capas={6} lag={.5}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          {Array.from({length: 7}, (_, k) => {const d = lt - .2 - k * .35; if (d < 0) return null; const u = (d * .5) % 1;
            const x0 = 140 + k * 120, x = lerp(x0, 540 + (k % 2 ? 60 : -60), ease(u)), y = lerp(700, 1450, u);
            return <g key={k} opacity={1 - P(u, .85, 1)}><N2 x={x} y={y} /></g>;})}
          {Array.from({length: 4}, (_, k) => {const d = lt - 1.6 - k * .4; if (d < 0) return null; const u = (d * .6) % 1;
            return <circle key={k} cx={540 + Math.sin(u * 8) * 10} cy={lerp(1420, 1000, u)} r={14} fill={COL.verde} style={{filter: glow(COL.verde, 12)}} opacity={1 - u} />;})}
        </svg>
      </Estela>
      <Chip x={540} y={640} t0={a + .2} txt="nitrógeno del aire" col={COL.cyan} size={46} />
    </AbsoluteFill>
  );
};
/* S3 · el negocio: azúcar baja, nitrógeno sube */
const S3: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={144} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(300,1000) scale(${sp(t, a + .1, 10)})`}>
          <ellipse rx={140} ry={90} fill={HOJA} stroke="#2A7A38" strokeWidth={6} /><text y={160} fontFamily={FONT} fontWeight={800} fontSize={44} fill="#fff" textAnchor="middle">planta</text></g>
        <g transform={`translate(780,1000) scale(${sp(t, a + .3, 10)})`}><Nodulo x={0} y={0} r={110} /><text y={180} fontFamily={FONT} fontWeight={800} fontSize={44} fill="#fff" textAnchor="middle">bacterias</text></g>
        {Array.from({length: 4}, (_, k) => {const u = ((lt * .5 + k / 4) % 1 + 1) % 1; return <g key={k} opacity={P(lt, .6, .9)}>
          <rect x={lerp(420, 640, u) - 18} y={900 - Math.sin(u * Math.PI) * 120 - 18} width={36} height={36} rx={6} fill="#fff" stroke="#C8C8C8" strokeWidth={3} />
          <g transform={`translate(${lerp(660, 440, u)},${1110 + Math.sin(u * Math.PI) * 120}) scale(.7)`}><N2 x={0} y={0} /></g></g>;})}
      </svg>
      <Chip x={540} y={700} t0={a + .9} txt="azúcar ⇄ nitrógeno" col={COL.ambar} size={46} />
    </AbsoluteFill>
  );
};
/* S4 · en floración: el cuchillo parte el nódulo y adentro es rosado */
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const corte = L * .45, abre = ease(P(lt, corte, corte + .5));
  const kx = lerp(-200, 1300, ease(P(lt, corte - .35, corte + .1)));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.rojo} seed={145} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(240,1000) scale(${.8 * sp(t, a + .1, 10)})`}><Frijol x={0} y={0} t={t} flor /></g>
        <g transform={`translate(640,1250) scale(${sp(t, a + .5, 10)})`}><Nodulo x={0} y={0} r={190} dentro={ROSA} abre={abre} /></g>
        {abre > .5 && <circle cx={640} cy={1250} r={240} fill="none" stroke={ROSA} strokeWidth={8} style={{filter: glow(ROSA, 30)}} opacity={abre} />}
      </svg>
      <Estela capas={6} lag={.5} op={.6}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          <g transform={`translate(${kx},1250)`}><rect x={-200} y={-12} width={200} height={24} fill="#D8E0E8" /><rect x={0} y={-20} width={90} height={40} rx={10} fill="#5A3A1E" /></g>
        </svg>
      </Estela>
      <Chip x={240} y={700} t0={a + .3} txt="en floración" col="#F2B6E0" size={42} />
      {abre > .5 && <Chip x={640} y={1580} t0={a + corte + .4} txt="rosado = trabajando ✓" col={COL.verde} size={44} />}
    </AbsoluteFill>
  );
};
/* S5 · pariente de la sangre: gota roja y nódulo rosado lado a lado */
const S5: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint="#8A2A4A" seed={146} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(330,1100) scale(${sp(t, a + .1, 10)})`}><Nodulo x={0} y={0} r={120} dentro={ROSA} abre={.55} /></g>
        <g transform={`translate(780,1100) scale(${sp(t, a + .5, 10)})`}>
          <path d="M0,-170 C70,-60 120,0 120,60 C120,130 66,180 0,180 C-66,180 -120,130 -120,60 C-120,0 -70,-60 0,-170Z" fill="#C8102E" style={{filter: glow("#FF3050", 20)}} />
          <ellipse cx={-40} cy={40} rx={22} ry={40} fill="#fff" opacity={.3} />
        </g>
        <path d={`M440,1300 Q560,${1420 + Math.sin(lt * 3) * 10} 680,1300`} stroke="#fff" strokeWidth={8} fill="none" strokeDasharray="14 12" opacity={P(lt, .9, 1.3)} />
      </svg>
      <Chip x={540} y={700} t0={a + .9} txt="proteínas parientes" col="#FF8FA8" size={46} />
      <Chip x={540} y={1560} t0={a + 1.5} txt="(leghemoglobina ↔ hemoglobina)" col="#9AA3B5" size={30} />
    </AbsoluteFill>
  );
};
/* S6 · blanco, verde o café: no está pasando nitrógeno */
const S6: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT();
  const cs = [["#F4F0E8", "blanco"], ["#7A9A4A", "verde"], ["#7A5030", "café"]] as const;
  return (
    <AbsoluteFill>
      <Fondo tint="#5A6A80" seed={147} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {cs.map(([c, n], k) => <g key={k} transform={`translate(${200 + k * 340},1120) scale(${sp(t, a + .2 + k * .3, 10)})`}>
          <Nodulo x={0} y={0} r={85} dentro={c} abre={.5} />
          <text y={210} fontFamily={FONT} fontWeight={800} fontSize={44} fill="#fff" textAnchor="middle">{n}</text>
          <path d="M-60,-200 L60,-100 M60,-200 L-60,-100" stroke={COL.rojo} strokeWidth={18} strokeLinecap="round" opacity={P(t, a + 1.4 + k * .2, a + 1.6 + k * .2)} />
        </g>)}
      </svg>
      <Chip x={540} y={700} t0={a + 1.6} txt="no está pasando nitrógeno" col={COL.rojo} size={42} />
    </AbsoluteFill>
  );
};
/* S7 · nódulo (se despega, salta con estela) vs agalla de nematodo (la raíz misma hinchada) */
const S7: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const d = Math.max(0, lt - 1);
  const nx = 300 + d * 260, ny = 1000 - 520 * d + 980 * d * d;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={148} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <line x1={540} y1={760} x2={540} y2={1500} stroke="#fff" strokeWidth={4} opacity={.3} />
        <path d="M300,780 L300,1450" stroke={RAIZ} strokeWidth={30} />
        <path d="M780,780 L780,1000 C830,1040 840,1160 780,1200 L780,1450 M780,1000 C730,1040 720,1160 780,1200" stroke={RAIZ} strokeWidth={30} fill="none" />
        <ellipse cx={780} cy={1100} rx={70} ry={110} fill="#D8C090" stroke="#A08050" strokeWidth={5} />
        <text x={300} y={1560} fontFamily={FONT} fontWeight={800} fontSize={42} fill="#fff" textAnchor="middle">se despega</text>
        <text x={780} y={1560} fontFamily={FONT} fontWeight={800} fontSize={42} fill="#fff" textAnchor="middle">raíz hinchada</text>
      </svg>
      <Estela capas={6} lag={.5} op={.6}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          {ny < 1900 && <g transform={`rotate(${d * 300},${nx + 40},${ny})`}><Nodulo x={nx + 40} y={ny} r={42} /></g>}
        </svg>
      </Estela>
      <Chip x={300} y={700} t0={a + .3} txt="nódulo ✓" col={COL.verde} size={44} />
      <Chip x={780} y={700} t0={a + L * .5} txt="nematodo ✗" col={COL.rojo} size={44} />
    </AbsoluteFill>
  );
};
/* S8 · leguminosas: vainas que caen y rebotan */
const S8: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT();
  const ls = [["frijol", "#C04A3A"], ["arveja", "#7ACB4A"], ["maní", "#D8B07A"], ["soya", "#C8B860"]] as const;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={149} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {ls.map(([n, c], k) => {const x = 180 + (k % 2) * 440 + (k > 1 ? 120 : 0), y0 = 900 + Math.floor(k / 2) * 380; const s = sp(t, a + .2 + k * .45, 8, 200);
          return <g key={k} transform={`translate(${x},${y0}) scale(${s})`}>
            <path d="M-120,20 C-80,-60 80,-60 120,-20 C80,40 -80,60 -120,20Z" fill={c} stroke="#2A2A1A" strokeWidth={4} />
            {[-60, 0, 60].map((bx) => <circle key={bx} cx={bx} cy={0} r={22} fill="#fff" opacity={.25} />)}
            <text y={110} fontFamily={FONT} fontWeight={800} fontSize={46} fill="#fff" textAnchor="middle">{n}</text>
          </g>;})}
      </svg>
      <Chip x={540} y={700} t0={a + 2.2} txt="leguminosas" col={COL.verde} size={48} />
    </AbsoluteFill>
  );
};
/* S9 · pregunta */
const S9: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={150} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><g transform={`translate(540,1000) scale(${sp(t, a, 11)})`}><Nodulo x={0} y={0} r={150} dentro={ROSA} abre={.55 * P(t, a + .5, a + 1)} /></g></svg>
      {["Sí, las he visto", "Nunca las había visto"].map((o, i) => (
        <div key={i} style={{position: "absolute", left: 540, top: 1400 + i * 150, translate: "-50% -50%", scale: String(sp(t, a + .3 + i * .15, 10)), fontFamily: FONT, fontWeight: 800, fontSize: 54,
          color: "#fff", background: "rgba(10,15,36,.7)", border: `4px solid ${i ? COL.cyan : ROSA}`, padding: "20px 56px", borderRadius: 26, whiteSpace: "nowrap"}}>{o}</div>
      ))}
    </AbsoluteFill>
  );
};

export const NodulosFrijol: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const E = [S1, S2, S3, S4, S5, S6, S7, S8];
  const dirs = ["zoom", "up", "left", "zoom", "left", "up", "zoom", "left"] as const;
  const lista = [
    {from: 0, to: ST[1], el: <S0 />, dir: "zoom" as const},
    ...E.map((C, k) => ({from: ST[k + 1], to: ST[k + 2], el: <C a={ST[k + 1]} b={b(k + 1)} />, dir: dirs[k]})),
    {from: ST[9], to: end + 3, el: <S9 a={ST[9]} />, dir: "zoom" as const},
  ];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[ST[4] + (ST[5] - ST[4]) * .45]}>
        <Escenas lista={lista} />
      </Camara>
      <Vineta />
      <Grano />
      <Pare tl={tl} />
      <Subtitulos tl={tl} />
      <Progreso tl={tl} />
      <AvisoSeguir t0={ST[3] + .4} />
      <Seguir t0={ST[10]} t1={end + .2} />
      <Firma tl={tl} msg="Comparta este video con alguien que siembra frijol." />
    </AbsoluteFill>
  );
};
