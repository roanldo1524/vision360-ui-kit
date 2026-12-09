/* 2026-12-09-5 · «3 secretos de su gallo» — fuera del nicho (animales de la finca).
   Datos reales: Shimmura y Yoshimura (2013, Current Biology, Universidad de Nagoya, Japón): gallos en luz tenue constante siguieron
   cantando con un ritmo de casi 24 h (reloj circadiano) y en ciclos de luz empiezan a cantar antes del amanecer, anticipándolo.
   Shimmura et al. (2015, Scientific Reports): el gallo de mayor rango canta primero al amanecer y los subordinados esperan.
   Claes et al. (2017, Zoology): al abrir el pico del todo, parte del conducto auditivo se cierra (tejido blando lo tapa en parte).
   También cantan ante estímulos externos: luces, ruidos y el canto de otros gallos. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {AvisoSeguir, Camara, Chip, COL, Escenas, Firma, Fondo, Grano, MARCA, Numero, P, Progreso, Puntos, Seguir, Subtitulos, Timeline, Vineta, clamp01, ease, glow, lerp, sp, useT, FONT} from "../kit";

const CRESTA = "#E4223A", PICO = "#F4B63A", PLUMA = "#C8521E", PLUMA2 = "#F08A2A", COLA = "#123A2E";

/* gallo de lado; pico 0..1 = qué tan abierto; flip = mira a la izquierda */
const Gallo: React.FC<{x: number; y: number; s?: number; pico?: number; flip?: boolean; t?: number; tono?: number; jefe?: boolean}> = ({x, y, s = 1, pico = 0, flip = false, t = 0, tono = 0, jefe = false}) => {
  const ab = pico * 26, alza = pico * -16;
  const cuerpo = tono ? ["#E9E2D2", "#BDB4A0"][tono - 1] : PLUMA;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M-90,-120 C${-180 - k * 20},${-260 + k * 30} ${-260 - k * 10},${-120 + k * 30} ${-200 - k * 6},${-20 + k * 16}`} stroke={k % 2 ? COLA : "#1E6A50"} strokeWidth={26 - k * 2} fill="none" strokeLinecap="round"
        transform={`rotate(${Math.sin(t * 1.4 + k) * 2},-90,-120)`} />)}
      <path d="M40,-20 L40,90 M70,-20 L70,90" stroke={PICO} strokeWidth={14} />
      <path d="M20,90 l30,0 l20,10 M50,90 l40,0 l20,10" stroke={PICO} strokeWidth={10} strokeLinecap="round" />
      <ellipse cx={20} cy={-70} rx={150} ry={100} fill={cuerpo} />
      <path d="M-60,-80 C-20,-10 60,-10 100,-60" stroke={tono ? "#A89E88" : "#8A2E10"} strokeWidth={16} fill="none" opacity={.6} />
      <g transform={`rotate(${alza},110,-140)`}>
        <path d="M60,-120 C70,-200 110,-260 160,-270 C190,-250 190,-200 170,-150 C150,-110 110,-90 60,-120Z" fill={tono ? cuerpo : PLUMA2} />
        {Array.from({length: 6}, (_, k) => <path key={k} d={`M${120 + k * 6},${-250 + k * 18} q-30,30 -60,90`} stroke={tono ? "#D8CFBA" : "#FFB04A"} strokeWidth={6} fill="none" opacity={.7} />)}
        <path d="M130,-278 q8,-40 22,-6 q10,-46 24,-4 q14,-40 22,4 q14,-20 10,20 Z" fill={CRESTA} />
        <circle cx={170} cy={-238} r={9} fill="#fff" /><circle cx={172} cy={-238} r={5} fill="#111" />
        <path d={`M188,-236 L232,${-226 - ab * .2} L190,-218Z`} fill={PICO} />
        <path d={`M190,-218 L226,${-214 + ab} L188,-206Z`} fill="#E39A20" />
        <path d="M176,-206 q4,34 -14,40 q-14,-8 -4,-40Z" fill={CRESTA} />
        {jefe && <path d="M120,-330 l14,-40 l20,26 l18,-34 l18,34 l20,-26 l14,40Z" fill="#FFD23F" stroke="#B88A00" strokeWidth={4} style={{filter: glow("#FFD23F", 12)}} />}
      </g>
    </g>
  );
};
/* ondas del canto que salen del pico */
const Canto: React.FC<{x: number; y: number; t: number; t0: number; dur?: number; col?: string; flip?: boolean; s?: number}> = ({x, y, t, t0, dur = 1.4, col = "#fff", flip = false, s = 1}) => {
  const lt = t - t0;
  if (lt < 0 || lt > dur) return null;
  return <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>{[0, 1, 2, 3].map((k) => {const u = clamp01((lt - k * .12) / .8); if (u <= 0 || u >= 1) return null;
    return <path key={k} d={`M${30 + u * 200},${-80 - u * 60} q${40 + u * 60},${80 + u * 60} 0,${160 + u * 120}`} stroke={col} strokeWidth={12 * (1 - u) + 3} fill="none" strokeLinecap="round" opacity={1 - u} />;})}</g>;
};
const pico = (t: number, t0: number, dur = 1.2) => {const u = (t - t0) / dur; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI) * (.7 + .3 * Math.sin(u * 30));};

/* S0 · gancho: gallo en la cerca y 3 cartas con secreto; la 3.ª tiembla */
const S0: React.FC<{b: number}> = ({b}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={71} />
      <AbsoluteFill style={{background: "linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(255,120,40,.25) 100%)"}} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect x={0} y={1500} width={1080} height={30} fill="#6B4A2E" /><rect x={0} y={1570} width={1080} height={24} fill="#6B4A2E" />
        {[120, 420, 720, 1000].map((x) => <rect key={x} x={x} y={1440} width={36} height={480} fill="#5A3A22" />)}
        <Gallo x={420} y={1400} s={1.4 * sp(t, .05, 10)} pico={pico(t, .5)} t={t} />
        <Canto x={420 + 232 * 1.4} y={1400 - 226 * 1.4} t={t} t0={.55} s={1.4} />
        {[0, 1, 2].map((k) => {const s = sp(t, 1 + k * .25, 9), sh = k === 2 ? Math.sin(t * 40) * 6 * P(t, 2.3, 2.6) : 0;
          return <g key={k} transform={`translate(${250 + k * 290 + sh},800) rotate(${(k - 1) * 6}) scale(${s})`}>
            <rect x={-110} y={-140} width={220} height={280} rx={24} fill={k === 2 ? COL.magenta : "#1B2450"} stroke="#fff" strokeWidth={6} style={{filter: k === 2 ? glow(COL.magenta, 24) : undefined}} />
            <text y={40} fontFamily={FONT} fontWeight={900} fontSize={150} fill="#fff" textAnchor="middle">?</text>
            <text y={115} fontFamily={FONT} fontWeight={800} fontSize={36} fill="#fff" textAnchor="middle" opacity={.8}>{k + 1}</text>
          </g>;})}
      </svg>
    </AbsoluteFill>
  );
};
/* S1 · 1) no es el sol: el reloj está por dentro */
const S1: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const tacha = sp(t, a + 1, 10), reloj = sp(t, a + L * .5, 10);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={72} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(800,850) scale(${1 - reloj * .4})`}>
          <circle r={140} fill="#FFC53D" style={{filter: glow("#FFC53D", 50)}} />
          {Array.from({length: 12}, (_, k) => <line key={k} x1={Math.cos(k / 12 * 6.28 + lt) * 170} y1={Math.sin(k / 12 * 6.28 + lt) * 170} x2={Math.cos(k / 12 * 6.28 + lt) * 220} y2={Math.sin(k / 12 * 6.28 + lt) * 220} stroke="#FFC53D" strokeWidth={14} strokeLinecap="round" />)}
          <g opacity={tacha}><line x1={-200} y1={-200} x2={200} y2={200} stroke={COL.rojo} strokeWidth={30} strokeLinecap="round" /><line x1={200} y1={-200} x2={-200} y2={200} stroke={COL.rojo} strokeWidth={30} strokeLinecap="round" /></g>
        </g>
        <Gallo x={420} y={1500} s={1.5} t={t} />
        <g transform={`translate(450,1390) scale(${reloj})`}>
          <circle r={120} fill="#0B1430" stroke={COL.cyan} strokeWidth={12} style={{filter: glow(COL.cyan, 30)}} />
          {Array.from({length: 12}, (_, k) => <circle key={k} cx={Math.sin(k / 12 * 6.28) * 92} cy={-Math.cos(k / 12 * 6.28) * 92} r={7} fill="#fff" />)}
          <line x1={0} y1={0} x2={Math.sin(lt * 4) * 80} y2={-Math.cos(lt * 4) * 80} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          <line x1={0} y1={0} x2={Math.sin(lt * .5) * 50} y2={-Math.cos(lt * .5) * 50} stroke={COL.cyan} strokeWidth={12} strokeLinecap="round" />
        </g>
      </svg>
      <Chip x={540} y={1760} t0={a + L * .55} txt="un reloj por dentro" col={COL.cyan} size={46} />
    </AbsoluteFill>
  );
};
/* S2 · el experimento en Japón: luz bajita siempre, pasan los días y canta casi a la misma hora */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const dia = Math.floor(clamp01((lt - 1.6) / (L - 2)) * 4) + 1, ciclo = ((lt - 1.6) / ((L - 2) / 4) % 1 + 1) % 1;
  const canta = lt > 1.6 && ciclo > .55 && ciclo < .85;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={73} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1180) scale(${sp(t, a, 11, 90)})`}>
          <rect x={-420} y={-440} width={840} height={760} rx={30} fill="#141A36" stroke="#8A94C8" strokeWidth={10} />
          <line x1={0} y1={-440} x2={0} y2={-380} stroke="#8A94C8" strokeWidth={6} />
          <path d="M-60,-380 L60,-380 L40,-340 L-40,-340Z" fill="#8A94C8" />
          <path d="M-40,-340 L-320,300 L320,300 L40,-340Z" fill="rgba(255,236,170,.08)" />
          <circle cy={-330} r={22} fill="#FFE9A0" style={{filter: glow("#FFE9A0", 20)}} opacity={.7} />
          <rect x={-420} y={240} width={840} height={80} fill="#3A2A1A" />
          <Gallo x={-60} y={240} s={.95} pico={canta ? .8 + .2 * Math.sin(lt * 30) : 0} t={t} />
          {canta && <Canto x={-60 + 232 * .95} y={240 - 226 * .95} t={t} t0={t - (ciclo - .55) * ((L - 2) / 4)} s={.95} col={MARCA.lima} />}
        </g>
        {/* reloj y días */}
        <g transform="translate(860,760)">
          <circle r={90} fill="#0B1430" stroke="#fff" strokeWidth={8} />
          <line x1={0} y1={0} x2={Math.sin(ciclo * 6.28) * 70} y2={-Math.cos(ciclo * 6.28) * 70} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          <path d="M0,-90 A90,90 0 0 1 77,-46" stroke={MARCA.lima} strokeWidth={10} fill="none" opacity={.8} />
        </g>
        {lt > 1.6 && <text x={240} y={790} fontFamily={FONT} fontWeight={900} fontSize={66} fill="#fff" textAnchor="middle">día {dia}</text>}
      </svg>
      <Chip x={540} y={660} t0={a + .2} txt="Japón · luz bajita, sin noche" col={COL.violeta} size={40} />
      <Chip x={540} y={1590} t0={a + L * .55} txt="casi a la misma hora" col={MARCA.lima} size={44} />
      <Chip x={870} y={1440} t0={a + .6} txt="(dibujo)" col="#9AA3B5" size={30} />
    </AbsoluteFill>
  );
};
/* S3 · canta antes de que aclare: línea de tiempo, el canto va antes que el sol */
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const u = P(lt, .2, L - .2), cielo = u;
  const sol = Math.max(0, (u - .65) / .35);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgb(${lerp(6, 60, cielo)},${lerp(10, 90, cielo)},${lerp(40, 170, cielo)}) 0%, rgb(${lerp(20, 255, cielo)},${lerp(20, 150, cielo)},${lerp(60, 80, cielo)}) 100%)`}} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 40}, (_, k) => <circle key={k} cx={random(`st${k}`) * 1080} cy={600 + random(`sy${k}`) * 700} r={3} fill="#fff" opacity={(1 - cielo) * .8} />)}
        <circle cx={760} cy={1420 - sol * 260} r={110} fill="#FFC53D" style={{filter: glow("#FFC53D", 40)}} />
        <path d="M0,1400 C200,1340 400,1380 600,1330 C800,1290 950,1350 1080,1320 L1080,1920 L0,1920Z" fill="#0E2A1E" />
        <Gallo x={300} y={1420} s={1.1} pico={pico(t, a + L * .3, 1.4)} t={t} />
        <Canto x={300 + 232 * 1.1} y={1420 - 226 * 1.1} t={t} t0={a + L * .32} s={1.1} col="#FFE9A0" />
        <g transform="translate(90,1720)">
          <line x1={0} y1={0} x2={900} y2={0} stroke="#fff" strokeWidth={8} opacity={.5} />
          <line x1={0} y1={0} x2={900 * u} y2={0} stroke={MARCA.lima} strokeWidth={10} />
          {[[.32, "canta", COL.cyan], [.75, "sale el sol", "#FFC53D"]].map(([p, n, c], k) => <g key={k} transform={`translate(${900 * (p as number)},0) scale(${u > (p as number) ? sp(t, a + .2 + (p as number) * (L - .4), 9) : 0})`}>
            <circle r={22} fill={c as string} /><text y={-40} fontFamily={FONT} fontWeight={800} fontSize={38} fill="#fff" textAnchor="middle">{n}</text></g>)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
/* S4 · 2) el jefe canta primero y los demás esperan su turno */
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const turnos = [1, 2.2, 3, 3.8];
  const pos = [[300, 1250, 1.05, 0, true], [640, 1330, .78, 1, false], [870, 1420, .72, 2, false], [450, 1560, .7, 0, false]] as const;
  return (
    <AbsoluteFill>
      <Fondo tint="#FFD23F" seed={74} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1500} width={1080} height={420} fill="#3B2A16" opacity={.7} />
        {pos.map(([x, y, s, tono, jefe], k) => {
          const t0 = a + turnos[k];
          return <g key={k}>
            <Gallo x={x} y={y} s={s * sp(t, a + k * .1, 11)} pico={pico(t, t0, 1)} t={t + k} tono={tono} jefe={jefe} flip={k === 2} />
            <Canto x={x + (k === 2 ? -1 : 1) * 232 * s} y={y - 226 * s} t={t} t0={t0 + .05} s={s} flip={k === 2} col={jefe ? "#FFD23F" : "#fff"} />
            {lt > turnos[k] - .2 && <g transform={`translate(${x},${y + 150 * s}) scale(${sp(t, t0 - .2, 9)})`}>
              <circle r={36} fill={jefe ? "#FFD23F" : "#fff"} /><text y={14} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#0A0F24" textAnchor="middle">{k + 1}</text></g>}
          </g>;
        })}
      </svg>
      <Chip x={540} y={700} t0={a + .9} txt="el jefe canta primero" col="#FFD23F" size={46} />
      <Chip x={720} y={1760} t0={a + 2.4} txt="los demás, en turno" col="#FFFFFF" size={40} />
    </AbsoluteFill>
  );
};
/* S5 · 3) pico abierto del todo: se tapa parte del oído; medidor de ruido */
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const ab = clamp01(Math.sin(P(lt, .6, L - .3) * Math.PI) * 1.4);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.rojo} seed={75} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform="translate(100,2000) scale(2.4)"><Gallo x={0} y={0} s={1} pico={ab} t={t} /></g>
        <line x1={330} y1={1260} x2={440} y2={1440} stroke="#fff" strokeWidth={4} strokeDasharray="10 8" />
        {/* oído en primer plano (círculo con tejido que lo tapa en parte) */}
        <g transform={`translate(300,1000) scale(${sp(t, a + .3, 10)})`}>
          <circle r={150} fill="#0B1430" stroke="#fff" strokeWidth={10} />
          <circle r={110} fill="#2A0E12" />
          <path d={`M-110,0 A110,110 0 0 1 110,0 L110,${-110 + ab * 0} Z`} fill="none" />
          <path d={`M${-110},${-10} C-60,${-10 - ab * 90} 60,${-10 - ab * 90} 110,-10 L110,${-110} L-110,-110Z`} fill="#D88A7A" opacity={0} />
          <clipPath id="oi"><circle r={110} /></clipPath>
          <g clipPath="url(#oi)"><rect x={-120} y={-120} width={240} height={240 * ab * .45} fill="#E39A88" stroke="#B0604E" strokeWidth={4} /></g>
          <text y={200} fontFamily={FONT} fontWeight={800} fontSize={36} fill="#fff" textAnchor="middle">oído</text>
        </g>
        {/* medidor */}
        <g transform="translate(860,1480)">
          {Array.from({length: 10}, (_, k) => <rect key={k} x={-60} y={-k * 62} width={120} height={50} rx={10} fill={k < ab * 10 ? (k > 7 ? COL.rojo : k > 4 ? "#FFD23F" : COL.verde) : "rgba(255,255,255,.12)"} />)}
          <text y={80} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#fff" textAnchor="middle">ruido</text>
        </g>
        {ab > .3 && <Canto x={100 + 232 * 2.4} y={2000 - 226 * 2.4} t={t} t0={t - ((lt * 1.2) % 1)} s={1.6} col="#FFD23F" />}
      </svg>
      <Chip x={540} y={660} t0={a + .8} txt="como un tapón" col={COL.rojo} size={46} />
      <Chip x={560} y={1000} t0={a + 1.2} txt="(dibujo)" col="#9AA3B5" size={30} />
    </AbsoluteFill>
  );
};
/* S6 · también lo despiertan: luz, ruido, otro gallo */
const S6: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const ts = [.5, 1.6, 2.7].map((d) => d * L / 4.3);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={76} />
      <AbsoluteFill style={{background: "rgba(0,0,10,.45)"}} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Gallo x={400} y={1550} s={1.1} pico={Math.max(pico(t, a + ts[0] + .3), pico(t, a + ts[1] + .3), pico(t, a + ts[2] + .3))} t={t} />
        {ts.map((d, k) => <Canto key={k} x={400 + 232 * 1.1} y={1550 - 226 * 1.1} t={t} t0={a + d + .35} s={1.1} />)}
        {/* linterna */}
        <g transform={`translate(160,820) scale(${sp(t, a + ts[0], 9)})`} opacity={lt > ts[0] ? 1 : 0}>
          <path d="M0,0 L420,320 L260,470Z" fill="rgba(255,240,160,.25)" /><rect x={-60} y={-30} width={120} height={60} rx={14} fill="#E0E4EC" transform="rotate(38)" />
          <text x={0} y={-60} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#FFE9A0" textAnchor="middle">luz</text>
        </g>
        {/* parlante */}
        <g transform={`translate(540,800) scale(${sp(t, a + ts[1], 9)})`} opacity={lt > ts[1] ? 1 : 0}>
          <path d="M-40,-40 L0,-40 L50,-90 L50,90 L0,40 L-40,40Z" fill="#E0E4EC" />
          {[0, 1, 2].map((k) => <path key={k} d={`M${70 + k * 30},-50 q30,50 0,100`} stroke="#fff" strokeWidth={8} fill="none" opacity={.5 + .5 * Math.sin(t * 10 - k)} />)}
          <text x={0} y={-120} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff" textAnchor="middle">ruido</text>
        </g>
        {/* otro gallo */}
        <g opacity={lt > ts[2] ? 1 : 0}>
          <Gallo x={900} y={1150} s={.6 * sp(t, a + ts[2], 9)} flip pico={pico(t, a + ts[2], 1)} t={t} tono={1} />
          <Canto x={900 - 232 * .6} y={1150 - 226 * .6} t={t} t0={a + ts[2]} s={.6} flip />
          <text x={900} y={1260} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#fff" textAnchor="middle">otro gallo</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
