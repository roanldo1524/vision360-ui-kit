/* 2026-12-09-3 · «La broca del café» — plaga + cómo manejarla.
   Datos reales: Hypothenemus hampei, escarabajo de ~1,5 a 2 mm (cabeza de alfiler); considerada la plaga más dañina del café en el mundo;
   la hembra vuela, entra al fruto por el disco (ombligo), hace galerías en la semilla y pone huevos; las larvas se alimentan del grano
   (café brocado = pasilla, pierde peso y calidad); los machos tienen alas reducidas, no vuelan y no salen del fruto; se aparean con sus
   hermanas adentro; proporción cercana a 10 hembras por macho; las hembras salen a infestar frutos nuevos. Manejo (Cenicafé):
   recolección oportuna de maduros, sobremaduros y secos (Re-Re), recoger los frutos del suelo, evaluar la infestación y pedir asesoría. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {AvisoSeguir, Camara, Chip, COL, Escenas, Firma, Fondo, Grano, MARCA, Numero, P, Progreso, Puntos, Seguir, Subtitulos, Timeline, Vineta, clamp01, ease, glow, io, lerp, sp, useT, FONT} from "../kit";

const ROJO = "#E3253B", ROJO2 = "#8E0F22", MORADO = "#5A1830", SECO = "#2A1A14", PULPA = "#F4D9A6", GRANO = "#E9D6A8", BROCA = "#3A2418";

/* broca vista de lado: cuerpo cilíndrico, pronoto con puntitos, pelitos; alas que aletean si vuela */
const Broca: React.FC<{x: number; y: number; s?: number; rot?: number; vuela?: boolean; t?: number; macho?: boolean; op?: number}> = ({x, y, s = 1, rot = 0, vuela = false, t = 0, macho = false, op = 1}) => {
  const ala = vuela ? .25 + Math.abs(Math.sin(t * 60)) * .75 : 0;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s * (macho ? .75 : 1)})`} opacity={op}>
      {vuela && [-1, 1].map((d) => <ellipse key={d} cx={-10} cy={-40} rx={70} ry={26 * ala} transform={`rotate(${d * 12 - 20},-10,-10)`} fill="rgba(220,240,255,.45)" stroke="rgba(255,255,255,.8)" strokeWidth={2} />)}
      {[-28, 0, 26].map((lx, i) => <path key={i} d={`M${lx},18 l${-8 + i * 4},26 l${-10},6`} stroke="#2A160E" strokeWidth={6} fill="none" strokeLinecap="round" />)}
      <path d="M-70,0 C-70,-36 -30,-44 20,-42 C60,-40 76,-20 76,0 C76,22 60,36 20,38 C-30,40 -70,34 -70,0Z" fill={BROCA} />
      <path d="M-10,-42 C-10,-10 -10,20 -10,38" stroke="#1C0E08" strokeWidth={3} opacity={.6} />
      {[-24, -8, 8, 24].map((yy) => <path key={yy} d={`M-8,${yy} L70,${yy * .9}`} stroke="#5A3A28" strokeWidth={2} opacity={.6} />)}
      {Array.from({length: 14}, (_, k) => <circle key={k} cx={-58 + (k % 4) * 14} cy={-24 + Math.floor(k / 4) * 14} r={3} fill="#1C0E08" />)}
      {Array.from({length: 12}, (_, k) => {const a = -Math.PI + k / 11 * Math.PI; return <line key={k} x1={Math.cos(a) * 70} y1={Math.sin(a) * 40} x2={Math.cos(a) * 84} y2={Math.sin(a) * 50} stroke="#8A6A50" strokeWidth={2} />;})}
      <path d="M-66,16 q-20,6 -24,22" stroke="#2A160E" strokeWidth={4} fill="none" /><circle cx={-92} cy={40} r={7} fill="#2A160E" />
      <ellipse cx={20} cy={-26} rx={36} ry={8} fill="#fff" opacity={.22} />
    </g>
  );
};
/* cereza de café: esfera con brillo, pedúnculo arriba y ombligo (disco) abajo */
const Cereza: React.FC<{x: number; y: number; r?: number; c?: string; c2?: string; hueco?: number; id: string; seco?: boolean}> = ({x, y, r = 60, c = ROJO, c2 = ROJO2, hueco = 0, id, seco}) => (
  <g transform={`translate(${x},${y})`}>
    <defs><radialGradient id={`cz${id}`} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor={c} /><stop offset="1" stopColor={c2} /></radialGradient></defs>
    <path d={`M0,${-r} l0,${-r * .35}`} stroke="#4E6A2A" strokeWidth={r * .12} strokeLinecap="round" />
    <ellipse cx={0} cy={0} rx={r * .92} ry={r} fill={`url(#cz${id})`} />
    {seco && Array.from({length: 5}, (_, k) => <path key={k} d={`M${-r * .6 + k * r * .3},${-r * .7} q${r * .1},${r * .7} 0,${r * 1.4}`} stroke="#120A08" strokeWidth={r * .05} fill="none" opacity={.7} />)}
    <ellipse cx={-r * .3} cy={-r * .4} rx={r * .28} ry={r * .16} fill="#fff" opacity={seco ? .12 : .45} />
    <circle cx={0} cy={r * .82} r={r * .16} fill="none" stroke="#5A0A14" strokeWidth={r * .05} />
    {hueco > 0 && <circle cx={0} cy={r * .82} r={r * .1 * hueco} fill="#000" />}
  </g>
);
/* larva blanca en forma de C */
const Larva: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x},${y}) rotate(${Math.sin(t * 6 + x) * 18}) scale(${s})`}>
    <path d="M-20,-14 C-30,10 -6,30 18,22 C30,16 30,4 22,0" stroke="#FFF6E6" strokeWidth={20} fill="none" strokeLinecap="round" />
    {[0, 1, 2].map((k) => <path key={k} d={`M${-18 + k * 12},${-4 + k * 10} l6,-6`} stroke="#E0D2BA" strokeWidth={2} />)}
    <circle cx={22} cy={0} r={7} fill="#C9843A" />
  </g>
);

/* S0 · gancho: alfiler + broca del mismo tamaño, lupa; luego el mundo cafetero */
const S0: React.FC<{b: number}> = ({b}) => {
  const t = useT();
  const lupa = sp(t, 1.2, 12, 90), mundo = ease(P(t, 3.4, 4.2));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.rojo} seed={51} />
      <AbsoluteFill style={{opacity: 1 - mundo, scale: String(1 + mundo * .6)}}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          {/* alfiler pequeño (tamaño real relativo) */}
          <g transform={`translate(300,1250) rotate(-30) scale(${sp(t, .05, 12)})`}>
            <line x1={0} y1={0} x2={0} y2={520} stroke="#C9CED6" strokeWidth={10} strokeLinecap="round" />
            <circle r={34} fill="#D8DDE4" /><circle cx={-10} cy={-10} r={10} fill="#fff" opacity={.8} />
          </g>
          <Broca x={420} y={1215} s={.42} />
          {/* lupa que agranda la broca */}
          <g opacity={lupa}>
            <line x1={420} y1={1215} x2={640} y2={1000} stroke="#fff" strokeWidth={3} strokeDasharray="10 10" />
            <circle cx={700} cy={930} r={250 * lupa} fill="#0B1430" stroke="#fff" strokeWidth={14} />
            <clipPath id="lb0"><circle cx={700} cy={930} r={240 * lupa} /></clipPath>
            <g clipPath="url(#lb0)"><Broca x={700} y={930} s={2.4} rot={Math.sin(t * 2) * 3} /></g>
          </g>
        </svg>
        <Chip x={330} y={1680} t0={.8} txt="cabeza de alfiler" col="#D8DDE4" size={42} />
      </AbsoluteFill>
      {mundo > 0 && <AbsoluteFill style={{opacity: mundo, scale: String(.6 + mundo * .4)}}>
        <svg width={1080} height={1920}>
          <defs><radialGradient id="gl" cx=".38" cy=".35" r=".75"><stop offset="0" stopColor="#2B6CFF" /><stop offset="1" stopColor="#081A55" /></radialGradient></defs>
          <circle cx={540} cy={1150} r={400} fill="url(#gl)" style={{filter: glow("#2B6CFF", 40)}} />
          {[-.8, -.4, 0, .4, .8].map((k, i) => {const ph = ((t * .25 + i / 5) % 1) * 2 - 1; return <ellipse key={i} cx={540} cy={1150} rx={Math.abs(Math.sin(ph * Math.PI / 2 + k)) * 400} ry={400} fill="none" stroke="#7FB0FF" strokeWidth={2} opacity={.35} />;})}
          <rect x={140} y={1080} width={800} height={140} fill={COL.ambar} opacity={.22} />
          {Array.from({length: 12}, (_, k) => {const u = ((t * .12 + k / 12) % 1), x = 540 + Math.sin(u * Math.PI * 2) * 380 * Math.cos(.2), vis = Math.cos(u * Math.PI * 2) > 0;
            const y = 1100 + (random(`gy${k}`) * 100), pop = sp(t, 3.8 + k * .12, 9);
            return vis ? <g key={k}><circle cx={x} cy={y} r={36 * pop} fill="none" stroke={ROJO} strokeWidth={6} opacity={.7} /><circle cx={x} cy={y} r={14 * pop} fill={ROJO} style={{filter: glow(ROJO, 10)}} /></g> : null;})}
        </svg>
        <Chip x={540} y={1650} t0={4.2} txt="la plaga más dañina del café" col={ROJO} size={46} />
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};
/* S1 · la hembra vuela y perfora por el ombligo (aserrín que cae con gravedad) */
const S1: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const v = ease(P(lt, .2, L * .55));
  const bx = lerp(-80, 560, v) + Math.sin(lt * 7) * 30 * (1 - v), by = lerp(820, 1395, v) + Math.cos(lt * 5) * 50 * (1 - v);
  const taladra = lt > L * .55;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={52} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <path d="M-40,760 C300,800 600,820 1120,700" stroke="#5E4028" strokeWidth={26} fill="none" />
        {[[200, 900, 70], [380, 930, 64], [760, 880, 66], [900, 850, 58]].map(([x, y, r], i) => <Cereza key={i} x={x} y={y} r={r} id={`b1${i}`} />)}
        {[-1, 1].map((d) => <path key={d} d={`M560,1020 c${d * 140},-60 ${d * 260},-30 ${d * 330},40 c${-d * 140},40 ${-d * 250},20 ${-d * 330},-40Z`} fill="#2F8A3E" />)}
        <Cereza x={560} y={1200} r={180} id="b1big" hueco={P(lt, L * .6, L)} />
        {taladra && Array.from({length: 14}, (_, k) => {const t0 = L * .58 + k * .12, d = lt - t0; if (d < 0) return null;
          return <circle key={k} cx={560 + (random(`as${k}`) - .5) * 60 + (random(`av${k}`) - .5) * 160 * d} cy={1360 + 1600 * d * d} r={5} fill="#D9B48A" opacity={1 - P(d, .6, .9)} />;})}
        <Broca x={bx} y={by} s={.8} rot={taladra ? -80 + Math.sin(lt * 40) * 4 : 10} vuela={!taladra} t={t} />
      </svg>
      <Chip x={300} y={680} t0={a + .2} txt="la hembra vuela" col={COL.magenta} size={44} />
      <Chip x={790} y={1560} t0={a + L * .6} txt="entra por el ombligo" col={COL.ambar} size={42} />
    </AbsoluteFill>
  );
};
/* S2 · corte del grano: túnel que avanza en la semilla y huevos */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const corte = sp(t, a, 12, 90), tun = ease(P(lt, .5, L * .7));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={53} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1150) scale(${corte})`}>
          <ellipse rx={400} ry={440} fill={ROJO} /><ellipse rx={370} ry={410} fill={PULPA} />
          {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 150},0)`}>
            <ellipse rx={140} ry={300} fill={GRANO} stroke="#C9AE76" strokeWidth={6} />
            <path d={`M${-d * 120},-220 C${-d * 60},-60 ${-d * 60},60 ${-d * 120},220`} stroke="#B89A5E" strokeWidth={6} fill="none" />
          </g>)}
          <path d="M150,420 C150,300 120,200 170,90 C210,0 140,-90 160,-200" stroke="#3A1E10" strokeWidth={34} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tun} />
          {[[150, 300], [130, 170], [190, 60], [150, -80], [165, -170]].map(([x, y], k) => <ellipse key={k} cx={x + 34} cy={y} rx={14 * sp(t, a + .9 + k * .35, 9)} ry={9 * sp(t, a + .9 + k * .35, 9)} fill="#FFFBF0" stroke="#D8C8A8" strokeWidth={2} />)}
          <Broca x={lerp(150, 160, tun)} y={lerp(430, -200, tun)} s={.45} rot={-90} />
        </g>
      </svg>
      <Chip x={540} y={660} t0={a + .2} txt="por dentro (dibujo)" col="#FFFFFF" size={40} />
      <Chip x={540} y={1700} t0={a + 1.2} txt="túneles + huevos" col={COL.ambar} size={46} />
    </AbsoluteFill>
  );
};
/* S3 · las crías se comen el grano; balanza: el brocado pesa menos */
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const come = P(lt, .2, L * .5), bal = sp(t, a + L * .55, 7, 60);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.magenta} seed={54} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g opacity={1 - P(lt, L * .45, L * .55)}>
          <ellipse cx={540} cy={1150} rx={260} ry={420} fill={GRANO} stroke="#C9AE76" strokeWidth={8} />
          {Array.from({length: 9}, (_, k) => <circle key={k} cx={460 + (k % 3) * 80} cy={900 + Math.floor(k / 3) * 230} r={70 * clamp01(come * 1.5 - k * .06)} fill="#2A140A" />)}
          {[0, 1, 2, 3].map((k) => <Larva key={k} x={470 + (k % 2) * 150} y={980 + Math.floor(k / 2) * 300} s={1.6} t={t + k} />)}
        </g>
        {lt > L * .45 && <g opacity={P(lt, L * .45, L * .55)} transform={`rotate(${-bal * 12},540,1150)`}>
          <path d="M540,1150 L540,1500" stroke="#fff" strokeWidth={16} transform={`rotate(${bal * 12},540,1150)`} />
          <rect x={200} y={1138} width={680} height={24} rx={12} fill="#fff" />
          <g transform={`translate(260,1150) rotate(${bal * 12})`}><path d="M-110,140 L110,140 L70,200 L-70,200Z" fill="#CFD6E0" /><line x1={-100} y1={140} x2={0} y2={0} stroke="#fff" strokeWidth={4} /><line x1={100} y1={140} x2={0} y2={0} stroke="#fff" strokeWidth={4} />
            <ellipse cx={0} cy={110} rx={70} ry={40} fill={GRANO} /></g>
          <g transform={`translate(820,1150) rotate(${bal * 12})`}><path d="M-110,140 L110,140 L70,200 L-70,200Z" fill="#CFD6E0" /><line x1={-100} y1={140} x2={0} y2={0} stroke="#fff" strokeWidth={4} /><line x1={100} y1={140} x2={0} y2={0} stroke="#fff" strokeWidth={4} />
            <ellipse cx={0} cy={110} rx={70} ry={40} fill={GRANO} /><circle cx={-20} cy={104} r={16} fill="#2A140A" /><circle cx={24} cy={116} r={12} fill="#2A140A" /></g>
        </g>}
      </svg>
      <Chip x={540} y={680} t0={a + .3} txt="las crías comen por dentro" col={COL.magenta} size={42} />
      {lt > L * .5 && <><Chip x={260} y={1560} t0={a + L * .6} txt="sano" col={COL.verde} size={42} /><Chip x={820} y={1560} t0={a + L * .65} txt="pasilla" col={COL.rojo} size={42} /></>}
    </AbsoluteFill>
  );
};
/* S4 · el macho no vuela: rebota encerrado dentro del grano (física de rebote) */
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  // rebote dentro de una elipse: posición por "billar" simple con paredes
  const W = 300, H = 480, bx = Math.abs(((lt * 260) % (2 * W)) - W) - W / 2, by = Math.abs(((lt * 330 + 120) % (2 * H)) - H) - H / 2;
  const nace = P(lt, L * .45, L * .6), vive = P(lt, L * .6, L * .75), muere = P(lt, L * .75, L * .9);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={55} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <ellipse cx={540} cy={1080} rx={300} ry={440} fill="rgba(233,214,168,.18)" stroke={GRANO} strokeWidth={10} style={{filter: glow(GRANO, 16)}} />
        <g transform={`translate(540,1080)`}>
          <Broca x={bx * .8} y={by * .8} s={.9} macho rot={Math.sin(lt * 3) * 20} />
          <g transform={`translate(${bx * .8 + 30},${by * .8 - 70}) scale(${sp(t, a + .5, 10)})`}>
            <circle r={34} fill={COL.rojo} /><path d="M-16,-16 L16,16 M16,-16 L-16,16" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          </g>
        </g>
        {["nace", "vive", "muere"].map((w, k) => {const v = [nace, vive, muere][k]; return <g key={w} transform={`translate(${220 + k * 320},1650) scale(${v ? .6 + ease(v) * .4 : 0})`}>
          <rect x={-130} y={-50} width={260} height={100} rx={50} fill={["#2FD48A", COL.cyan, "#9AA3B5"][k]} />
          <text y={16} fontFamily={FONT} fontWeight={900} fontSize={46} fill="#071022" textAnchor="middle">{w}</text></g>;})}
      </svg>
      <Chip x={540} y={660} t0={a + .4} txt="el macho NO vuela" col={COL.cyan} size={46} />
    </AbsoluteFill>
  );
};
/* S5 · 1 macho : 10 hembras, y las hembras salen volando a granos nuevos */
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const vuelo = P(lt, L * .6, L);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={56} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(190,1150) scale(${sp(t, a + .1, 10)})`}>
          <circle r={110} fill="rgba(79,227,255,.12)" stroke={COL.cyan} strokeWidth={6} />
          <Broca x={0} y={0} s={1} macho />
          <text y={190} fontFamily={FONT} fontWeight={900} fontSize={54} fill={COL.cyan} textAnchor="middle">1</text>
        </g>
        <text x={355} y={1175} fontFamily={FONT} fontWeight={900} fontSize={70} fill="#fff" textAnchor="middle" opacity={P(lt, .5, .8)}>:</text>
        {Array.from({length: 10}, (_, k) => {
          const hx0 = 520 + (k % 3) * 170 + (Math.floor(k / 3) === 3 ? 170 : 0), hy0 = 860 + Math.floor(k / 3) * 190;
          const s = sp(t, a + .6 + k * .14, 9);
          const u = clamp01(vuelo * 1.6 - k * .06), x = hx0 + u * (k % 2 ? 500 : -900) * u, y = hy0 - u * 900 + Math.sin(u * 9) * 40;
          return <Broca key={k} x={x} y={y} s={.8 * s} vuela={u > 0} t={t + k} rot={u > 0 ? -20 : 0} />;
        })}
        <text x={800} y={1720} fontFamily={FONT} fontWeight={900} fontSize={70} fill={COL.magenta} textAnchor="middle" opacity={P(lt, 1.6, 2) * (1 - vuelo)} style={{filter: glow(COL.magenta, 16)}}>10 hembras</text>
      </svg>
      <Chip x={540} y={660} t0={a + L * .62} txt="salen a buscar granos nuevos" col={COL.magenta} size={40} />
    </AbsoluteFill>
  );
};
/* S6 · 1) cosechar todo: maduro, sobremaduro y seco caen a la canasta (gravedad) */
const S6: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const tipos = [{c: ROJO, c2: ROJO2, n: "maduro"}, {c: "#7A2040", c2: MORADO, n: "sobremaduro"}, {c: "#4A3328", c2: SECO, n: "seco"}];
  return (
    <AbsoluteFill>
      <Fondo tint={COL.rojo} seed={57} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <path d="M-40,820 C300,860 700,860 1120,780" stroke="#5E4028" strokeWidth={26} fill="none" />
        {Array.from({length: 9}, (_, k) => {
          const tp = tipos[k % 3], x0 = 140 + k * 100, y0 = 900 + (k % 2) * 40, t0 = 1.2 + k * .32, d = Math.max(0, lt - t0);
          const y = Math.min(1560, y0 + .5 * 2600 * d * d), x = lerp(x0, 540 + (k - 4) * 22, clamp01(d * 2.2));
          return <Cereza key={k} x={x} y={y} r={44} c={tp.c} c2={tp.c2} seco={k % 3 === 2} id={`s6${k}`} />;
        })}
        <path d="M300,1520 L780,1520 L720,1760 L360,1760Z" fill="#B8864A" stroke="#7A5226" strokeWidth={8} />
        {Array.from({length: 6}, (_, k) => <line key={k} x1={330 + k * 80} y1={1525} x2={370 + k * 70} y2={1755} stroke="#7A5226" strokeWidth={4} />)}
      </svg>
      {tipos.map((tp, i) => <Chip key={i} x={200 + i * 340} y={1020 + (i === 1 ? 90 : 0)} t0={a + .4 + i * .3} txt={tp.n} col={i === 0 ? ROJO : i === 1 ? "#C2507A" : "#B79A86"} size={38} />)}
    </AbsoluteFill>
  );
};
/* S7 · 2) granos en el suelo = escondite; se recogen */
const S7: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const recoge = P(lt, L * .55, L * .95);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={58} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1250} width={1080} height={670} fill="#3B2616" />
        {Array.from({length: 26}, (_, k) => <ellipse key={k} cx={random(`hj${k}`) * 1080} cy={1280 + random(`hy${k}`) * 600} rx={40} ry={14} fill="#5A4A1E" opacity={.6} transform={`rotate(${random(`hr${k}`) * 180},${random(`hj${k}`) * 1080},${1280 + random(`hy${k}`) * 600})`} />)}
        {Array.from({length: 8}, (_, k) => {
          const x0 = 120 + k * 120, y0 = 1400 + (k % 3) * 120, u = clamp01(recoge * 1.4 - k * .05);
          const x = lerp(x0, 540, ease(u)), y = lerp(y0, 860, ease(u)) - Math.sin(u * Math.PI) * 200;
          const peek = Math.max(0, Math.sin(lt * 3 + k)) * (1 - u);
          return <g key={k}>
            <circle cx={x0} cy={y0} r={70 + Math.sin(lt * 6 + k) * 8} fill="none" stroke={COL.rojo} strokeWidth={5} opacity={P(lt, .6, 1) * (1 - u) * .8} />
            {peek > .2 && <Broca x={x0 + 20} y={y0 + 40 - peek * 30} s={.35} rot={-60} />}
            <Cereza x={x} y={y} r={44} c={k % 2 ? "#4A3328" : "#7A2040"} c2={k % 2 ? SECO : MORADO} seco={!!(k % 2)} id={`s7${k}`} />
          </g>;
        })}
        <g transform={`translate(540,860) scale(${sp(t, a + L * .5, 11)})`}>
          <path d="M-150,-40 L150,-40 L120,160 L-120,160Z" fill={COL.cyan} opacity={.9} /><rect x={-160} y={-60} width={320} height={30} rx={15} fill="#BFF4FF" />
        </g>
      </svg>
      <Chip x={540} y={1150} t0={a + .5} txt="escondite de la broca" col={COL.rojo} size={42} />
      <Chip x={540} y={1840} t0={a + L * .6} txt="recoja los del suelo" col={COL.cyan} size={42} />
    </AbsoluteFill>
  );
};
/* S8 · 3) revisar una muestra: granos con huequito + asesoría */
const S8: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const lx = lerp(160, 920, io(P(lt, .8, L * .7))), ly = 1000 + Math.sin(lt * 2.2) * 240;
  const malos = [3, 11, 17, 22, 26];
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={59} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 30}, (_, k) => {
          const x = 170 + (k % 6) * 148, y = 760 + Math.floor(k / 6) * 150, malo = malos.includes(k), visto = malo && Math.abs(lx - x) < 120 && lt > .8 || (malo && lt > L * .7);
          return <g key={k} transform={`translate(${x},${y}) scale(${sp(t, a + k * .03, 10)}) translate(${-x},${-y})`}>
            <Cereza x={x} y={y} r={50} id={`s8${k}`} hueco={malo ? 1.4 : 0} />
            {visto && <circle cx={x} cy={y} r={70} fill="none" stroke={MARCA.lima} strokeWidth={8} style={{filter: glow(MARCA.lima, 12)}} />}
          </g>;
        })}
        <g><circle cx={lx} cy={ly} r={120} fill="rgba(255,255,255,.1)" stroke="#fff" strokeWidth={12} />
          <line x1={lx + 86} y1={ly + 86} x2={lx + 180} y2={ly + 180} stroke="#fff" strokeWidth={24} strokeLinecap="round" /></g>
      </svg>
      <Chip x={540} y={660} t0={a + .4} txt="cuente los granos con huequito" col={MARCA.lima} size={40} />
      <Chip x={540} y={1600} t0={a + L * .62} txt="asesoría antes de aplicar" col={COL.ambar} size={42} />
    </AbsoluteFill>
  );
};
/* S9 · pregunta */
const S9: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fondo tint={COL.rojo} seed={60} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1060) scale(${sp(t, a, 11)})`}><Cereza x={0} y={0} r={190} id="s9" hueco={1} /><Broca x={40} y={190} s={.7} rot={-70 + Math.sin(t * 30) * 3} /></g>
      </svg>
      {["Sí, hay broca", "No he visto"].map((o, i) => (
        <div key={i} style={{position: "absolute", left: 540, top: 1440 + i * 150, translate: "-50% -50%", scale: String(sp(t, a + .3 + i * .15, 10)), fontFamily: FONT, fontWeight: 800, fontSize: 54,
          color: "#fff", background: "rgba(255,255,255,.08)", border: `4px solid ${i ? COL.cyan : ROJO}`, padding: "20px 56px", borderRadius: 26, whiteSpace: "nowrap"}}>{o}</div>
      ))}
    </AbsoluteFill>
  );
};

export const BrocaCafe: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const E = [S1, S2, S3, S4, S5, S6, S7, S8];
  const dirs = ["up", "zoom", "left", "up", "zoom", "left", "up", "zoom"] as const;
  const lista = [
    {from: 0, to: ST[1], el: <S0 b={ST[1]} />, dir: "zoom" as const},
    ...E.map((C, k) => ({from: ST[k + 1], to: ST[k + 2], el: <C a={ST[k + 1]} b={b(k + 1)} />, dir: dirs[k]})),
    {from: ST[9], to: end + 3, el: <S9 a={ST[9]} />, dir: "zoom" as const},
  ];
  const sol = [ST[6], ST[7], ST[8]];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[ST[1] + 2.6, ...sol]}>
        <Escenas lista={lista} />
      </Camara>
      {sol.map((d, i) => <Numero key={i} n={i + 1} total={3} t0={d} />)}
      <Vineta />
      <Grano />
      <Subtitulos tl={tl} />
      <Puntos inicios={sol} />
      <Progreso tl={tl} />
      <AvisoSeguir t0={ST[4] + 1.2} />
      <Seguir t0={ST[10]} t1={end + .2} />
      <Firma tl={tl} msg="Comparta este video con un caficultor." />
    </AbsoluteFill>
  );
};
