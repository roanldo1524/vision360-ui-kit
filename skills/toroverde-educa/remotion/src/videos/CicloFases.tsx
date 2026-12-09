/* miciclo-01 · «Tu ciclo no dura 28 días (casi nunca)» — educativo MI CICLO.
   Datos reales: Bull et al. (2019, npj Digital Medicine), ~600.000 ciclos de usuarias de una app: solo ~13 % duró 28 días.
   Rango que suele considerarse normal en adultas: 21–35 días (ACOG). Fases: menstrual (hormonas bajas), folicular (sube el estrógeno),
   ovulación (pico de LH, se libera un óvulo), lútea (sube la progesterona; puede haber hinchazón, más apetito, sensibilidad).
   Las curvas son un esquema de un ciclo típico, no una medición: se dice en pantalla. */
import React from "react";
import {AbsoluteFill} from "remotion";
import {Camara, Escenas, Grano, Numero, P, Timeline, Vineta, clamp01, ease, glow, io, lerp, sp, useT, FONT} from "../kit";
import {AvisoSeguirMC, ChipMC, FirmaMC, FondoMC, MC, ProgresoMC, PuntosMC, SeguirMC, SubtitulosMC} from "../miciclo";

const FASES = [{n: "Menstruación", c: MC.coral, d0: 1, d1: 5}, {n: "Folicular", c: "#FF8FC4", d0: 6, d1: 13}, {n: "Ovulación", c: MC.violeta, d0: 14, d1: 15}, {n: "Lútea", c: "#8E6BFF", d0: 16, d1: 28}];
const g = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / (2 * s * s));
const ESTRO = (d: number) => .15 + .75 * g(d, 13, 2.4) + .32 * g(d, 21, 3.4);
const PROG = (d: number) => .06 + .8 * g(d, 21, 3.2);