/* S7 · pregunta */
const S7: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={77} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Gallo x={420} y={1250} s={1.1 * sp(t, a, 11)} pico={pico(t, a + .4)} t={t} />
        <Canto x={420 + 232 * 1.1} y={1250 - 226 * 1.1} t={t} t0={a + .45} s={1.1} />
      </svg>
      {["Antes de las 4", "Entre 4 y 5", "¡A toda hora!"].map((o, i) => (
        <div key={i} style={{position: "absolute", left: 540, top: 1400 + i * 140, translate: "-50% -50%", scale: String(sp(t, a + .3 + i * .15, 10)), fontFamily: FONT, fontWeight: 800, fontSize: 50,
          color: "#fff", background: "rgba(10,15,36,.7)", border: `4px solid ${[COL.cyan, COL.ambar, COL.magenta][i]}`, padding: "18px 52px", borderRadius: 26, whiteSpace: "nowrap"}}>{o}</div>
      ))}
    </AbsoluteFill>
  );
};

export const GalloSecretos: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const E = [S1, S2, S3, S4, S5, S6];
  const dirs = ["up", "zoom", "left", "up", "zoom", "left"] as const;
  const lista = [
    {from: 0, to: ST[1], el: <S0 b={ST[1]} />, dir: "zoom" as const},
    ...E.map((C, k) => ({from: ST[k + 1], to: ST[k + 2], el: <C a={ST[k + 1]} b={b(k + 1)} />, dir: dirs[k]})),
    {from: ST[7], to: end + 3, el: <S7 a={ST[7]} />, dir: "zoom" as const},
  ];
  const sec = [ST[1], ST[4], ST[5]];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[.55, ...sec]}>
        <Escenas lista={lista} />
      </Camara>
      {sec.map((d, i) => <Numero key={i} n={i + 1} total={3} t0={d} />)}
      <Vineta />
      <Grano />
      <Subtitulos tl={tl} />
      <Puntos inicios={sec} />
      <Progreso tl={tl} />
      <AvisoSeguir t0={ST[2] + 4} />
      <Seguir t0={ST[8]} t1={end + .2} />
      <Firma tl={tl} msg="Comparta este video con alguien que tenga gallos." />
    </AbsoluteFill>
  );
};
