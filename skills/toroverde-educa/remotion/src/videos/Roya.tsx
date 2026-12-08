/* 2026-12-09-2 · «La roya del café» — enfermedad + solución (pedido de Ronald: enfermedades, cosas curiosas y cómo solucionarlo).
   Datos reales: Hemileia vastatrix; polvo naranja en el envés = esporas (uredosporas); las mueven viento y salpicadura de lluvia;
   para germinar necesitan agua libre sobre la hoja por varias horas; causa caída prematura de hojas y baja la cosecha siguiente;
   en Ceilán (Sri Lanka), siglo XIX, acabó con el café y se pasaron al té. Manejo: variedades resistentes (Castillo),
   buena nutrición, revisar el envés y pedir asesoría técnica antes de aplicar. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {AvisoSeguir, Camara, Chip, COL, Escenas, Firma, Fondo, Grano, MARCA, Numero, P, Progreso, Puntos, Seguir, Subtitulos, Timeline, Vineta, back, clamp01, ease, glow, io, lerp, sp, useT, FONT} from "../kit";

const ROYA = "#FF8A1E", ROYA2 = "#E25B00", CAFE1 = "#2F8A3E", CAFE2 = "#1B5E2A", CEREZA = "#D6283B";
const hx = (a: string, b: string, x: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * clamp01(x)).toString(16).padStart(2, "0")).join("");
};

/* hoja de café: brillante, borde ondulado, venas; roya 0..1 = manchas naranjas; amarillo 0..1 */
const HojaCafe: React.FC<{x: number; y: number; s?: number; rot?: number; roya?: number; amarillo?: number; seed?: string}> = ({x, y, s = 1, rot = 0, roya = 0, amarillo = 0, seed = "a"}) => {
  const c1 = hx(CAFE1, "#C9B23A", amarillo), c2 = hx(CAFE2, "#8F7A1E", amarillo);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <defs><linearGradient id={`hc${seed}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient></defs>
      <path d="M0,0 C40,-70 160,-110 260,-70 C320,-45 360,-10 380,0 C360,10 320,45 260,70 C160,110 40,70 0,0Z" fill={`url(#hc${seed})`} stroke={c2} strokeWidth={4} />
      <path d="M0,0 L372,0" stroke="#D9F2C8" strokeWidth={4} opacity={.55} />
      {[60, 120, 180, 240, 300].map((k) => <path key={k} d={`M${k},0 q30,-30 50,-${60 - k / 10} M${k},0 q30,30 50,${60 - k / 10}`} stroke="#D9F2C8" strokeWidth={2.5} fill="none" opacity={.4} />)}
      <ellipse cx={170} cy={-40} rx={90} ry={16} fill="#fff" opacity={.18} />
      {roya > 0 && Array.from({length: 9}, (_, k) => {
        const px = 70 + random(`${seed}x${k}`) * 260, py = (random(`${seed}y${k}`) - .5) * 90, r = (14 + random(`${seed}r${k}`) * 16) * clamp01(roya * 1.6 - k * .08);
        return r > 0 ? <g key={k}><circle cx={px} cy={py} r={r * 1.5} fill="#E8C94A" opacity={.5} /><circle cx={px} cy={py} r={r} fill={ROYA} style={{filter: glow(ROYA, 6)}} /></g> : null;
      })}
    </g>
  );
};
const Espora: React.FC<{x: number; y: number; r?: number; rot?: number; op?: number}> = ({x, y, r = 30, rot = 0, op = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`} opacity={op}>
    <path d={`M${-r},0 C${-r},${-r * 1.1} ${r},${-r * 1.2} ${r * 1.1},0 C${r},${r * .9} ${-r},${r * 1.1} ${-r},0Z`} fill={ROYA} stroke={ROYA2} strokeWidth={r * .1} />
    {Array.from({length: 10}, (_, k) => {const a = k / 10 * Math.PI * 2; return <circle key={k} cx={Math.cos(a) * r * .95} cy={Math.sin(a) * r * .8} r={r * .1} fill="#FFD08A" />;})}
    <ellipse cx={-r * .3} cy={-r * .35} rx={r * .3} ry={r * .15} fill="#fff" opacity={.5} />
  </g>
);
const Mata: React.FC<{x: number; y: number; s?: number; t: number; roya?: number; caida?: number; escudo?: number; fuerza?: number}> = ({x, y, s = 1, t, roya = 0, caida = 0, escudo = 0, fuerza = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {escudo > 0 && <ellipse cx={0} cy={-330} rx={360 * escudo} ry={420 * escudo} fill="rgba(79,227,255,.08)" stroke={COL.cyan} strokeWidth={8} style={{filter: glow(COL.cyan, 24)}} />}
    {fuerza > 0 && <ellipse cx={0} cy={-330} rx={300} ry={380} fill={MARCA.lima} opacity={.1 * fuerza} style={{filter: "blur(30px)"}} />}
    <path d="M0,0 L0,-640" stroke="#6B4A2E" strokeWidth={22} />
    {[-560, -470, -380, -290, -200, -110].map((yy, k) => {
      const w = 140 + k * 26, sw = Math.sin(t * 1.4 + k) * 2;
      return <g key={k} transform={`translate(0,${yy}) rotate(${sw})`}>
        <path d={`M0,0 L${-w},${30} M0,0 L${w},${30}`} stroke="#5E8A3A" strokeWidth={8} />
        {[-1, 1].map((sd) => [.45, .9].map((f, j) => {
          const cae = clamp01(caida * 2 - (k * 2 + j) * .1) * (k % 2 ? 1 : .6);
          return <g key={`${sd}${j}`} transform={`translate(0,${cae * 500})`} opacity={1 - cae}>
            <HojaCafe x={sd * w * f} y={30 * f} s={.42} rot={sd > 0 ? 25 + cae * 80 : 155 - cae * 80} roya={roya} amarillo={roya * .6} seed={`m${k}${sd}${j}`} />
          </g>;
        }))}
        {[-1, 1].map((sd) => [0, 1, 2].map((j) => <circle key={`${sd}c${j}`} cx={sd * (30 + j * 16)} cy={14 + (j % 2) * 10} r={13} fill={CEREZA} stroke="#8A1020" strokeWidth={2} opacity={1 - caida * .7} />))}
      </g>;
    })}
  </g>
);

/* S0 · gancho: taza de café que se vuelve té, sobre la silueta de una isla */
const S0: React.FC<{b: number}> = ({b}) => {
  const t = useT();
  const m = io(P(t, 1.4, 2.6));
  return (
    <AbsoluteFill>
      <Fondo tint={ROYA} seed={41} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <path d="M560,560 C660,600 720,720 700,860 C690,960 620,1060 540,1080 C470,1060 420,960 430,840 C440,720 470,600 560,560Z" fill="#1E3A2A" stroke="#4FBF6A" strokeWidth={4} opacity={.8 * P(t, .2, .8)} />
        <g transform={`translate(540,1300) scale(${sp(t, .1, 10)})`}>
          <ellipse cx={0} cy={150} rx={300} ry={46} fill="#E9E4DA" />
          <path d="M-210,-80 L210,-80 C200,80 150,150 0,150 C-150,150 -200,80 -210,-80Z" fill="#F6F1E8" stroke="#CFC6B6" strokeWidth={6} />
          <path d="M210,-30 C300,-30 300,70 190,70" stroke="#F6F1E8" strokeWidth={26} fill="none" />
          <ellipse cx={0} cy={-80} rx={206} ry={36} fill={hx("#4A2A14", "#C9852E", m)} />
          {[-70, 0, 70].map((k, i) => <path key={i} d={`M${k},${-130} c-30,-50 30,-90 0,-150`} stroke="#fff" strokeWidth={10} fill="none" opacity={.35 * (1 - P(((t * .6 + i / 3) % 1), .6, 1))} strokeLinecap="round"
            transform={`translate(0,${-((t * 40 + i * 30) % 60)})`} />)}
          {m > .5 && <g opacity={P(m, .5, 1)}><path d="M120,-110 L200,-260" stroke="#E9E4DA" strokeWidth={4} /><rect x={180} y={-300} width={60} height={50} rx={6} fill="#F4D35E" /></g>}
        </g>
        {/* esporas que vuelan */}
        {Array.from({length: 14}, (_, k) => {const u = ((t * .25 + random(`e${k}`)) % 1); return <Espora key={k} x={random(`ex${k}`) * 1080} y={1800 - u * 1300} r={10} rot={t * 90 + k * 20} op={P(t, 2.4, 3) * .8} />;})}
      </svg>
      <Chip x={540} y={1720} t0={1.4} txt={m > .5 ? "una isla: del café al té" : "una isla cafetera"} col={COL.ambar} size={48} />
      <Chip x={540} y={580} t0={b - 1.6} txt="hoy anda en su cafetal" col={ROYA} size={46} rot={-2} />
    </AbsoluteFill>
  );
};
/* S1 · envés con pústulas naranjas → zoom al microscopio: esporas */
const S1: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const vuelta = sp(t, a + .1, 14, 90);
  const zoom = ease(P(lt, L * .45, L * .65));
  return (
    <AbsoluteFill>
      <Fondo tint={ROYA} seed={42} />
      <AbsoluteFill style={{scale: String(1 + zoom * 3.5), transformOrigin: "560px 1140px", filter: zoom > .2 ? `blur(${(1 - zoom) * 6}px)` : undefined}}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          <g transform={`translate(540,1100) scale(1,${lerp(1, -1, vuelta)}) translate(-540,-1100)`}>
            <HojaCafe x={130} y={1100} s={2.2} roya={P(lt, .4, 1.6)} seed="env" />
          </g>
        </svg>
      </AbsoluteFill>
      {zoom > .4 && <AbsoluteFill style={{opacity: P(zoom, .4, .8)}}>
        <svg width={1080} height={1920}>
          <circle cx={540} cy={1100} r={460} fill="#1A0E06" stroke="#fff" strokeWidth={14} />
          <clipPath id="lente"><circle cx={540} cy={1100} r={450} /></clipPath>
          <g clipPath="url(#lente)">{Array.from({length: 22}, (_, k) => <Espora key={k} x={180 + (k % 5) * 180 + random(`zx${k}`) * 60} y={720 + Math.floor(k / 5) * 170 + Math.sin(t + k) * 8} r={54} rot={random(`zr${k}`) * 180 + t * 8} />)}</g>
        </svg>
      </AbsoluteFill>}
      <Chip x={540} y={600} t0={a + .5} txt="debajo de la hoja (envés)" col={ROYA} size={44} />
      <Chip x={540} y={1700} t0={a + L * .6} txt="esporas = semillitas del hongo" col={COL.ambar} size={42} />
    </AbsoluteFill>
  );
};
/* S2 · viento y salpicadura de lluvia mueven las esporas */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const g = 3000, t0 = .3, gy = 560 + .5 * g * Math.max(0, lt - t0) ** 2, hit = 1000;
  const th = t0 + Math.sqrt(2 * (hit - 560) / g);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={43} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <HojaCafe x={160} y={1040} s={1.3} roya={1} seed="s2a" />
        <HojaCafe x={560} y={1500} s={1.2} rot={-8} roya={P(lt, L * .7, L)} seed="s2b" />
        {Array.from({length: 7}, (_, k) => {const y = 700 + k * 130, x = ((lt * 700 + k * 200) % 1500) - 300; return <path key={k} d={`M${x},${y} q120,-30 240,0 t240,0`} stroke={COL.cyan} strokeWidth={5} fill="none" opacity={.3} strokeLinecap="round" />;})}
        {lt < th && <path d={`M420,${gy - 40} C440,${gy - 10} 446,${gy + 14} 420,${gy + 24} C394,${gy + 14} 400,${gy - 10} 420,${gy - 40}Z`} fill="#8FD0FF" />}
        {lt >= th && Array.from({length: 12}, (_, k) => {
          const dt = lt - th, an = -Math.PI * (k + .5) / 12, v = 700 + (k % 3) * 200;
          const x = 420 + Math.cos(an) * v * dt + 260 * dt * dt * 2, y = hit + Math.sin(an) * v * dt + .5 * 1800 * dt * dt;
          return k % 2 ? <Espora key={k} x={x} y={y} r={12} rot={dt * 400} /> : <circle key={k} cx={x} cy={y} r={8} fill="#8FD0FF" />;
        })}
      </svg>
      <Chip x={300} y={640} t0={a + .2} txt="lluvia" col={COL.cyan} size={44} />
      <Chip x={800} y={820} t0={a + 1} txt="viento" col="#CFE9FF" size={44} />
    </AbsoluteFill>
  );
};
/* S3 · la espora necesita una gota por varias horas: germina y entra por un poro */
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const horas = P(lt, .5, L * .85), tubo = P(lt, L * .4, L * .9);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={44} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1200} width={1080} height={720} fill={CAFE1} />
        {Array.from({length: 12}, (_, k) => <path key={k} d={`M${k * 100},1200 l50,-0 l40,720`} stroke={CAFE2} strokeWidth={3} opacity={.4} />)}
        {/* gota sobre la hoja */}
        <ellipse cx={540} cy={1170} rx={330} ry={170} fill="rgba(160,215,255,.35)" stroke="rgba(220,240,255,.8)" strokeWidth={6} />
        <ellipse cx={430} cy={1080} rx={90} ry={26} fill="#fff" opacity={.5} />
        <Espora x={440} y={1170} r={44} rot={10} />
        {/* tubo germinativo hacia el poro */}
        <path d={`M480,1176 C560,1190 620,1230 ${lerp(480, 690, tubo)},${lerp(1176, 1260, tubo)}`} stroke={ROYA} strokeWidth={14} fill="none" strokeLinecap="round" opacity={tubo > 0 ? 1 : 0} />
        <ellipse cx={700} cy={1270} rx={22} ry={46} fill="#0E2A14" stroke="#9BE38A" strokeWidth={5} />
        {/* reloj de horas */}
        <g transform="translate(830,720)">
          <circle r={110} fill="#101A33" stroke="#fff" strokeWidth={8} />
          <path d={`M0,0 L0,-96 A96,96 0 ${horas > .5 ? 1 : 0} 1 ${Math.sin(horas * Math.PI * 2) * 96},${-Math.cos(horas * Math.PI * 2) * 96}Z`} fill={COL.cyan} opacity={.5} />
          <line x1={0} y1={0} x2={Math.sin(horas * 24 * Math.PI) * 70} y2={-Math.cos(horas * 24 * Math.PI) * 70} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          <text y={160} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#fff" textAnchor="middle">varias horas</text>
        </g>
      </svg>
      <Chip x={300} y={720} t0={a + .3} txt="sin agua no entra" col={COL.cyan} size={42} />
      <Chip x={700} y={1420} t0={a + L * .8} txt="entra por un poro" col={ROYA} size={40} />
    </AbsoluteFill>
  );
};
/* S4 · la hoja enferma se cae (física de hoja que cae balanceándose) y baja la próxima cosecha */
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const caida = P(lt, .4, L * .7);
  const cos = lerp(1, .35, ease(P(lt, L * .55, L)));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={45} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1600} width={1080} height={320} fill="#3A2A1A" />
        <Mata x={420} y={1620} s={1.15} t={t} roya={1} caida={caida} />
        {/* hoja grande que cae balanceándose */}
        {(() => {const u = Math.max(0, lt - .3); const y = 700 + u * 260, x = 760 + Math.sin(u * 3) * 120; return y < 1640 ? <HojaCafe x={x} y={y} s={.8} rot={Math.sin(u * 3) * 40 + 20} roya={1} amarillo={.8} seed="cae" /> : null;})()}
        {/* barra de la próxima cosecha */}
        <g transform="translate(700,1100)">
          <rect x={0} y={-300} width={120} height={300} rx={14} fill="rgba(255,255,255,.12)" />
          <rect x={0} y={-300 * cos} width={120} height={300 * cos} rx={14} fill={CEREZA} style={{filter: glow(CEREZA, 16)}} />
          <text x={60} y={50} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#fff" textAnchor="middle">próxima</text>
          <text x={60} y={88} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#fff" textAnchor="middle">cosecha</text>
        </g>
      </svg>
      <Chip x={540} y={600} t0={a + .6} txt="hojas que se caen antes" col={COL.rojo} size={44} />
    </AbsoluteFill>
  );
};
/* S5 · historia: Sri Lanka, siglo XIX, cafetales → té */
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const cambio = P(lt, L * .55, L * .85);
  return (
    <AbsoluteFill>
      <Fondo tint="#C98A4A" seed={46} />
      <AbsoluteFill style={{background: "radial-gradient(70% 60% at 50% 50%, rgba(255,220,160,.12), rgba(0,0,0,0))"}} />
      <svg width={1080} height={1920} style={{position: "absolute", filter: "sepia(.35)"}}>
        <path d="M560,620 C700,660 800,820 780,1000 C770,1140 680,1280 560,1310 C460,1280 380,1140 390,980 C400,820 450,660 560,620Z" fill="#2E4A2A" stroke="#E8D9B0" strokeWidth={6} />
        {Array.from({length: 12}, (_, k) => {
          const x = 470 + (k % 3) * 90, y = 760 + Math.floor(k / 3) * 120, e = clamp01(cambio * 2 - k * .08);
          return <g key={k}>
            <circle cx={x} cy={y} r={30} fill={hx("#3E8A3A", "#8A5A2A", P(lt, .5 + k * .1, 1.5 + k * .1))} opacity={1 - e} />
            <ellipse cx={x} cy={y + 6} rx={36 * back(e)} ry={22 * back(e)} fill="#6FBF5A" stroke="#2E6A2A" strokeWidth={3} />
          </g>;
        })}
      </svg>
      <Chip x={540} y={560} t0={a + .3} txt="Sri Lanka · siglo XIX" col="#E8D9B0" size={46} />
      <Chip x={540} y={1460} t0={a + L * .6} txt="del café al té" col={COL.verde} size={50} />
    </AbsoluteFill>
  );
};
/* S6 · 1) variedad resistente: escudo, las esporas rebotan */
const S6: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a;
  const esc = sp(t, a + 1.1, 10);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={47} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1650} width={1080} height={270} fill="#3A2A1A" />
        <Mata x={540} y={1660} s={1.15} t={t} escudo={esc} />
        {Array.from({length: 10}, (_, k) => {
          const u = ((lt * .5 + k / 10) % 1 + 1) % 1, ang = k * .63;
          const r = u < .5 ? lerp(700, 430, u * 2) : lerp(430, 700, (u - .5) * 2);
          return <Espora key={k} x={540 + Math.cos(ang) * r} y={1280 + Math.sin(ang) * r * .9} r={14} rot={t * 200} op={P(lt, 1, 1.4)} />;
        })}
      </svg>
      <Chip x={540} y={640} t0={a + 1.3} txt="variedad resistente (ej.: Castillo)" col={COL.cyan} size={40} />
    </AbsoluteFill>
  );
};
/* S7 · 2) bien nutrida: la raíz toma alimento y la planta se pone fuerte */
const S7: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a;
  const f = ease(P(lt, .8, 2.6));
  return (
    <AbsoluteFill>
      <Fondo tint={MARCA.lima} seed={48} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1450} width={1080} height={470} fill="#3A2A1A" />
        {[-1, -.4, .4, 1].map((d, k) => <path key={k} d={`M540,1460 C${540 + d * 60},1580 ${540 + d * 180},1680 ${540 + d * 240},1860`} stroke="#E8D6B0" strokeWidth={12} fill="none" style={{filter: glow(MARCA.lima, 14 * f)}} />)}
        {Array.from({length: 18}, (_, k) => {const u = ((lt * .5 + k / 18) % 1 + 1) % 1, d = [-1, -.4, .4, 1][k % 4];
          return <circle key={k} cx={540 + d * 240 * (1 - u)} cy={lerp(1860, 1460, u)} r={10} fill={[COL.ambar, MARCA.lima, COL.cyan][k % 3]} opacity={P(lt, .6, 1)} />;})}
        <Mata x={540} y={1460} s={.95} t={t} fuerza={f} />
      </svg>
      <Chip x={540} y={640} t0={a + .9} txt="planta fuerte, menos enferma" col={MARCA.lima} size={44} />
    </AbsoluteFill>
  );
};
/* S8 · 3) revisar el envés cada mes y pedir asesoría */
const S8: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const vuelta = sp(t, a + .6, 13, 80);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={49} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1060) scale(1,${lerp(1, -1, vuelta)}) translate(-540,-1060)`}><HojaCafe x={160} y={1060} s={2} roya={vuelta > .5 ? .7 : 0} seed="rev" /></g>
        {/* lupa que pasa */}
        {(() => {const lx = lerp(300, 760, io(P(lt, 1, L * .6))), ly = 1040 + Math.sin(lt * 2) * 30; return <g>
          <circle cx={lx} cy={ly} r={110} fill="rgba(255,255,255,.08)" stroke="#fff" strokeWidth={12} />
          <line x1={lx + 80} y1={ly + 80} x2={lx + 170} y2={ly + 170} stroke="#fff" strokeWidth={22} strokeLinecap="round" /></g>;})()}
        {/* calendario */}
        <g transform={`translate(800,1500) scale(${sp(t, a + L * .35, 11)})`}>
          <rect x={-120} y={-110} width={240} height={220} rx={20} fill="#fff" />
          <rect x={-120} y={-110} width={240} height={60} rx={20} fill={COL.rojo} />
          <text y={50} fontFamily={FONT} fontWeight={900} fontSize={60} fill="#0A0F24" textAnchor="middle">1×</text>
          <text y={-68} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#fff" textAnchor="middle">CADA MES</text>
        </g>
      </svg>
      <Chip x={540} y={640} t0={a + .6} txt="revise el envés" col={COL.violeta} size={46} />
      <Chip x={330} y={1560} t0={a + L * .65} txt="asesoría antes de aplicar" col={COL.ambar} size={38} />
    </AbsoluteFill>
  );
};
/* S9 · pregunta */
const S9: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fondo tint={ROYA} seed={50} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <HojaCafe x={200} y={1050} s={1.8 * sp(t, a, 11)} roya={.8} seed="q" />
      </svg>
      {["Sí, me ha caído", "No, todavía no"].map((o, i) => (
        <div key={i} style={{position: "absolute", left: 540, top: 1420 + i * 150, translate: "-50% -50%", scale: String(sp(t, a + .3 + i * .15, 10)), fontFamily: FONT, fontWeight: 800, fontSize: 54,
          color: "#fff", background: "rgba(255,255,255,.08)", border: `4px solid ${i ? COL.cyan : ROYA}`, padding: "20px 56px", borderRadius: 26, whiteSpace: "nowrap"}}>{o}</div>
      ))}
    </AbsoluteFill>
  );
};

