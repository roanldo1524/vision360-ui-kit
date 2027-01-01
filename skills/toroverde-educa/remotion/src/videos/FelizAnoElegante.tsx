/* feliz-2027-emotivo · Comercializadora del Rey · versión ELEGANTE (dorado sobre negro, Playfair Display, líneas finas,
   fundidos lentos, sin sacudidas). Mismo guion de 22 líneas que la versión emotiva. */
import React from "react";
import {AbsoluteFill, Easing, random, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {Estela, P, Timeline, clamp01, lerp, useT, FONT} from "../kit";

const SERIF = "Playfair Display";
for (const [w, st] of [["400", "normal"], ["700", "normal"], ["400", "italic"], ["700", "italic"]] as const) {
  loadFont({family: SERIF, url: staticFile(`fonts/playfair-display-latin-${w}-${st}.woff2`), weight: w, style: st});
}
const ORO = "#D9B46A", ORO2 = "#F3DFA8", ORO3 = "#A8823C", NEGRO = "#07060D", CREMA = "#F6EFE2";
const NOMBRES = ["Sandra", "Juan", "Luisa", "Samanta", "Karen", "Juliet", "José", "Carolina", "Leidy"];
const suave = Easing.bezier(.33, 0, .2, 1);
const E = (t: number, a: number, b: number) => suave(P(t, a, b));

/* gradiente dorado reutilizable (cada svg lo define) */
const DefOro: React.FC<{id?: string}> = ({id = "oro"}) => (
  <defs>
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor={ORO3} /><stop offset="35%" stopColor={ORO2} /><stop offset="55%" stopColor={ORO} /><stop offset="100%" stopColor={ORO3} />
    </linearGradient>
  </defs>
);
/* fondo: negro profundo con viñeta cálida y polvo de oro que flota lento */
const Fondo: React.FC<{seed?: number; calor?: number}> = ({seed = 1, calor = .25}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: `radial-gradient(90% 60% at 50% 45%, rgba(120,90,40,${calor}) 0%, ${NEGRO} 75%)`}}>
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 46}, (_, k) => {const x = random(`px${seed}${k}`) * 1080 + Math.sin(t * .3 + k) * 20; let y = (random(`py${seed}${k}`) * 2000 - t * (8 + random(`pv${k}`) * 14)) % 2000; if (y < 0) y += 2000;
          const tw = .35 + .65 * Math.abs(Math.sin(t * (.6 + random(`pt${k}`)) + k));
          return <circle key={k} cx={x} cy={y} r={1.2 + random(`pr${k}`) * 2.6} fill={ORO2} opacity={tw * .55} />;})}
      </svg>
    </AbsoluteFill>
  );
};
/* escenas con fundido lento y un acercamiento muy leve */
type Esc = {from: number; to: number; el: React.ReactNode};
const Fundidos: React.FC<{lista: Esc[]}> = ({lista}) => {
  const t = useT(); const F = .55;
  return <>{lista.map((e, i) => {
    if (t < e.from - F || t > e.to + F) return null;
    const inn = i === 0 ? 1 : E(t, e.from - F, e.from + F * .4), out = i === lista.length - 1 ? 1 : 1 - E(t, e.to - F * .4, e.to + F);
    const op = Math.min(inn, out); if (op <= 0) return null;
    const z = 1 + .035 * P(t, e.from, e.to + F);
    return <AbsoluteFill key={i} style={{opacity: op, scale: String(z)}}>{e.el}</AbsoluteFill>;
  })}</>;
};
/* subtítulos elegantes: frase en blanco, palabras clave en dorado cursiva, aparecen con fundido */
const Sub: React.FC<{tl: Timeline}> = ({tl}) => {
  const t = useT();
  const frases: {w: typeof tl.words; t0: number; t1: number}[] = [];
  let cur: typeof tl.words = [];
  tl.words.forEach((w, i) => {cur.push(w); const nx = tl.words[i + 1];
    if (!nx || nx.line !== w.line || cur.length >= 7 || (/[.:?!,;]$/.test(w.w) && cur.length >= 3)) {
      frases.push({w: cur, t0: cur[0].t, t1: nx && nx.line === w.line ? nx.t : tl.ST[w.line] + tl.durs[w.line] + .3}); cur = [];}});
  const fr = frases.find((f) => t >= f.t0 - .1 && t < f.t1);
  if (!fr || t > tl.end) return null;
  return (
    <div style={{position: "absolute", top: 1660, left: 90, right: 90, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 16px", textAlign: "center"}}>
      {fr.w.map((w, i) => {const p = E(t, w.t - .08, w.t + .3);
        return <span key={i} style={{opacity: p, translate: `0 ${(1 - p) * 14}px`, fontFamily: w.k ? SERIF : FONT, fontStyle: w.k ? "italic" : "normal", fontWeight: w.k ? 700 : 600,
          fontSize: w.k ? 58 : 50, color: w.k ? ORO2 : CREMA, textShadow: "0 2px 14px rgba(0,0,0,.8)", letterSpacing: w.k ? 0 : .5}}>{w.w}</span>;})}
    </div>
  );
};
/* destellos finos que se abren (fuego artificial elegante, partículas doradas con estela) */
const Destello: React.FC<{x: number; y: number; t0: number; n?: number; r?: number}> = ({x, y, t0, n = 36, r = 300}) => {
  const t = useT(), d = t - t0;
  if (d < 0 || d > 2.6) return null;
  const f = 1 - P(d, 1.4, 2.6), u = 1 - Math.exp(-d * 2.6);
  return <g>{Array.from({length: n}, (_, k) => {const a = k / n * Math.PI * 2, rr = r * (.8 + random(`dr${t0}${k}`) * .3) * u;
    return <circle key={k} cx={x + Math.cos(a) * rr} cy={y + Math.sin(a) * rr + 80 * d * d} r={2.4 + 1.5 * f} fill={k % 3 ? ORO2 : "#fff"} opacity={f * .9} />;})}</g>;
};
const Titulo: React.FC<{txt: string; y: number; t0: number; size?: number; italic?: boolean; col?: string}> = ({txt, y, t0, size = 120, italic, col}) => {
  const t = useT(), p = E(t, t0, t0 + 1.1);
  return <div style={{position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: p, translate: `0 ${(1 - p) * 30}px`, letterSpacing: `${(1 - p) * 20}px`,
    fontFamily: SERIF, fontWeight: 700, fontStyle: italic ? "italic" : "normal", fontSize: size, lineHeight: 1.05,
    ...(col ? {color: col} : {backgroundImage: `linear-gradient(120deg, ${ORO3} 0%, ${ORO2} ${30 + 40 * Math.sin(t * .8) ** 2}%, ${ORO} 70%, ${ORO3} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent"}),
    filter: "drop-shadow(0 6px 18px rgba(0,0,0,.7))"}}>{txt}</div>;
};
const Linea: React.FC<{y: number; t0: number; w?: number}> = ({y, t0, w = 360}) => {
  const t = useT(), p = E(t, t0, t0 + 1);
  return <div style={{position: "absolute", left: 540 - w * p / 2, top: y, width: w * p, height: 2, background: `linear-gradient(90deg, transparent, ${ORO2}, transparent)`}} />;
};
const Versalitas: React.FC<{txt: string; y: number; t0: number; size?: number}> = ({txt, y, t0, size = 34}) => {
  const t = useT(), p = E(t, t0, t0 + .9);
  return <div style={{position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: p, fontFamily: FONT, fontWeight: 600, fontSize: size, letterSpacing: 10, color: ORO2, textTransform: "uppercase"}}>{txt}</div>;
};
/* trazo que se dibuja (para figuras de línea dorada) */
const Trazo: React.FC<{d: string; p: number; w?: number; fill?: string}> = ({d, p, w = 5, fill}) => (
  <path d={d} fill={fill ?? "none"} fillOpacity={fill ? clamp01(p * 2 - 1) : 0} stroke="url(#oro)" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
);
const Corona: React.FC<{p: number}> = ({p}) => (
  <g><Trazo d="M-150,70 L-175,-80 L-85,-10 L0,-120 L85,-10 L175,-80 L150,70 Z" p={p} w={6} />
    <Trazo d="M-150,95 L150,95" p={p} w={6} />
    {[-175, 0, 175].map((x, k) => <circle key={k} cx={x} cy={k === 1 ? -132 : -92} r={12 * clamp01(p * 2 - 1)} fill={ORO2} />)}</g>
);

/* 0 · reloj fino que llega a las 12 → destellos y 2027 */
const S0: React.FC = () => {
  const t = useT(), u = E(t, .2, 2.4), boom = 2.5, sale = E(t, boom, boom + .9);
  const ang = lerp(-40, 0, u) * Math.PI / 180;
  return (
    <AbsoluteFill><Fondo seed={1} calor={.2 + .25 * sale} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro />
        <g transform={`translate(540,900)`} opacity={1 - sale}>
          <circle r={300} fill="none" stroke="url(#oro)" strokeWidth={3} /><circle r={280} fill="none" stroke={ORO} strokeWidth={1} opacity={.5} />
          {Array.from({length: 60}, (_, k) => {const a = k / 60 * Math.PI * 2, L = k % 5 ? 10 : 26; return <line key={k} x1={Math.sin(a) * 262} y1={-Math.cos(a) * 262} x2={Math.sin(a) * (262 - L)} y2={-Math.cos(a) * (262 - L)} stroke={ORO2} strokeWidth={k % 5 ? 1.5 : 4} />;})}
          <line x1={0} y1={30} x2={0} y2={-170} stroke={CREMA} strokeWidth={6} strokeLinecap="round" />
          <line x1={-Math.sin(ang) * 40} y1={Math.cos(ang) * 40} x2={Math.sin(ang) * 240} y2={-Math.cos(ang) * 240} stroke={ORO2} strokeWidth={3} strokeLinecap="round" />
          <circle r={9} fill={ORO2} />
        </g>
        <Destello x={540} y={900} t0={boom} n={60} r={420} />
        <Destello x={300} y={650} t0={boom + .5} />
        <Destello x={800} y={700} t0={boom + .9} />
      </svg>
      <Titulo txt="2027" y={760} t0={boom + .3} size={260} />
      <Linea y={1060} t0={boom + 1} w={520} />
      <Versalitas txt="un año nuevo" y={1090} t0={boom + 1.3} />
    </AbsoluteFill>
  );
};
/* 1 · lluvia fina, y una vela que nunca se apaga */
const S1: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const luz = .6 + .5 * E(t, a + L * .5, b) + .04 * Math.sin(t * 9);
  return (
    <AbsoluteFill><AbsoluteFill style={{background: "linear-gradient(180deg, #05070F 0%, #0E1424 100%)"}} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro />
        {Array.from({length: 60}, (_, k) => {const y = (lt * 900 + random(`ll${k}`) * 1920) % 1920, x = random(`lx${k}`) * 1080; return <line key={k} x1={x} y1={y} x2={x - 3} y2={y + 44} stroke="#8FA3C8" strokeWidth={1.4} opacity={.35} />;})}
        <g transform="translate(540,1050)">
          <circle r={300 * luz} fill={ORO} opacity={.1} style={{filter: "blur(40px)"}} />
          <rect x={-34} y={0} width={68} height={200} rx={8} fill={CREMA} opacity={.92} />
          <path d="M0,-96 C30,-46 26,-14 0,0 C-26,-14 -30,-46 0,-96Z" fill={ORO2} transform={`scale(${1 + .06 * Math.sin(t * 11)},${1 + .08 * Math.sin(t * 7)})`} style={{filter: `drop-shadow(0 0 24px ${ORO})`}} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
/* 2 · pedidos que viajan por una línea dorada hasta las casas */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const casas = [[230, 1250], [540, 1180], [850, 1250]];
  return (
    <AbsoluteFill><Fondo seed={2} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro />
        {casas.map(([x, y], k) => {const p = E(t, a + .2 + k * .25, a + 1.4 + k * .25);
          return <g key={k} transform={`translate(${x},${y})`}><Trazo d="M-80,0 L0,-70 L80,0 L80,110 L-80,110 Z" p={p} w={4} /><Trazo d="M-20,110 L-20,50 L20,50 L20,110" p={p} w={3} />
            <path d="M0,-118 C-26,-136 -42,-106 0,-86 C42,-106 26,-136 0,-118Z" fill={ORO2} opacity={E(t, a + 1.6 + k * .7, a + 2 + k * .7)} /></g>;})}
        <path d="M540,760 C300,860 230,1000 230,1150 M540,760 C540,900 540,1000 540,1080 M540,760 C780,860 850,1000 850,1150" stroke={ORO} strokeWidth={2} strokeDasharray="6 14" fill="none" opacity={.6} />
      </svg>
      <Estela capas={6} lag={.5} op={.5}>
        <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro />
          {casas.map(([x, y], k) => {const d = (lt - .8 - k * .7) / 1.1; if (d < 0 || d > 1) return null; const u = suave(d);
            const px = k === 1 ? 540 : lerp(540, x, u), py = lerp(760, y - 110, u);
            return <g key={k} transform={`translate(${px},${py})`} opacity={1 - P(d, .85, 1)}><rect x={-34} y={-28} width={68} height={56} rx={6} fill="none" stroke="url(#oro)" strokeWidth={4} /><line x1={0} y1={-28} x2={0} y2={28} stroke={ORO2} strokeWidth={3} /></g>;})}
        </svg>
      </Estela>
      <Versalitas txt="gracias por cada pedido" y={1500} t0={a + L * .55} />
    </AbsoluteFill>
  );
};
/* 3 · compromiso · buena energía · ganas */
const S3: React.FC<{a: number; b: number; tl: Timeline}> = ({a, b, tl}) => {
  const w = (re: RegExp) => tl.words.find((x) => x.t >= a - .1 && x.t < b && re.test(x.w))?.t ?? a;
  const its = [["Compromiso", w(/compromiso/i)], ["Buena energía", w(/energía/i)], ["Ganas", w(/ganas/i)]] as const;
  return (
    <AbsoluteFill><Fondo seed={3} />
      {its.map(([txt, t0], k) => <React.Fragment key={k}><Titulo txt={txt} y={640 + k * 260} t0={t0 - .1} size={108} italic /><Linea y={790 + k * 260} t0={t0 + .3} w={300} /></React.Fragment>)}
    </AbsoluteFill>
  );
};
/* 4-12 · los nombres: cada uno aparece grande en el centro y se acomoda en la lista */
const SLOTS = [[270, 760], [810, 760], [270, 900], [810, 900], [270, 1040], [810, 1040], [270, 1180], [810, 1180], [540, 1360]];
const Nombres: React.FC<{tl: Timeline}> = ({tl}) => {
  const t = useT(); const ts = NOMBRES.map((_, i) => tl.ST[4 + i]);
  return (
    <AbsoluteFill><Fondo seed={4} calor={.3} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro />
        <g transform="translate(540,560) scale(.55)"><Corona p={E(t, ts[0] - .4, ts[0] + 1)} /></g>
        {ts.map((t0, i) => <Destello key={i} x={540} y={1000} t0={t0} n={28} r={220} />)}
      </svg>
      {ts.map((t0, i) => {const inn = E(t, t0 - .05, t0 + .35); if (inn <= 0) return null; const last = i === 8; const u = last ? 0 : E(t, t0 + .5, t0 + 1.05);
        const x = lerp(540, SLOTS[i][0], u), y = lerp(1000, SLOTS[i][1], u), s = lerp(last ? 1.5 : 1.35, last ? 1 : .62, u) * lerp(.9, 1, inn);
        const yy = last ? lerp(1000, SLOTS[i][1], E(t, t0 + 1.3, t0 + 2)) : y;
        return <div key={i} style={{position: "absolute", left: x, top: yy, translate: "-50% -50%", scale: String(s), opacity: inn, textAlign: "center", whiteSpace: "nowrap"}}>
          <div style={{fontFamily: SERIF, fontWeight: 700, fontStyle: "italic", fontSize: 120, backgroundImage: `linear-gradient(120deg, ${ORO3}, ${ORO2} 45%, ${ORO} 70%, ${ORO3})`,
            WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 0 ${last ? 30 : 16}px rgba(217,180,106,.45))`, padding: "0 20px"}}>{NOMBRES[i]}</div>
        </div>;})}
    </AbsoluteFill>
  );
};
/* 13 · la corona se dibuja sobre «Equipo» */
const S13: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill><Fondo seed={13} calor={.35} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro /><g transform="translate(540,700)"><Corona p={E(t, a + .1, a + 1.8)} /></g></svg>
      <Titulo txt="Equipo" y={860} t0={a + .9} size={190} />
      <Linea y={1100} t0={a + 1.6} w={560} />
      <Versalitas txt="lo mejor de esta empresa" y={1140} t0={a + 2} size={36} />
    </AbsoluteFill>
  );
};
/* 14 · corazón de línea dorada y los nombres alrededor: familia */
const S14: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const h = (u: number) => {const th = u * Math.PI * 2; return [16 * Math.sin(th) ** 3, -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th))];};
  const late = 1 + .025 * Math.max(0, Math.sin(lt * 5));
  return (
    <AbsoluteFill><Fondo seed={14} calor={.35} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro />
        <g transform={`translate(540,1000) scale(${late})`}><Trazo d={Array.from({length: 121}, (_, k) => {const [x, y] = h(k / 120); return `${k ? "L" : "M"}${x * 19},${y * 19 - 20}`;}).join(" ") + "Z"} p={E(t, a + .1, a + 2.2)} w={5} /></g>
      </svg>
      <Titulo txt="familia" y={930} t0={a + 1.8} size={96} italic />
      {NOMBRES.map((n, i) => {const an = -Math.PI / 2 + i / 9 * Math.PI * 2, p = E(t, a + .4 + i * .15, a + 1.1 + i * .15);
        return <div key={i} style={{position: "absolute", left: 540 + Math.cos(an) * 400, top: 1000 + Math.sin(an) * 500, translate: "-50% -50%", opacity: p, fontFamily: SERIF, fontStyle: "italic",
          fontWeight: 400, fontSize: 46, color: CREMA, whiteSpace: "nowrap"}}>{n}</div>;})}
    </AbsoluteFill>
  );
};
/* 15 · bombillo de línea que se enciende */
const S15: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), on = E(t, a + 1, a + 1.8);
  return (
    <AbsoluteFill><Fondo seed={15} calor={.1 + .4 * on} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro />
        <circle cx={540} cy={900} r={260} fill={ORO} opacity={.18 * on} style={{filter: "blur(50px)"}} />
        <g transform="translate(540,900)">
          <Trazo d="M-70,170 C-70,90 -160,40 -160,-40 C-160,-140 -90,-210 0,-210 C90,-210 160,-140 160,-40 C160,40 70,90 70,170 Z" p={E(t, a, a + 1.2)} w={5} fill={`rgba(243,223,168,${.25 * on})`} />
          <Trazo d="M-60,200 L60,200 M-50,230 L50,230 M-30,260 L30,260" p={E(t, a + .4, a + 1.4)} w={5} />
          <Trazo d="M-40,170 L-40,40 L-15,10 L15,40 L40,10 L40,170" p={on} w={3} />
          {Array.from({length: 12}, (_, k) => {const an = k / 12 * Math.PI * 2; return <line key={k} x1={Math.cos(an) * 250} y1={Math.sin(an) * 250 - 30} x2={Math.cos(an) * (250 + 70 * on)} y2={Math.sin(an) * (250 + 70 * on) - 30} stroke={ORO2} strokeWidth={3} strokeLinecap="round" opacity={on} />;})}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
/* 16 · de la semilla al árbol: todo empieza en la mente */
const S16: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), g = E(t, a + .3, b - .4);
  const ramas = ["M540,1400 L540,980", "M540,1180 C480,1120 420,1080 360,1000", "M540,1130 C600,1070 660,1030 740,960", "M540,1060 C500,1010 460,960 430,880", "M540,1030 C590,980 630,930 660,850", "M540,980 L540,820"];
  return (
    <AbsoluteFill><Fondo seed={16} calor={.25} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro />
        <line x1={240} y1={1400} x2={840} y2={1400} stroke={ORO} strokeWidth={2} opacity={.6} />
        {ramas.map((d, k) => <Trazo key={k} d={d} p={clamp01((g - k * .09) / .4)} w={k ? 4 : 7} />)}
        {Array.from({length: 24}, (_, k) => {const an = random(`ho${k}`) * Math.PI * 2, r = random(`hr${k}`) * 220, s = clamp01((g - .55 - k * .015) * 5);
          return <circle key={k} cx={540 + Math.cos(an) * r} cy={880 + Math.sin(an) * r * .7} r={9 * s} fill={ORO2} opacity={.85} style={{filter: `drop-shadow(0 0 8px ${ORO})`}} />;})}
      </svg>
      <Versalitas txt="creer · construir" y={1460} t0={a + 1} size={38} />
    </AbsoluteFill>
  );
};
/* 17 · escalones dorados hacia el amanecer: mejores que ayer */
const S17: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), L = b - a, sol = E(t, a, b + 1);
  const paso = Math.min(6, (t - a) / (L * .85) * 6), i = Math.floor(paso), f = suave(paso - i);
  const x0 = 180 + i * 120, y0 = 1380 - i * 90, px = lerp(x0, x0 + 120, f), py = lerp(y0, y0 - 90, f) - Math.sin(f * Math.PI) * 50;
  return (
    <AbsoluteFill><AbsoluteFill style={{background: `linear-gradient(180deg, ${NEGRO} 0%, #2A1A24 ${lerp(70, 40, sol)}%, #7A4A2A 100%)`}} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro />
        <circle cx={760} cy={lerp(1300, 820, sol)} r={150} fill="none" stroke="url(#oro)" strokeWidth={4} /><circle cx={760} cy={lerp(1300, 820, sol)} r={140} fill={ORO} opacity={.2} style={{filter: "blur(20px)"}} />
        <Trazo d={Array.from({length: 7}, (_, k) => `${k ? "L" : "M"}${120 + k * 120},${1440 - k * 90} L${240 + k * 120},${1440 - k * 90} L${240 + k * 120},${1350 - k * 90}`).join(" ")} p={E(t, a, a + 1.5)} w={4} />
      </svg>
      <Estela capas={5} lag={.5} op={.5}><svg width={1080} height={1920} style={{position: "absolute"}}><circle cx={px} cy={py - 40} r={16} fill={ORO2} style={{filter: `drop-shadow(0 0 16px ${ORO})`}} /></svg></Estela>
      <Titulo txt="mejores que ayer" y={560} t0={a + 1.2} size={80} italic />
    </AbsoluteFill>
  );
};
/* 18 · caer y levantarse: la luz cae, rebota suave y sube; aparece la cima con bandera */
const S18: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const d = lt - .2, y1 = d < .7 ? 700 + 1100 * d * d : 1240 - Math.abs(Math.sin((d - .7) * 7)) * 40 * Math.exp(-(d - .7) * 4);
  const sube = E(t, a + 1.6, a + 2.8), y = lerp(y1, 780, sube);
  const cima = E(t, a + L * .5, a + L * .8);
  return (
    <AbsoluteFill><Fondo seed={18} calor={.3} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro />
        <Trazo d="M60,1500 L540,880 L1020,1500" p={cima} w={5} />
        <Trazo d="M540,880 L540,700 L650,740 L540,780" p={E(t, a + L * .7, a + L * .85)} w={4} fill={`rgba(243,223,168,.5)`} />
        {Array.from({length: 9}, (_, k) => {const p = E(t, a + L * .75 + k * .06, a + L * .85 + k * .06); const x = 540 + (k - 4) * 70, yy = 960 + Math.abs(k - 4) * 56;
          return <circle key={k} cx={x} cy={yy} r={9 * p} fill={ORO2} style={{filter: `drop-shadow(0 0 10px ${ORO})`}} />;})}
      </svg>
      {cima < .6 && <Estela capas={6} lag={.5} op={.5}><svg width={1080} height={1920} style={{position: "absolute"}}>
        <circle cx={540} cy={y} r={22 + 14 * sube} fill={ORO2} opacity={1 - cima * 1.6} style={{filter: `drop-shadow(0 0 ${20 + 30 * sube}px ${ORO})`}} /></svg></Estela>}
      <Titulo txt="juntos, nadie nos para" y={1540} t0={a + L * .55} size={66} italic />
    </AbsoluteFill>
  );
};
/* 19 · 2027: salud · alegría · amor en casa */
const S19: React.FC<{a: number; b: number; tl: Timeline}> = ({a, b, tl}) => {
  const w = (re: RegExp) => tl.words.find((x) => x.t >= a - .1 && x.t < b && re.test(x.w))?.t ?? a;
  return (
    <AbsoluteFill><Fondo seed={19} calor={.35} />
      <Titulo txt="2027" y={620} t0={a} size={230} />
      <Linea y={890} t0={a + .6} w={520} />
      {[["salud", w(/salud/i)], ["alegría", w(/alegría/i)], ["amor en casa", w(/amor/i)]].map(([txt, t0], k) => <Titulo key={k} txt={txt as string} y={950 + k * 120} t0={(t0 as number) - .1} size={78} italic col={CREMA} />)}
    </AbsoluteFill>
  );
};
/* 20 · «Gracias» se escribe de izquierda a derecha con brillo */
const S20: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), p = E(t, a + .1, a + 2);
  return (
    <AbsoluteFill><Fondo seed={20} calor={.4} />
      <div style={{position: "absolute", left: 0, right: 0, top: 780, textAlign: "center", clipPath: `inset(0 ${100 - p * 100}% 0 0)`, fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 210,
        backgroundImage: `linear-gradient(110deg, ${ORO3} 0%, ${ORO2} ${20 + 60 * P(t, a + 1.5, a + 3.5)}%, ${ORO} 80%, ${ORO3} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
        filter: "drop-shadow(0 8px 24px rgba(0,0,0,.7))"}}>Gracias</div>
      <Linea y={1040} t0={a + 1.6} w={560} />
      <Versalitas txt="de corazón" y={1080} t0={a + 1.9} size={40} />
    </AbsoluteFill>
  );
};
/* 21 · final: ¡Feliz Año Nuevo! con destellos y la firma */
const S21: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill><Fondo seed={21} calor={.4} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>{Array.from({length: 8}, (_, k) => <Destello key={k} x={160 + random(`fx${k}`) * 760} y={420 + random(`fy${k}`) * 500} t0={a + .3 + k * .7} n={40} r={200 + random(`fr${k}`) * 120} />)}</svg>
      <svg width={1080} height={1920} style={{position: "absolute"}}><DefOro /><g transform="translate(540,640) scale(.5)"><Corona p={E(t, a, a + 1.5)} /></g></svg>
      <Titulo txt="¡Feliz" y={740} t0={a + .2} size={170} italic />
      <Titulo txt="Año Nuevo!" y={930} t0={a + .6} size={150} italic />
      <Linea y={1150} t0={a + 1.2} w={600} />
      <div style={{position: "absolute", left: 0, right: 0, top: 1190, textAlign: "center", opacity: E(t, a + 1.5, a + 2.4)}}>
        <div style={{fontFamily: SERIF, fontStyle: "italic", fontSize: 46, color: CREMA}}>Con cariño, de su jefe</div>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 32, letterSpacing: 9, color: ORO2, marginTop: 18}}>COMERCIALIZADORA DEL REY</div>
      </div>
    </AbsoluteFill>
  );
};

export const FelizAnoElegante: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const seg = (i: number, el: React.ReactNode, to?: number): Esc => ({from: i ? ST[i] : 0, to: to ?? ST[i + 1], el});
  const lista = [
    seg(0, <S0 />), seg(1, <S1 a={ST[1]} b={ST[2]} />), seg(2, <S2 a={ST[2]} b={ST[3]} />), seg(3, <S3 a={ST[3]} b={ST[4]} tl={tl} />),
    seg(4, <Nombres tl={tl} />, ST[13]), seg(13, <S13 a={ST[13]} b={ST[14]} />), seg(14, <S14 a={ST[14]} b={ST[15]} />), seg(15, <S15 a={ST[15]} b={ST[16]} />),
    seg(16, <S16 a={ST[16]} b={ST[17]} />), seg(17, <S17 a={ST[17]} b={ST[18]} />), seg(18, <S18 a={ST[18]} b={ST[19]} />), seg(19, <S19 a={ST[19]} b={ST[20]} tl={tl} />),
    seg(20, <S20 a={ST[20]} b={ST[21]} />), seg(21, <S21 a={ST[21]} />, end + 3),
  ];
  const t = useT();
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      <Fundidos lista={lista} />
      <AbsoluteFill style={{background: "radial-gradient(100% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.7) 100%)"}} />
      <Sub tl={tl} />
      <div style={{position: "absolute", left: 0, top: 0, height: 4, width: `${clamp01(t / end) * 100}%`, background: `linear-gradient(90deg, ${ORO3}, ${ORO2})`}} />
      <AbsoluteFill style={{background: NEGRO, opacity: 1 - P(t, 0, .8)}} />
      <AbsoluteFill style={{background: NEGRO, opacity: P(t, end + 1.6, end + 2.5)}} />
    </AbsoluteFill>
  );
};