/* esquema de hormonas: curvas que se dibujan hasta el día `hasta`, banda de la fase activa y cursor */
const Hormonas: React.FC<{hasta: number; fase: number; y?: number; ver?: ("e" | "p")[]}> = ({hasta, fase, y = 1180, ver = ["e", "p"]}) => {
  const X = (d: number) => 120 + (d - 1) / 27 * 840, H = 420;
  const path = (f: (d: number) => number) => {let s = ""; for (let d = 1; d <= hasta; d += .25) s += `${s ? "L" : "M"}${X(d)},${y - f(d) * H}`; return s;};
  const F = FASES[fase];
  return (
    <g>
      <rect x={X(F.d0) - 14} y={y - H - 40} width={X(F.d1) - X(F.d0) + 28} height={H + 60} rx={24} fill={F.c} opacity={.16} />
      <line x1={110} y1={y} x2={970} y2={y} stroke="rgba(255,219,238,.4)" strokeWidth={4} />
      {[1, 7, 14, 21, 28].map((d) => <text key={d} x={X(d)} y={y + 50} fontFamily={FONT} fontWeight={700} fontSize={30} fill="rgba(255,219,238,.7)" textAnchor="middle">{d}</text>)}
      {ver.includes("e") && <path d={path(ESTRO)} stroke="#FF8FC4" strokeWidth={10} fill="none" strokeLinecap="round" style={{filter: glow("#FF8FC4", 12)}} />}
      {ver.includes("p") && <path d={path(PROG)} stroke="#8E6BFF" strokeWidth={10} fill="none" strokeLinecap="round" style={{filter: glow("#8E6BFF", 12)}} />}
      <line x1={X(hasta)} y1={y - H - 30} x2={X(hasta)} y2={y} stroke="#fff" strokeWidth={4} strokeDasharray="10 10" />
      <circle cx={X(hasta)} cy={y - ESTRO(hasta) * H} r={14} fill="#FF8FC4" /><circle cx={X(hasta)} cy={y - PROG(hasta) * H} r={14} fill="#8E6BFF" />
      <g fontFamily={FONT} fontWeight={800} fontSize={32}>
        <circle cx={150} cy={y + 110} r={12} fill="#FF8FC4" /><text x={175} y={y + 121} fill="#fff">estrógeno</text>
        <circle cx={500} cy={y + 110} r={12} fill="#8E6BFF" /><text x={525} y={y + 121} fill="#fff">progesterona</text>
      </g>
      <text x={540} y={y + 175} fontFamily={FONT} fontWeight={600} fontSize={26} fill="rgba(255,219,238,.6)" textAnchor="middle">(esquema de un ciclo de ejemplo)</text>
    </g>
  );
};
/* rueda del ciclo con 4 arcos */
const Rueda: React.FC<{x: number; y: number; r: number; prog: number; activa?: number; rot?: number}> = ({x, y, r, prog, activa = -1, rot = 0}) => {
  const arc = (a0: number, a1: number) => {const p = (a: number) => [x + Math.cos(a) * r, y + Math.sin(a) * r]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0},${y0} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1}`;};
  return (
    <g transform={`rotate(${rot},${x},${y})`}>
      <circle cx={x} cy={y} r={r} fill="none" stroke="rgba(255,219,238,.12)" strokeWidth={70} />
      {FASES.map((f, i) => {
        const a0 = -Math.PI / 2 + (f.d0 - 1) / 28 * Math.PI * 2, a1 = -Math.PI / 2 + f.d1 / 28 * Math.PI * 2 - .04;
        const v = clamp01(prog * 4 - i);
        return v > 0 ? <path key={i} d={arc(a0, lerp(a0 + .01, a1, v))} stroke={f.c} strokeWidth={activa === i ? 96 : 70} fill="none" opacity={activa < 0 || activa === i ? 1 : .35}
          style={{filter: activa === i ? glow(f.c, 24) : undefined}} /> : null;
      })}
    </g>
  );
};

/* S0 · gancho: el calendario de 28 días se rompe */
const S0: React.FC<{b: number}> = ({b}) => {
  const t = useT();
  const romper = ease(P(t, 2.6, 3.6));
  return (
    <AbsoluteFill>
      <FondoMC tint={MC.coral} seed={1} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 28}, (_, k) => {
          const a = -Math.PI / 2 + k / 28 * Math.PI * 2, s = sp(t, .1 + k * .035, 10);
          const dx = Math.cos(a) * romper * (200 + (k % 5) * 60), dy = Math.sin(a) * romper * (200 + (k % 3) * 80) + romper * romper * 300;
          return <g key={k} transform={`translate(${540 + Math.cos(a) * 340 + dx},${1150 + Math.sin(a) * 340 + dy}) rotate(${romper * (k % 2 ? 90 : -90)}) scale(${s})`} opacity={1 - romper * .7}>
            <circle r={34} fill={k < 5 ? MC.coral : "rgba(255,219,238,.18)"} stroke={MC.rosa} strokeWidth={3} />
            <text y={12} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#fff" textAnchor="middle">{k + 1}</text>
          </g>;
        })}
        <text x={540} y={1210} fontFamily={FONT} fontWeight={900} fontSize={230} fill="#fff" textAnchor="middle" style={{filter: glow(MC.coral, 30)}}
          transform={`translate(540,1150) scale(${sp(t, .6, 9) * (1 - romper * .3)}) rotate(${romper * -8}) translate(-540,-1150)`}>28</text>
        {romper > 0 && <g transform={`translate(540,1150) scale(${sp(t, 3, 8)})`}><path d="M-260,-260 L260,260 M260,-260 L-260,260" stroke={MC.coral} strokeWidth={40} strokeLinecap="round" /></g>}
      </svg>
      <ChipMC x={540} y={1700} t0={3.2} txt="casi nunca pasa" col={MC.coral} size={48} />
    </AbsoluteFill>
  );
};
/* S1 · el estudio: 100 puntos (= ciclos); solo 13 duran 28 días */
const S1: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const cuenta = ease(P(lt, .2, 2.2)), luz = P(lt, L * .45, L * .8);
  const trece = [3, 11, 18, 24, 30, 37, 45, 52, 58, 66, 73, 81, 94];
  return (
    <AbsoluteFill>
      <FondoMC tint={MC.vosc} seed={2} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <text x={540} y={760} fontFamily={FONT} fontWeight={900} fontSize={120} fill="#fff" textAnchor="middle">{Math.round(cuenta * 600).toLocaleString("es-CO")}.000</text>
        <text x={540} y={820} fontFamily={FONT} fontWeight={700} fontSize={38} fill={MC.rosa} textAnchor="middle">ciclos analizados</text>
        {Array.from({length: 100}, (_, k) => {
          const x = 180 + (k % 10) * 80, y = 940 + Math.floor(k / 10) * 80, es = trece.includes(k), s = sp(t, a + .3 + k * .012, 11);
          const on = es && luz > trece.indexOf(k) / 13;
          return <circle key={k} cx={x} cy={y} r={26 * s * (on ? 1.15 : 1)} fill={on ? MC.coral : "rgba(231,190,248,.25)"} style={{filter: on ? glow(MC.coral, 14) : undefined}} />;
        })}
        <text x={540} y={1820} fontFamily={FONT} fontWeight={900} fontSize={120} fill={MC.coral} textAnchor="middle" opacity={P(lt, L * .7, L * .8)} style={{filter: glow(MC.coral, 20)}}>13 %</text>
      </svg>
      <ChipMC x={540} y={1890} t0={a + .4} txt="Bull y otros, 2019" col="rgba(255,219,238,.25)" size={26} />
    </AbsoluteFill>
  );
};
/* S2 · rango normal 21–35: barras de ciclos de distinto largo, todas dentro de la franja */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a;
  const X = (d: number) => 100 + (d - 18) / 20 * 880;
  const largos = [24, 31, 27, 33, 22, 29, 35, 26];
  return (
    <AbsoluteFill>
      <FondoMC tint={MC.violeta} seed={3} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect x={X(21)} y={760} width={(X(35) - X(21)) * ease(P(lt, .2, 1))} height={900} rx={30} fill="rgba(231,190,248,.14)" stroke={MC.violeta} strokeWidth={4} />
        {[21, 28, 35].map((d) => <text key={d} x={X(d)} y={730} fontFamily={FONT} fontWeight={900} fontSize={54} fill={d === 28 ? "rgba(255,255,255,.5)" : "#fff"} textAnchor="middle">{d}</text>)}
        {largos.map((L, k) => {
          const w = (X(L) - X(18)) * ease(P(lt, .6 + k * .2, 1.4 + k * .2));
          return <g key={k}><rect x={X(18)} y={810 + k * 102} width={w} height={60} rx={30} fill={k % 2 ? "#FF8FC4" : MC.coral} />
            {w > 40 && <text x={X(18) + w - 20} y={852 + k * 102} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#fff" textAnchor="end">{L} días</text>}</g>;
        })}
      </svg>
      <ChipMC x={540} y={1760} t0={a + 1.6} txt="21 a 35 días: normal en adultas" col={MC.vosc} size={40} />
    </AbsoluteFill>
  );
};
/* S3 · las 4 fases: la rueda se dibuja y gira */
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const pr = ease(P(lt, .6, L * .75));
  return (
    <AbsoluteFill>
      <FondoMC tint={MC.coral} seed={4} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Rueda x={540} y={1150} r={330} prog={pr} rot={lt * 6} />
        <text x={540} y={1190} fontFamily={FONT} fontWeight={900} fontSize={130} fill="#fff" textAnchor="middle" opacity={P(lt, .4, .8)}>4</text>
        <text x={540} y={1250} fontFamily={FONT} fontWeight={700} fontSize={40} fill={MC.rosa} textAnchor="middle" opacity={P(lt, .4, .8)}>fases</text>
      </svg>
      {FASES.map((f, i) => <ChipMC key={i} x={[790, 820, 290, 270][i]} y={[700, 1560, 1600, 720][i]} t0={a + .9 + i * L * .17} txt={f.n} col={f.c} size={38} dark={i === 2 || i === 1} />)}
    </AbsoluteFill>
  );
};
/* S4–S7 · una fase cada una: esquema de hormonas + animación propia */
const Fase: React.FC<{a: number; b: number; i: number}> = ({a, b, i}) => {
  const t = useT(), lt = t - a, L = b - a;
  const F = FASES[i];
  const hasta = lerp(F.d0, F.d1, ease(P(lt, .3, L * .85)));
  return (
    <AbsoluteFill>
      <FondoMC tint={F.c} seed={5 + i} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(0,${(1 - sp(t, a, 12, 90)) * 300})`}><Hormonas hasta={Math.max(F.d0, hasta)} fase={i} y={1380} /></g>
        <g transform="translate(540,760)">{i === 0 ? <Bateria t={t} lt={lt} /> : i === 1 ? <Flor lt={lt} /> : i === 2 ? <Ovulo t={t} lt={lt} /> : <Lutea t={t} lt={lt} />}</g>
      </svg>
    </AbsoluteFill>
  );
};
const Bateria: React.FC<{t: number; lt: number}> = ({t, lt}) => {
  const n = 1 - ease(P(lt, .3, 2)) * .65;
  return <g transform="scale(.9)">
    <rect x={-170} y={-80} width={320} height={160} rx={30} fill="none" stroke="#fff" strokeWidth={12} /><rect x={150} y={-34} width={30} height={68} rx={8} fill="#fff" />
    <rect x={-150} y={-60} width={280 * n} height={120} rx={18} fill={n < .5 ? MC.coral : "#FF8FC4"} opacity={.7 + .3 * Math.sin(t * 4)} />
    <text x={-290} y={20} fontFamily={FONT} fontWeight={800} fontSize={40} fill={MC.rosa} textAnchor="middle" opacity={P(lt, 1.6, 2)}>pausa</text>
  </g>;
};
const Flor: React.FC<{lt: number}> = ({lt}) => {
  const ab = ease(P(lt, .4, 2.6));
  return <g>
    <path d={`M0,160 C-10,100 10,40 0,${lerp(160, -10, ab)}`} stroke="#7ED6A0" strokeWidth={10} fill="none" />
    {Array.from({length: 8}, (_, k) => <ellipse key={k} cx={0} cy={-60 * ab} rx={30 * ab} ry={80 * ab} fill="#FF8FC4" opacity={.85} transform={`rotate(${k * 45 + ab * 20},0,0) translate(0,${-40 * ab})`} />)}
    <circle r={34 * ab} fill={MC.rosa} />
  </g>;
};
const Ovulo: React.FC<{t: number; lt: number}> = ({t, lt}) => {
  const sale = sp(t, t - lt + 1.2, 8, 90), dx = sale * 260;
  return <g>
    <circle cx={-120} cy={0} r={130} fill="rgba(231,190,248,.18)" stroke={MC.violeta} strokeWidth={6} />
    <g transform={`translate(${-120 + dx},${-Math.sin(clamp01(sale) * Math.PI) * 60})`}>
      <circle r={70} fill={MC.rosa} style={{filter: glow(MC.violeta, 30)}} /><circle r={30} fill={MC.violeta} />
    </g>
    {sale > .5 && Array.from({length: 12}, (_, k) => {const u = clamp01((lt - 1.4) / 1), an = k / 12 * Math.PI * 2;
      return <circle key={k} cx={140 + Math.cos(an) * 200 * u} cy={Math.sin(an) * 200 * u} r={10 * (1 - u)} fill={MC.violeta} />;})}
  </g>;
};
const Lutea: React.FC<{t: number; lt: number}> = ({t, lt}) => {
  const items = ["hinchazón", "más hambre", "sensibilidad"];
  return <g>{items.map((s, k) => {const v = sp(t, t - lt + .8 + k * .6, 10);
    return <g key={k} transform={`translate(${(k - 1) * 310},${Math.sin(t * 2 + k) * 10}) scale(${v})`}>
      <circle r={110} fill="rgba(142,107,255,.22)" stroke="#8E6BFF" strokeWidth={6} />
      <text y={14} fontFamily={FONT} fontWeight={800} fontSize={k === 2 ? 30 : 34} fill="#fff" textAnchor="middle">{s}</text></g>;})}</g>;
};
/* S8 · no estás exagerando: la línea de ánimo sube y baja durante el mes, y está bien */
const S8: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const dib = ease(P(lt, .2, L * .7));
  let d = ""; for (let x = 0; x <= 860 * dib; x += 8) d += `${d ? "L" : "M"}${110 + x},${1150 - Math.sin(x / 860 * Math.PI * 2 - .6) * 220 - Math.sin(x / 50) * 18}`;
  return (
    <AbsoluteFill>
      <FondoMC tint="#FF8FC4" seed={9} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <defs><linearGradient id="ola" x1="0" x2="1"><stop offset="0" stopColor={MC.coral} /><stop offset=".45" stopColor="#FF8FC4" /><stop offset=".55" stopColor={MC.violeta} /><stop offset="1" stopColor="#8E6BFF" /></linearGradient></defs>
        <path d={d} stroke="url(#ola)" strokeWidth={16} fill="none" strokeLinecap="round" style={{filter: glow("#FF8FC4", 14)}} />
        <g transform={`translate(540,1560) scale(${sp(t, a + L * .5, 9)})`}>
          <path d="M0,60 C-120,-20 -90,-120 0,-60 C90,-120 120,-20 0,60Z" fill={MC.coral} style={{filter: glow(MC.coral, 20)}} transform={`scale(${1 + Math.sin(t * 5) * .04})`} />
        </g>
      </svg>
      <ChipMC x={540} y={760} t0={a + L * .55} txt="y está bien" col={MC.rosa} size={46} dark />
    </AbsoluteFill>
  );
};
/* S9 · anota cada día: cuaderno con puntos de colores; aparece un patrón */
const S9: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const llen = P(lt, .4, L * .55);
  const col = (k: number) => {const d = k % 28 + 1; return FASES.find((f) => d >= f.d0 && d <= f.d1)!.c;};
  return (
    <AbsoluteFill>
      <FondoMC tint={MC.violeta} seed={10} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1100) rotate(-3) scale(${sp(t, a, 11)})`}>
          <rect x={-400} y={-420} width={800} height={840} rx={30} fill={MC.rosa} />
          {Array.from({length: 9}, (_, k) => <circle key={k} cx={-400} cy={-360 + k * 90} r={14} fill={MC.bg2} />)}
          {Array.from({length: 56}, (_, k) => {const v = clamp01(llen * 56 - k); return <circle key={k} cx={-310 + (k % 7) * 100} cy={-330 + Math.floor(k / 7) * 92} r={30 * v} fill={col(k)} />;})}
          {[0, 1].map((m) => <rect key={m} x={-350} y={-370 + m * 368} width={700} height={(4 / 7) * 0 + 92 * 0.9} rx={46} fill="none" stroke={MC.vosc} strokeWidth={6}
            opacity={P(lt, L * .5, L * .6)} strokeDasharray="14 10" />)}
        </g>
      </svg>
      <ChipMC x={540} y={1610} t0={a + L * .5} txt="tu propio ritmo" col={MC.coral} size={46} />
      <ChipMC x={540} y={1740} t0={a + L * .72} txt="dolor muy fuerte: profesional de salud" col={MC.vosc} size={34} />
    </AbsoluteFill>
  );
};
/* S10 · pregunta: 4 botones con las fases */
const S10: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <FondoMC tint={MC.coral} seed={11} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><Rueda x={540} y={900} r={210} prog={1} rot={t * 12} /></svg>
      {FASES.map((f, i) => (
        <div key={i} style={{position: "absolute", left: 540, top: 1250 + i * 125, translate: "-50% -50%", scale: String(sp(t, a + .2 + i * .12, 10)), fontFamily: FONT, fontWeight: 800, fontSize: 48,
          color: "#fff", background: "rgba(20,8,34,.6)", border: `5px solid ${f.c}`, padding: "14px 60px", borderRadius: 999, whiteSpace: "nowrap"}}>{f.n}</div>
      ))}
    </AbsoluteFill>
  );
};

export const CicloFases: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const lista = [
    {from: 0, to: ST[1], el: <S0 b={ST[1]} />, dir: "zoom" as const},
    {from: ST[1], to: ST[2], el: <S1 a={ST[1]} b={b(1)} />, dir: "up" as const},
    {from: ST[2], to: ST[3], el: <S2 a={ST[2]} b={b(2)} />, dir: "left" as const},
    {from: ST[3], to: ST[4], el: <S3 a={ST[3]} b={b(3)} />, dir: "zoom" as const},
    ...[0, 1, 2, 3].map((i) => ({from: ST[4 + i], to: ST[5 + i], el: <Fase a={ST[4 + i]} b={b(4 + i)} i={i} />, dir: (["up", "left", "zoom", "up"] as const)[i]})),
    {from: ST[8], to: ST[9], el: <S8 a={ST[8]} b={b(8)} />, dir: "left" as const},
    {from: ST[9], to: ST[10], el: <S9 a={ST[9]} b={b(9)} />, dir: "zoom" as const},
    {from: ST[10], to: end + 3, el: <S10 a={ST[10]} />, dir: "up" as const},
  ];
  const fases = [ST[4], ST[5], ST[6], ST[7]];
  return (
    <AbsoluteFill style={{background: MC.bg1}}>
      <Camara tl={tl} temblores={[3]}>
        <Escenas lista={lista} />
      </Camara>
      {fases.map((d, i) => <Numero key={i} n={i + 1} total={4} t0={d} col={FASES[i].c} />)}
      <Vineta />
      <Grano op={.05} />
      <SubtitulosMC tl={tl} />
      <PuntosMC inicios={fases} />
      <ProgresoMC tl={tl} />
      <AvisoSeguirMC t0={ST[8] + 1} />
      <SeguirMC t0={ST[11]} t1={end + .2} />
      <FirmaMC tl={tl} msg="Comparte este video con alguien que lo necesite." />
    </AbsoluteFill>
  );
};
