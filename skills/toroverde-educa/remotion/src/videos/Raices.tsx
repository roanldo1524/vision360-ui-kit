/* 2026-12-09-4 · «Lo que hay debajo de una mata» — suelo y planta.
   Datos reales: H. J. Dittmer (1937, American Journal of Botany) midió una planta de centeno de 4 meses sembrada en un cajón de tierra:
   unos 13 millones de raíces con ~620 km de largo, y ~14 mil millones de pelos radicales con ~10.600 km. Medellín–Bogotá por carretera
   ronda los 415 km. Los pelos radicales aumentan muchísimo la superficie de absorción de agua y nutrientes, viven poco (días a semanas)
   y se renuevan cerca de la punta. Suelo compactado frena las raíces; el encharcamiento deja la raíz sin oxígeno; trasplantar con
   el pan de tierra protege las raíces finas. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {AvisoSeguir, Camara, Chip, COL, Escenas, Firma, Fondo, Grano, MARCA, Numero, P, Progreso, Puntos, Seguir, Subtitulos, Timeline, Vineta, clamp01, ease, glow, io, lerp, sp, useT, FONT} from "../kit";

const TIERRA = "#3B2616", TIERRA2 = "#2A1A0E", RAIZ = "#F1E2C0", AGUA = "#5CC8FF";
const miles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

type Seg = {x1: number; y1: number; x2: number; y2: number; cx: number; cy: number; w: number; t0: number};
const genRaices = (seed: string, x: number, y: number, len: number, prof: number): Seg[] => {
  const out: Seg[] = [];
  const go = (x0: number, y0: number, ang: number, L: number, w: number, d: number, t0: number, id: string) => {
    const x1 = x0 + Math.cos(ang) * L, y1 = y0 + Math.sin(ang) * L;
    const cx = (x0 + x1) / 2 + (random(id + "c") - .5) * L * .4, cy = (y0 + y1) / 2 + (random(id + "d") - .5) * L * .3;
    out.push({x1: x0, y1: y0, x2: x1, y2: y1, cx, cy, w, t0});
    if (d >= prof) return;
    const n = 2 + (random(id + "n") > .5 ? 1 : 0);
    for (let k = 0; k < n; k++) go(x1, y1, ang + (random(id + k) - .5) * 1.5, L * (.62 + random(id + k + "l") * .18), w * .62, d + 1, t0 + .13, id + k);
  };
  [-.5, 0, .5].map((da, k) => go(x, y, Math.PI / 2 + da, len, 16, 0, k * .03, seed + k));
  return out;
};
const Raiz: React.FC<{segs: Seg[]; g: number; col?: string; op?: number}> = ({segs, g, col = RAIZ, op = 1}) => (
  <g opacity={op}>
    {segs.map((s, i) => {
      const p = clamp01((g - s.t0) / .16);
      if (p <= 0) return null;
      const x = lerp(s.x1, s.x2, p), y = lerp(s.y1, s.y2, p);
      return <path key={i} d={`M${s.x1},${s.y1} Q${lerp(s.x1, s.cx, p)},${lerp(s.y1, s.cy, p)} ${x},${y}`} stroke={col} strokeWidth={Math.max(1.5, s.w)} fill="none" strokeLinecap="round" />;
    })}
  </g>
);
const Suelo: React.FC<{y: number; seed: string; h?: number}> = ({y, seed, h = 1920}) => (
  <g>
    <rect y={y} width={1080} height={h - y} fill={TIERRA} />
    {Array.from({length: 60}, (_, k) => <circle key={k} cx={random(seed + "x" + k) * 1080} cy={y + random(seed + "y" + k) * (h - y)} r={3 + random(seed + "r" + k) * 9} fill={TIERRA2} opacity={.8} />)}
    <rect y={y - 6} width={1080} height={14} fill="#5A3A1E" />
  </g>
);
const Centeno: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-28, -14, 0, 14, 28].map((a, k) => <g key={k} transform={`rotate(${a + Math.sin(t * 1.6 + k) * 3})`}>
      <path d="M0,0 L0,-300" stroke="#9BC45A" strokeWidth={8} />
      <path d="M0,-300 l0,-90" stroke="#D9C27A" strokeWidth={18} strokeLinecap="round" strokeDasharray="10 6" />
      <path d="M0,-150 q30,-40 70,-60" stroke="#7FAF44" strokeWidth={6} fill="none" />
    </g>)}
  </g>
);

/* S0 · gancho: la raíz crece y se desenrolla en una línea de 600 km */
const S0: React.FC<{b: number}> = ({b}) => {
  const t = useT();
  const segs = React.useMemo(() => genRaices("r0", 540, 1000, 170, 5), []);
  const g = ease(P(t, .2, 3.2)), linea = ease(P(t, 3.4, b - .6));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={61} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Suelo y={1000} seed="s0" />
        <Raiz segs={segs} g={g} op={1 - linea * .7} col={RAIZ} />
        <Centeno x={540} y={1000} s={sp(t, .1, 11) * .9} t={t} />
        {linea > 0 && <g>
          <line x1={80} y1={1820} x2={80 + 920 * linea} y2={1820} stroke={MARCA.lima} strokeWidth={14} strokeLinecap="round" style={{filter: glow(MARCA.lima, 14)}} />
          <text x={540} y={1760} fontFamily={FONT} fontWeight={900} fontSize={110} fill="#fff" textAnchor="middle" style={{filter: glow(COL.ambar, 20)}}>{miles(linea * 620)} km</text>
        </g>}
      </svg>
      <Chip x={540} y={660} t0={.6} txt="1 mata · 4 meses" col={COL.ambar} size={46} />
    </AbsoluteFill>
  );
};
/* S1 · 1937: el cajón de tierra y la cinta de medir */
const S1: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const segs = React.useMemo(() => genRaices("r1", 540, 980, 110, 5), []);
  const cinta = ease(P(lt, L * .45, L * .95));
  return (
    <AbsoluteFill>
      <Fondo tint="#C98A4A" seed={62} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(0,${(1 - sp(t, a, 11, 90)) * 600})`}>
          <rect x={250} y={960} width={580} height={620} fill={TIERRA} stroke="#A0703A" strokeWidth={22} />
          {[0, 1, 2].map((k) => <line key={k} x1={250} y1={1110 + k * 160} x2={830} y2={1110 + k * 160} stroke="#A0703A" strokeWidth={6} opacity={.4} />)}
          <clipPath id="caj"><rect x={260} y={960} width={560} height={610} /></clipPath>
          <g clipPath="url(#caj)"><Raiz segs={segs} g={P(lt, .2, 2.4)} /></g>
          <Centeno x={540} y={960} s={.7} t={t} />
        </g>
        {/* cinta métrica amarilla que se desenrolla */}
        <g opacity={cinta > 0 ? 1 : 0}>
          <circle cx={900} cy={1700} r={80} fill="#F4C430" stroke="#9A7A10" strokeWidth={8} />
          <rect x={900 - 820 * cinta} y={1690} width={820 * cinta} height={40} fill="#F4D35E" />
          {Array.from({length: 40}, (_, k) => 900 - k * 20 > 900 - 820 * cinta && <line key={k} x1={900 - k * 20} y1={1690} x2={900 - k * 20} y2={k % 5 ? 1704 : 1716} stroke="#333" strokeWidth={3} />)}
        </g>
        <g transform={`translate(220,800) rotate(-6) scale(${sp(t, a + .4, 9)})`}>
          <rect x={-120} y={-70} width={240} height={140} rx={18} fill="#fff" />
          <rect x={-120} y={-70} width={240} height={44} rx={18} fill={COL.rojo} />
          <text y={50} fontFamily={FONT} fontWeight={900} fontSize={64} fill="#0A0F24" textAnchor="middle">1937</text>
        </g>
      </svg>
      <Chip x={720} y={820} t0={a + .9} txt="un cajón de tierra" col="#E8D9B0" size={42} />
    </AbsoluteFill>
  );
};
/* S2 · comparación: Medellín → Bogotá por carretera vs. las raíces */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const ruta = ease(P(lt, .3, L * .5)), raiz = ease(P(lt, L * .45, L * .9));
  const R = "M220,1330 C300,1250 260,1200 380,1120 C480,1050 560,1150 640,1020 C720,900 760,920 840,820";
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={63} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 7}, (_, k) => <path key={k} d={`M${-100 + k * 200},1700 l220,-420 l200,420Z`} fill="#16324F" opacity={.5} />)}
        <path d={R} stroke="#fff" strokeWidth={18} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ruta} opacity={.9} />
        {[[220, 1330, "Medellín"], [840, 820, "Bogotá"]].map(([x, y, n], k) => <g key={k} transform={`translate(${x},${y}) scale(${sp(t, a + .2 + k * .8, 9)})`}>
          <path d="M0,0 C-30,-40 -40,-60 -40,-80 a40,40 0 0 1 80,0 C40,-60 30,-40 0,0Z" fill={k ? COL.magenta : COL.cyan} /><circle cy={-80} r={16} fill="#fff" />
          <text y={60} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#fff" textAnchor="middle">{n}</text></g>)}
        <g transform="translate(110,1560)">
          <text y={0} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#fff">carretera</text>
          <rect y={14} width={860 * .67 * ruta} height={36} rx={18} fill="#fff" />
          <text y={110} fontFamily={FONT} fontWeight={800} fontSize={34} fill={MARCA.lima}>raíces de 1 mata</text>
          <rect y={124} width={860 * raiz} height={36} rx={18} fill={MARCA.lima} style={{filter: glow(MARCA.lima, 14)}} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
/* S3 · zoom a la punta: brotan los pelitos; contador hasta 10.000 km */
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const km = ease(P(lt, L * .45, L * .95));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={64} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <path d="M540,640 C560,900 520,1150 540,1500" stroke={RAIZ} strokeWidth={90} fill="none" strokeLinecap="round" />
        <path d="M540,1500 q0,60 -10,90" stroke="#E6C98A" strokeWidth={70} strokeLinecap="round" />
        {Array.from({length: 70}, (_, k) => {
          const yy = 700 + (k / 70) * 760, side = k % 2 ? 1 : -1, s = sp(t, a + .2 + (1 - k / 70) * 1.2, 10, 160);
          const len = (90 + random(`ph${k}`) * 110) * s, wob = Math.sin(t * 2 + k) * 6;
          const x0 = 540 + side * 44 + Math.sin(yy / 120) * 10;
          return <path key={k} d={`M${x0},${yy} q${side * len * .5},${wob - 10} ${side * len},${wob + 18}`} stroke="#FFF8E8" strokeWidth={4} fill="none" strokeLinecap="round" opacity={.9} />;
        })}
        {km > 0 && <text x={540} y={1760} fontFamily={FONT} fontWeight={900} fontSize={110} fill="#fff" textAnchor="middle" style={{filter: glow(COL.verde, 20)}}>{miles(km * 10600)} km</text>}
      </svg>
      <Chip x={540} y={660} t0={a + .5} txt="pelitos: miles de millones" col={COL.verde} size={44} />
    </AbsoluteFill>
  );
};
/* S4 · los pelitos son la boca: agua y alimento entran y suben */
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint={AGUA} seed={65} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect width={1080} height={1920} fill={TIERRA} opacity={.55} />
        <path d="M540,600 L540,1800" stroke={RAIZ} strokeWidth={120} strokeLinecap="round" />
        {Array.from({length: 10}, (_, k) => {const y = 760 + k * 105, sd = k % 2 ? 1 : -1;
          return <path key={k} d={`M${540 + sd * 58},${y} q${sd * 140},-20 ${sd * 300},20`} stroke="#FFF8E8" strokeWidth={8} fill="none" strokeLinecap="round" />;})}
        {Array.from({length: 40}, (_, k) => {
          const sd = k % 2 ? 1 : -1, y = 760 + (k % 10) * 105, u = ((lt * .45 + random(`w${k}`)) % 1 + 1) % 1;
          const x = u < .6 ? 540 + sd * lerp(380, 60, u / .6) : 540, yy = u < .6 ? y + 20 * (1 - u / .6) : lerp(y, 600, (u - .6) / .4);
          const c = k % 3 === 0 ? COL.ambar : k % 3 === 1 ? AGUA : COL.magenta;
          return <circle key={k} cx={x} cy={yy} r={k % 3 === 1 ? 14 : 10} fill={c} opacity={P(lt, .2, .6)} style={{filter: glow(c, 8)}} />;
        })}
      </svg>
      <Chip x={240} y={700} t0={a + .5} txt="agua" col={AGUA} size={46} />
      <Chip x={840} y={700} t0={a + 1.1} txt="alimento" col={COL.ambar} size={46} />
    </AbsoluteFill>
  );
};
/* S5 · viven poco y se renuevan: la punta avanza, los viejos se secan, nacen nuevos */
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const tip = lerp(1000, 1650, P(lt, 0, L));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={66} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <path d={`M540,600 L540,${tip}`} stroke={RAIZ} strokeWidth={80} strokeLinecap="round" />
        {Array.from({length: 40}, (_, k) => {
          const y = 640 + k * 26; if (y > tip - 60) return null;
          const edad = (tip - 60 - y) / 600, sd = k % 2 ? 1 : -1;
          const viva = clamp01(edad * 3) * (1 - clamp01((edad - .6) * 3)), seco = clamp01((edad - .5) * 2);
          const col = `rgb(${lerp(255, 140, seco)},${lerp(248, 100, seco)},${lerp(232, 60, seco)})`;
          return <path key={k} d={`M${540 + sd * 38},${y} q${sd * 70},-10 ${sd * 150 * viva},${10 + seco * 30}`} stroke={col} strokeWidth={5} fill="none" strokeLinecap="round" opacity={viva + seco * .3} />;
        })}
        <g transform="translate(860,820)">
          <circle r={100} fill="#101A33" stroke="#fff" strokeWidth={8} />
          <line x1={0} y1={0} x2={Math.sin(lt * 6) * 70} y2={-Math.cos(lt * 6) * 70} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          <text y={150} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#fff" textAnchor="middle">días</text>
        </g>
      </svg>
      <Chip x={540} y={1800} t0={a + .8} txt="se secan y salen nuevos" col={COL.violeta} size={42} />
    </AbsoluteFill>
  );
};
/* S6 · 1) la bota aprieta el suelo mojado: la raíz se dobla */
const S6: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const pisa = sp(t, a + .9, 8, 200), comp = clamp01(pisa);
  const dobla = ease(P(lt, L * .45, L * .9));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.rojo} seed={67} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={900} width={1080} height={1020} fill={TIERRA} />
        {Array.from({length: 90}, (_, k) => {const x = (k % 15) * 74 + 30, y0 = 960 + Math.floor(k / 15) * 120, y = lerp(y0, 960 + Math.floor(k / 15) * 70 + 40, comp * clamp01(1 - Math.abs(x - 540) / 600));
          return <circle key={k} cx={x + (random(`c${k}`) - .5) * 20} cy={y} r={26} fill={TIERRA2} stroke="#4A301A" strokeWidth={3} />;})}
        <path d={`M300,900 L300,1150 C300,${1250 + dobla * 40} ${300 + dobla * 220},${1260 + dobla * 20} ${300 + dobla * 420},${1250 + dobla * 60}`} stroke={RAIZ} strokeWidth={22} fill="none" strokeLinecap="round" />
        {/* bota */}
        <g transform={`translate(560,${lerp(500, 820, comp)})`}>
          <path d="M-120,-260 L60,-260 L70,-40 L200,10 L200,90 L-130,90Z" fill="#1E2A38" stroke="#0A1018" strokeWidth={8} />
          <rect x={-140} y={80} width={350} height={26} rx={8} fill="#0A1018" />
        </g>
        {comp > .5 && Array.from({length: 10}, (_, k) => {const d = lt - .9; const an = Math.PI + k / 9 * Math.PI;
          return <circle key={k} cx={560 + Math.cos(an) * 300 * d} cy={900 + Math.sin(an) * 200 * d + 900 * d * d} r={10} fill="#8FD0FF" opacity={1 - P(d, .3, .7)} />;})}
      </svg>
      <Chip x={540} y={660} t0={a + .3} txt="suelo mojado + pisadas" col={COL.rojo} size={44} />
      <Chip x={720} y={1560} t0={a + L * .6} txt="la raíz se dobla" col={RAIZ} size={42} />
    </AbsoluteFill>
  );
};
/* S7 · 2) encharcado: el agua llena los poros, las burbujas de aire se escapan; drenado: vuelve el aire */
const S7: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const agua = ease(P(lt, .2, 1.2)) * (1 - ease(P(lt, L * .6, L * .85)));
  return (
    <AbsoluteFill>
      <Fondo tint={AGUA} seed={68} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={860} width={1080} height={1060} fill={TIERRA} />
        {Array.from({length: 48}, (_, k) => {const x = 60 + (k % 8) * 140, y = 940 + Math.floor(k / 8) * 160;
          return <g key={k}><circle cx={x} cy={y} r={56} fill={TIERRA2} /><circle cx={x + 70} cy={y + 80} r={30} fill={agua > .5 ? "rgba(92,200,255,.7)" : "rgba(255,255,255,.18)"} /></g>;})}
        <rect y={860 - agua * 80} width={1080} height={agua * 1060 + 80} fill="rgba(92,200,255,.35)" />
        <path d="M540,860 C520,1100 580,1300 540,1700" stroke={agua > .5 ? "#B89A6A" : RAIZ} strokeWidth={30} fill="none" strokeLinecap="round" />
        {Array.from({length: 16}, (_, k) => {const u = ((lt * .7 + k / 16) % 1 + 1) % 1, x = 100 + random(`b${k}`) * 880;
          return agua > .3 ? <circle key={k} cx={x + Math.sin(u * 12) * 10} cy={lerp(1800, 800, u)} r={12 + (k % 3) * 5} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - u} /> : null;})}
        {lt > L * .7 && <text x={540} y={1820} fontFamily={FONT} fontWeight={900} fontSize={56} fill={MARCA.lima} textAnchor="middle" opacity={P(lt, L * .7, L * .8)}>drenado: vuelve el aire</text>}
      </svg>
      <Chip x={540} y={700} t0={a + .5} txt="sin aire, la raíz se ahoga" col={AGUA} size={42} />
    </AbsoluteFill>
  );
};
/* S8 · 3) trasplante con pan de tierra (bien) vs. raíz pelada (mal) */
const S8: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const sube = ease(P(lt, .3, 1.6));
  return (
    <AbsoluteFill>
      <Fondo tint={MARCA.lima} seed={69} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1500} width={1080} height={420} fill={TIERRA} />
        <g transform={`translate(300,${lerp(1500, 1150, sube)})`}>
          <path d="M-150,0 C-150,180 150,180 150,0Z" fill={TIERRA} stroke="#5A3A1E" strokeWidth={6} />
          {Array.from({length: 8}, (_, k) => <path key={k} d={`M${-100 + k * 28},10 q10,60 ${(k - 4) * 6},110`} stroke={RAIZ} strokeWidth={4} fill="none" opacity={.6} />)}
          <Centeno x={0} y={0} s={.55} t={t} />
          <circle cx={0} cy={-260} r={70 * sp(t, a + L * .5, 9)} fill={COL.verde} /><path d={`M-30,-260 l22,24 l40,-48`} stroke="#fff" strokeWidth={14} fill="none" opacity={sp(t, a + L * .5, 9)} strokeLinecap="round" />
        </g>
        <g transform={`translate(790,${lerp(1500, 1100, sube)})`}>
          <path d="M0,0 C-20,80 30,140 -10,240 M0,0 C40,70 10,160 40,220 M0,0 C-60,60 -50,150 -80,200" stroke="#C8B48A" strokeWidth={6} fill="none" />
          {Array.from({length: 8}, (_, k) => {const u = P(lt, 1 + k * .1, 2 + k * .1); return <path key={k} d={`M${-40 + k * 10},${100 + k * 10} l${(k - 4) * 6},${12}`} stroke="#FFF8E8" strokeWidth={3}
            transform={`translate(${(k - 4) * 40 * u},${600 * u * u})`} opacity={1 - u} />;})}
          <Centeno x={0} y={0} s={.55} t={t} />
          <g opacity={sp(t, a + L * .55, 9)}><circle cx={0} cy={-260} r={70} fill={COL.rojo} /><path d="M-26,-286 L26,-234 M26,-286 L-26,-234" stroke="#fff" strokeWidth={14} strokeLinecap="round" /></g>
        </g>
      </svg>
      <Chip x={300} y={1720} t0={a + L * .4} txt="con pan de tierra" col={MARCA.lima} size={40} />
      <Chip x={790} y={1720} t0={a + L * .45} txt="raíz pelada" col={COL.rojo} size={40} />
    </AbsoluteFill>
  );
};
/* S9 · pregunta */
const S9: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  const segs = React.useMemo(() => genRaices("r9", 540, 980, 120, 4), []);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={70} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(0,${-Math.sin(P(t, a, a + 1.5) * Math.PI / 2) * 120})`}><Raiz segs={segs} g={1} /><Centeno x={540} y={980} s={.8} t={t} /></g>
      </svg>
      {["Sí, ¡era enorme!", "Nunca lo he hecho"].map((o, i) => (
        <div key={i} style={{position: "absolute", left: 540, top: 1460 + i * 150, translate: "-50% -50%", scale: String(sp(t, a + .3 + i * .15, 10)), fontFamily: FONT, fontWeight: 800, fontSize: 54,
          color: "#fff", background: "rgba(10,15,36,.7)", border: `4px solid ${i ? COL.cyan : MARCA.lima}`, padding: "20px 56px", borderRadius: 26, whiteSpace: "nowrap"}}>{o}</div>
      ))}
    </AbsoluteFill>
  );
};

export const Raices: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const E = [S1, S2, S3, S4, S5, S6, S7, S8];
  const dirs = ["left", "zoom", "up", "zoom", "left", "up", "zoom", "left"] as const;
  const lista = [
    {from: 0, to: ST[1], el: <S0 b={ST[1]} />, dir: "zoom" as const},
    ...E.map((C, k) => ({from: ST[k + 1], to: ST[k + 2], el: <C a={ST[k + 1]} b={b(k + 1)} />, dir: dirs[k]})),
    {from: ST[9], to: end + 3, el: <S9 a={ST[9]} />, dir: "zoom" as const},
  ];
  const sol = [ST[6], ST[7], ST[8]];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[ST[6] + .9, ...sol]}>
        <Escenas lista={lista} />
      </Camara>
      {sol.map((d, i) => <Numero key={i} n={i + 1} total={3} t0={d} />)}
      <Vineta />
      <Grano />
      <Subtitulos tl={tl} />
      <Puntos inicios={sol} />
      <Progreso tl={tl} />
      <AvisoSeguir t0={ST[4] + 1.4} />
      <Seguir t0={ST[10]} t1={end + .2} />
      <Firma tl={tl} msg="Comparta este video con alguien que siembra." />
    </AbsoluteFill>
  );
};