export const Roya: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const lista = [
    {from: 0, to: ST[1], el: <S0 b={ST[1]} />, dir: "zoom" as const},
    {from: ST[1], to: ST[2], el: <S1 a={ST[1]} b={b(1)} />, dir: "up" as const},
    {from: ST[2], to: ST[3], el: <S2 a={ST[2]} b={b(2)} />, dir: "left" as const},
    {from: ST[3], to: ST[4], el: <S3 a={ST[3]} b={b(3)} />, dir: "zoom" as const},
    {from: ST[4], to: ST[5], el: <S4 a={ST[4]} b={b(4)} />, dir: "up" as const},
    {from: ST[5], to: ST[6], el: <S5 a={ST[5]} b={b(5)} />, dir: "left" as const},
    {from: ST[6], to: ST[7], el: <S6 a={ST[6]} b={b(6)} />, dir: "zoom" as const},
    {from: ST[7], to: ST[8], el: <S7 a={ST[7]} b={b(7)} />, dir: "up" as const},
    {from: ST[8], to: ST[9], el: <S8 a={ST[8]} b={b(8)} />, dir: "left" as const},
    {from: ST[9], to: end + 3, el: <S9 a={ST[9]} />, dir: "zoom" as const},
  ];
  const sol = [ST[6], ST[7], ST[8]];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[1.4, ...sol]}>
        <Escenas lista={lista} />
      </Camara>
      {sol.map((d, i) => <Numero key={i} n={i + 1} total={3} t0={d} />)}
      <Vineta />
      <Grano />
      <Subtitulos tl={tl} />
      <Puntos inicios={sol} />
      <Progreso tl={tl} />
      <AvisoSeguir t0={ST[4] + 1.5} />
      <Seguir t0={ST[10]} t1={end + .2} />
      <Firma tl={tl} msg="Comparta este video con un caficultor." />
    </AbsoluteFill>
  );
};
