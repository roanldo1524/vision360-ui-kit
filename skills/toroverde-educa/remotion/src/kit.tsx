/* Kit Toro Verde Educa · Remotion
   Fondo oscuro de color, subtítulos con los colores de la marca (arriba, palabra por palabra, clave en recuadro),
   cámara con golpes de zoom, cortes rápidos con barrido y destello, tarjeta final con el logo. */
import React from "react";
import {AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {loadFont} from "@remotion/fonts";
import {Trail} from "@remotion/motion-blur";

export const FONT = "Montserrat";
for (const w of ["600", "800", "900"]) {
  loadFont({family: FONT, url: staticFile(`fonts/montserrat-latin-${w}-normal.woff2`), weight: w});
}

// Colores: libres para las animaciones; la MARCA solo en subtítulos y firma.
export const MARCA = {verde: "#0E3B36", lima: "#B9D63F", papel: "#F2ECE1"};
export const COL = {
  bg1: "#070B1E", bg2: "#151B45", cyan: "#4FE3FF", magenta: "#FF4FA3", violeta: "#9B7BFF",
  ambar: "#FFC24F", rojo: "#FF5A5F", verde: "#5BD46A", verde2: "#2E9E52", maiz: "#FFD54A", blanco: "#F4F6FF",
};

export type Word = {w: string; t: number; k: boolean; line: number};
export type Timeline = {ST: number[]; durs: number[]; dur: number; end: number; words: Word[]};

export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const P = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const io = Easing.inOut(Easing.cubic);
export const back = (x: number) => {
  const c = 1.9;
  x = clamp01(x);
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

/* ---------- Fondo ---------- */
export const Fondo: React.FC<{tint?: string; seed?: number}> = ({tint = COL.violeta, seed = 1}) => {
  const t = useT();
  const dots = Array.from({length: 26}, (_, i) => {
    const x = random(`x${seed}${i}`) * 1080, y0 = random(`y${seed}${i}`) * 1920, r = 3 + random(`r${seed}${i}`) * 9;
    const y = ((y0 - t * (12 + r * 3)) % 1920 + 1920) % 1920;
    return <circle key={i} cx={x + Math.sin(t * .7 + i) * 14} cy={y} r={r} fill={i % 3 ? COL.blanco : tint} opacity={.05 + .08 * random(`o${i}`)} />;
  });
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 75% at 50% 42%, ${COL.bg2} 0%, ${COL.bg1} 70%)`}}>
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <defs>
          <radialGradient id="tintG" cx="50%" cy="55%" r="50%"><stop offset="0" stopColor={tint} stopOpacity=".22" /><stop offset="1" stopColor={tint} stopOpacity="0" /></radialGradient>
        </defs>
        <ellipse cx={540 + Math.sin(t * .4) * 60} cy={1050} rx={720} ry={620} fill="url(#tintG)" />
        {dots}
      </svg>
    </AbsoluteFill>
  );
};

export const Vineta: React.FC = () => (
  <AbsoluteFill style={{background: "radial-gradient(90% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)", pointerEvents: "none"}} />
);

/* ---------- Subtítulos (MARCA): frase arriba, aparecen palabra por palabra, clave en recuadro lima ---------- */
type Frase = {words: Word[]; t0: number; t1: number};
export const frases = (tl: Timeline): Frase[] => {
  const out: Frase[] = [];
  let cur: Word[] = [];
  tl.words.forEach((w, i) => {
    cur.push(w);
    const nx = tl.words[i + 1];
    const corte = !nx || nx.line !== w.line || cur.length >= 6 || (/[.:?!,;]$/.test(w.w) && cur.length >= 3);
    if (corte) {
      const t1 = nx && nx.line === w.line ? nx.t : tl.ST[w.line] + tl.durs[w.line] + .25;
      out.push({words: cur, t0: cur[0].t, t1});
      cur = [];
    }
  });
  return out;
};

export const Subtitulos: React.FC<{tl: Timeline; y?: number}> = ({tl, y = 250}) => {
  const t = useT();
  const fr = frases(tl).find((f) => t >= f.t0 - .05 && t < f.t1);
  if (!fr || t > tl.end) return null;
  return (
    <AbsoluteFill style={{pointerEvents: "none"}}>
      <div style={{position: "absolute", left: 0, right: 0, top: 0, height: y + 330, background: "linear-gradient(180deg, rgba(5,8,22,.7) 0%, rgba(5,8,22,.45) 60%, rgba(5,8,22,0) 100%)"}} />
      <div style={{position: "absolute", top: y, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "6px 22px",
        fontFamily: FONT, fontWeight: 800, fontSize: 70, lineHeight: 1.18, textAlign: "center", letterSpacing: -.5}}>
        {fr.words.map((w, i) => {
          const on = t >= w.t - .04;
          const p = P(t, w.t - .04, w.t + .16);
          const activa = on && (i === fr.words.length - 1 || t < fr.words[i + 1].t);
          if (!on) return <span key={i} style={{opacity: 0}}>{w.w}</span>;
          const sc = interpolate(p, [0, 1], [.6, 1], {easing: Easing.out(Easing.back(3))});
          if (w.k) {
            const bp = P(t, w.t, w.t + .22);
            return (
              <span key={i} style={{position: "relative", display: "inline-block", scale: String(sc), color: MARCA.lima, padding: "0 12px"}}>
                <span style={{position: "absolute", inset: "4px -2px", border: `5px solid ${MARCA.lima}`, background: "rgba(185,214,63,.16)", borderRadius: 10,
                  clipPath: `inset(0 ${100 - bp * 100}% 0 0)`, boxShadow: `0 0 30px rgba(185,214,63,.45)`}} />
                {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], j) => (
                  <span key={j} style={{position: "absolute", width: 12, height: 12, background: MARCA.papel, borderRadius: 2, left: a ? undefined : -8, right: a ? -8 : undefined,
                    top: b ? undefined : -2, bottom: b ? -2 : undefined, opacity: bp}} />
                ))}
                <span style={{position: "relative"}}>{w.w}</span>
              </span>
            );
          }
          return <span key={i} style={{display: "inline-block", scale: String(sc), color: activa ? "#FFFFFF" : "rgba(255,255,255,.72)",
            textShadow: "0 4px 18px rgba(0,0,0,.6)"}}>{w.w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Cámara: deriva lenta + golpe de zoom en cada palabra clave + temblor opcional ---------- */
export const Camara: React.FC<{tl: Timeline; children: React.ReactNode; temblores?: number[]}> = ({tl, children, temblores = []}) => {
  const t = useT();
  let kick = 0;
  for (const w of tl.words) if (w.k && t >= w.t) kick = Math.max(kick, .07 * Math.exp(-(t - w.t) * 5));
  for (const a of tl.ST) if (t >= a) kick = Math.max(kick, .1 * Math.exp(-(t - a) * 7));
  let sx = 0, sy = 0;
  for (const s of temblores) if (t >= s && t < s + .45) {
    const e = 1 - (t - s) / .45;
    sx += Math.sin(t * 95) * 16 * e;
    sy += Math.cos(t * 83) * 12 * e;
  }
  const drift = 1 + .03 * Math.sin(t * .35);
  let rgb = 0, rot = 0;
  tl.ST.forEach((a, i) => {if (i && t >= a - .02 && t < a + .3) {const e = 1 - (t - a) / .3; rgb = Math.max(rgb, e * 18); rot = (i % 2 ? 1 : -1) * 2.2 * e;}});
  return (
    <AbsoluteFill style={{scale: String(drift + kick), translate: `${sx}px ${sy}px`, rotate: `${rot}deg`, filter: rgb > .5 ? "url(#rgbsplit)" : undefined}}>
      <svg width={0} height={0} style={{position: "absolute"}}>
        <filter id="rgbsplit" x="-5%" y="-5%" width="110%" height="110%">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feOffset in="r" dx={rgb} dy={0} result="r2" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
          <feOffset in="gb" dx={-rgb * .6} dy={0} result="gb2" />
          <feBlend in="r2" in2="gb2" mode="screen" />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/* ---------- Escenas con corte rápido: barrido con desenfoque + destello ---------- */
export type Escena = {from: number; to: number; el: React.ReactNode; dir?: "up" | "left" | "zoom"};
export const Escenas: React.FC<{lista: Escena[]}> = ({lista}) => {
  const t = useT();
  const W = .16;
  return (
    <>
      {lista.map((e, i) => {
        if (t < e.from - W || t > e.to + W) return null;
        const inn = P(t, e.from - W, e.from + .02), outp = i < lista.length - 1 ? P(t, e.to - .02, e.to + W) : 0;
        if (inn <= 0 && i > 0) return null;
        const d = e.dir || (["up", "left", "zoom"] as const)[i % 3];
        const a = i === 0 ? 0 : 1 - ease(inn);
        const b = ease(outp);
        let tr = "0px 0px", sc = 1;
        if (d === "up") tr = `0px ${a * 1920 - b * 1920}px`;
        if (d === "left") tr = `${a * 1080 - b * 1080}px 0px`;
        if (d === "zoom") {sc = 1 + a * .8 - b * .3;}
        const blur = (a + b) * 26;
        return (
          <AbsoluteFill key={i} style={{translate: tr, scale: String(sc), filter: blur > .5 ? `blur(${blur}px)` : undefined, opacity: d === "zoom" ? 1 - a : 1}}>
            {e.el}
          </AbsoluteFill>
        );
      })}
      {lista.slice(1).map((e, i) => {
        const f = P(t, e.from - .02, e.from + .2);
        return f > 0 && f < 1 ? <AbsoluteFill key={`f${i}`} style={{background: "#FFFFFF", opacity: .45 * (1 - f)}} /> : null;
      })}
    </>
  );
};

/* ---------- Escena local: da el tiempo relativo al inicio ---------- */
export const useLT = (from: number) => useT() - from;

/* ---------- Etiqueta tipo chip (colores libres) ---------- */
export const Chip: React.FC<{x: number; y: number; t0: number; txt: string; col?: string; size?: number; rot?: number}> = ({x, y, t0, txt, col = COL.cyan, size = 44, rot = 0}) => {
  const t = useT();
  const p = back(P(t, t0, t0 + .35));
  if (p <= 0) return null;
  return (
    <div style={{position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(p), rotate: `${rot}deg`, fontFamily: FONT, fontWeight: 800, fontSize: size,
      color: "#0A0F24", background: col, padding: `${size * .25}px ${size * .55}px`, borderRadius: 999, whiteSpace: "nowrap", boxShadow: `0 0 40px ${col}88, 0 10px 30px rgba(0,0,0,.4)`}}>
      {txt}
    </div>
  );
};

/* ---------- Pregunta final con botones ---------- */
export const Pregunta: React.FC<{t0: number; opciones: string[]; y?: number}> = ({t0, opciones, y = 1450}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      {opciones.map((o, i) => {
        const p = back(P(t, t0 + .3 + i * .18, t0 + .65 + i * .18));
        const pulse = 1 + .04 * Math.sin((t - t0) * 6 + i * 2);
        return (
          <div key={i} style={{position: "absolute", left: 540, top: y + i * 150, translate: "-50% -50%", scale: String(p * pulse), fontFamily: FONT, fontWeight: 800, fontSize: 54,
            color: "#fff", background: "rgba(255,255,255,.08)", border: `4px solid ${[COL.cyan, COL.magenta, COL.ambar][i % 3]}`, padding: "20px 56px", borderRadius: 26, whiteSpace: "nowrap"}}>
            {o}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------- Firma final (MARCA) ---------- */
export const Firma: React.FC<{tl: Timeline; msg: string}> = ({tl, msg}) => {
  const t = useT();
  const a = tl.end + .15;
  const p = P(t, a, a + .45);
  if (p <= 0) return null;
  const s = back(P(t, a + .15, a + .7));
  return (
    <AbsoluteFill style={{background: `rgba(7,11,30,${p})`, justifyContent: "center", alignItems: "center"}}>
      <div style={{scale: String(s), display: "flex", flexDirection: "column", alignItems: "center", gap: 36}}>
        <Img src={staticFile("logo_blanco.png")} style={{width: 620}} />
        <div style={{width: 120 * s, height: 8, borderRadius: 4, background: MARCA.lima}} />
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, letterSpacing: 8, color: MARCA.lima}}>EDUCA</div>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 40, color: "#fff", maxWidth: 820, textAlign: "center", opacity: P(t, a + .6, a + 1)}}>{msg}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Barra de progreso ---------- */
export const Progreso: React.FC<{tl: Timeline}> = ({tl}) => {
  const t = useT();
  return <div style={{position: "absolute", left: 0, top: 0, height: 10, width: `${clamp01(t / tl.end) * 100}%`, background: MARCA.lima, boxShadow: `0 0 20px ${MARCA.lima}`}} />;
};

/* ---------- Sombra brillante para SVG ---------- */
export const glow = (c: string, r = 24) => `drop-shadow(0 0 ${r}px ${c})`;

/* ---------- Resorte (movimiento físico real: rebote y asentamiento) ---------- */
export const sp = (t: number, t0: number, damping = 11, stiffness = 140, mass = .8) =>
  t < t0 ? 0 : spring({frame: (t - t0) * 30, fps: 30, config: {damping, stiffness, mass}});

/* ---------- Grano de cine (textura que da realismo) ---------- */
export const Grano: React.FC<{op?: number}> = ({op = .07}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: "none", mixBlendMode: "overlay", opacity: op}}>
      <svg width={1080} height={1920}><filter id="grano"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} seed={f % 12} /></filter>
        <rect width={1080} height={1920} filter="url(#grano)" /></svg>
    </AbsoluteFill>
  );
};

/* ---------- Número grande que golpea (listas: 1, 2, 3…) ---------- */
export const Numero: React.FC<{n: number; total: number; t0: number; col?: string}> = ({n, total, t0, col = MARCA.lima}) => {
  const t = useT();
  const lt = t - t0;
  if (lt < 0 || lt > 1.3) return null;
  const s = sp(t, t0, 9, 180);
  const out = P(lt, 1, 1.3);
  return (
    <AbsoluteFill style={{justifyContent: "center", alignItems: "center", pointerEvents: "none", opacity: 1 - out}}>
      <div style={{position: "absolute", width: 520, height: 520, borderRadius: "50%", border: `14px solid ${col}`, scale: String(.4 + P(lt, 0, .5) * 1.4), opacity: 1 - P(lt, 0, .5)}} />
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 380, color: "#fff", scale: String(s * (1 + out * .6)), rotate: `${(1 - s) * -20}deg`,
        textShadow: `0 0 60px ${col}, 0 20px 40px rgba(0,0,0,.6)`, lineHeight: 1}}>
        {n}<span style={{fontSize: 120, color: col}}>/{total}</span>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- Puntos de avance (en qué dato vamos) ---------- */
export const Puntos: React.FC<{inicios: number[]; y?: number}> = ({inicios, y = 470}) => {
  const t = useT();
  const cur = inicios.filter((a) => t >= a).length;
  if (!cur) return null;
  return (
    <div style={{position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18}}>
      {inicios.map((a, i) => (
        <div key={i} style={{width: i < cur ? 64 : 22, height: 14, borderRadius: 7, background: i < cur ? MARCA.lima : "rgba(255,255,255,.3)",
          boxShadow: i === cur - 1 ? `0 0 18px ${MARCA.lima}` : undefined}} />
      ))}
    </div>
  );
};

/* ---------- Aviso a mitad del video: «Síganos» ---------- */
export const AvisoSeguir: React.FC<{t0: number; dur?: number; txt?: string}> = ({t0, dur = 3, txt = "Síganos para más datos así"}) => {
  const t = useT();
  if (t < t0 || t > t0 + dur) return null;
  const s = sp(t, t0, 12), o = P(t, t0 + dur - .35, t0 + dur);
  return (
    <div style={{position: "absolute", left: 540, top: 1770, translate: `${-50 + (1 - s) * 120 + o * 120}% -50%`, opacity: 1 - o, display: "flex", alignItems: "center", gap: 18,
      background: "rgba(255,255,255,.96)", borderRadius: 999, padding: "14px 30px 14px 14px", boxShadow: "0 12px 40px rgba(0,0,0,.45)", whiteSpace: "nowrap"}}>
      <div style={{width: 72, height: 72, borderRadius: "50%", background: MARCA.verde, display: "flex", alignItems: "center", justifyContent: "center"}}>
        <Img src={staticFile("logo_blanco.png")} style={{width: 60}} />
      </div>
      <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, color: MARCA.verde}}>{txt}</span>
      <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 36, color: "#0A0F24", background: MARCA.lima, borderRadius: 999, padding: "8px 22px"}}>+ Seguir</span>
    </div>
  );
};

/* ---------- Llamado final: tarjeta con botón «Seguir» que se toca y cambia a «Siguiendo» ---------- */
export const Seguir: React.FC<{t0: number; t1: number}> = ({t0, t1}) => {
  const t = useT();
  if (t < t0 || t > t1) return null;
  const s = sp(t, t0, 12), tap = t0 + 1.1, ok = t >= tap + .12;
  const hx = lerp(900, 640, ease(P(t, t0 + .4, tap))), hy = lerp(1700, 1235, ease(P(t, t0 + .4, tap)));
  const press = t >= tap && t < tap + .15 ? .9 : 1;
  return (
    <AbsoluteFill style={{background: `rgba(5,8,22,${.75 * P(t, t0, t0 + .3)})`, justifyContent: "center", alignItems: "center"}}>
      <div style={{scale: String(s), width: 820, background: "#fff", borderRadius: 48, padding: "56px 50px", display: "flex", flexDirection: "column", alignItems: "center", gap: 26,
        boxShadow: "0 30px 90px rgba(0,0,0,.6)"}}>
        <div style={{width: 200, height: 200, borderRadius: "50%", background: MARCA.verde, display: "flex", alignItems: "center", justifyContent: "center", border: `8px solid ${MARCA.lima}`}}>
          <Img src={staticFile("logo_blanco.png")} style={{width: 160}} />
        </div>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 58, color: MARCA.verde}}>Toro Verde Educa</div>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 36, color: "#4A5560", textAlign: "center"}}>Datos reales de su finca, explicados fácil</div>
        <div style={{marginTop: 10, width: 560, height: 110, borderRadius: 30, display: "flex", alignItems: "center", justifyContent: "center", scale: String(press),
          fontFamily: FONT, fontWeight: 900, fontSize: 50, background: ok ? "#E8ECEF" : MARCA.lima, color: ok ? MARCA.verde : "#0A0F24"}}>
          {ok ? "Siguiendo ✓" : "+ Seguir"}
        </div>
      </div>
      {/* mano que toca */}
      <svg width={1080} height={1920} style={{position: "absolute", left: 0, top: 0}}>
        {ok && Array.from({length: 10}, (_, k) => {const u = P(t, tap + .1, tap + 1.2), a = k / 10 * Math.PI * 2;
          return <text key={k} x={640 + Math.cos(a) * 260 * u} y={1235 + Math.sin(a) * 200 * u - u * 120} fontSize={60} opacity={1 - u} textAnchor="middle">💚</text>;})}
        <g transform={`translate(${hx},${hy}) scale(${press})`}>
          <path d="M0,0 l0,-70 a18,18 0 0 1 36,0 l0,50 l14,-6 a16,16 0 0 1 22,8 l10,-4 a16,16 0 0 1 22,10 l8,-2 a16,16 0 0 1 20,14 l0,70 c0,40 -30,70 -70,70 l-30,0 c-30,0 -50,-20 -60,-46 l-28,-70 a16,16 0 0 1 28,-14Z"
            fill="#FFE0C2" stroke="#3A2A1E" strokeWidth={6} strokeLinejoin="round" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- «¡ESPERE!»: señal de PARE que interrumpe la creencia del gancho (aprendizaje 10-12: error común + interrupción) ---------- */
export const Pare: React.FC<{tl: Timeline; y?: number; txt?: string}> = ({tl, y = 1120, txt = "¡ESPERE!"}) => {
  const t = useT();
  const w = tl.words.find((x) => /^¡?espere/i.test(x.w));
  if (!w) return null;
  const lt = t - w.t + .05;
  if (lt < 0 || lt > 1.5) return null;
  const s = sp(t, w.t - .05, 7, 260), out = P(lt, 1.15, 1.5), sh = Math.sin(lt * 70) * 10 * Math.exp(-lt * 5);
  const oct = Array.from({length: 8}, (_, k) => {const a = Math.PI / 8 + k * Math.PI / 4; return `${Math.cos(a) * 250},${Math.sin(a) * 250}`;}).join(" ");
  return (
    <AbsoluteFill style={{pointerEvents: "none", background: `rgba(10,0,0,${.45 * (1 - out) * clamp01(lt * 6)})`}}>
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 16}, (_, k) => {const a = k / 16 * Math.PI * 2, u = clamp01(lt * 2.5);
          return <line key={k} x1={540 + Math.cos(a) * (280 + u * 120)} y1={y + Math.sin(a) * (280 + u * 120)} x2={540 + Math.cos(a) * (300 + u * 360)} y2={y + Math.sin(a) * (300 + u * 360)}
            stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={(1 - u) * .8} />;})}
        <g transform={`translate(${540 + sh},${y}) scale(${s * (1 + out * .5)}) rotate(${(1 - s) * 25})`} opacity={1 - out}>
          <polygon points={oct} fill="#E3202F" stroke="#fff" strokeWidth={22} style={{filter: "drop-shadow(0 20px 40px rgba(0,0,0,.6))"}} />
          <text y={34} fontFamily={FONT} fontWeight={900} fontSize={96} fill="#fff" textAnchor="middle" letterSpacing={-2}>{txt}</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- Estela de movimiento (aprendizaje 13-12: desenfoque de movimiento con <Trail> de @remotion/motion-blur).
   Envuelve SOLO una capa con lo que se mueve rápido (esporas, granos que caen, cosas que saltan):
   repite la capa unos fotogramas atrás, cada vez más transparente, y el ojo lo lee como movimiento real. ---------- */
export const Estela: React.FC<{children: React.ReactNode; capas?: number; lag?: number; op?: number}> = ({children, capas = 6, lag = .4, op = .7}) => (
  <Trail layers={capas} lagInFrames={lag} trailOpacity={op}>{children}</Trail>
);
