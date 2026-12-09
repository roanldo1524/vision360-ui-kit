/* Piezas de marca MI CICLO (paleta del brandbook): subtítulos con clave en recuadro coral, progreso, puntos, aviso y llamado a seguir, firma.
   Coral #F62C39 · Rosa #FFDBEE · Violeta #E7BEF8 · Violeta oscuro #5B3AAA · Negro · Blanco. Voz de marca: tú, calma, sin lenguaje médico. */
import React from "react";
import {AbsoluteFill, Easing, Img, interpolate, random, staticFile} from "remotion";
import {FONT, P, Timeline, back, clamp01, ease, frases, lerp, sp, useT} from "./kit";

export const MC = {coral: "#F62C39", rosa: "#FFDBEE", violeta: "#E7BEF8", vosc: "#5B3AAA", bg1: "#140822", bg2: "#2A1246"};

export const FondoMC: React.FC<{tint?: string; seed?: number}> = ({tint = MC.vosc, seed = 1}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 75% at 50% 42%, ${MC.bg2} 0%, ${MC.bg1} 72%)`}}>
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <defs><radialGradient id={`ft${seed}`} cx="50%" cy="55%" r="50%"><stop offset="0" stopColor={tint} stopOpacity=".3" /><stop offset="1" stopColor={tint} stopOpacity="0" /></radialGradient></defs>
        <ellipse cx={540 + Math.sin(t * .4) * 70} cy={1080} rx={760} ry={660} fill={`url(#ft${seed})`} />
        {/* pétalos/lunas flotando: recursos gráficos de la marca */}
        {Array.from({length: 16}, (_, i) => {
          const x = random(`mx${seed}${i}`) * 1080, y0 = random(`my${seed}${i}`) * 1920, r = 8 + random(`mr${seed}${i}`) * 16;
          const y = ((y0 - t * (10 + r * 2)) % 1920 + 1920) % 1920;
          return <g key={i} transform={`translate(${x + Math.sin(t * .6 + i) * 16},${y}) rotate(${t * 20 + i * 40})`} opacity={.08 + .1 * random(`mo${i}`)}>
            {i % 2 ? <path d={`M${-r},0 a${r},${r} 0 1 0 ${r * 2},0 a${r * .8},${r * .8} 0 1 1 ${-r * 2},0Z`} fill={MC.rosa} /> : <circle r={r * .7} fill={i % 3 ? MC.violeta : MC.coral} />}
          </g>;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const SubtitulosMC: React.FC<{tl: Timeline; y?: number}> = ({tl, y = 250}) => {
  const t = useT();
  const fr = frases(tl).find((f) => t >= f.t0 - .05 && t < f.t1);
  if (!fr || t > tl.end) return null;
  return (
    <AbsoluteFill style={{pointerEvents: "none"}}>
      <div style={{position: "absolute", left: 0, right: 0, top: 0, height: y + 330, background: "linear-gradient(180deg, rgba(20,8,34,.75) 0%, rgba(20,8,34,.45) 60%, rgba(20,8,34,0) 100%)"}} />
      <div style={{position: "absolute", top: y, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "6px 22px",
        fontFamily: FONT, fontWeight: 800, fontSize: 68, lineHeight: 1.18, textAlign: "center", letterSpacing: -.5}}>
        {fr.words.map((w, i) => {
          const on = t >= w.t - .04;
          const p = P(t, w.t - .04, w.t + .2);
          const activa = on && (i === fr.words.length - 1 || t < fr.words[i + 1].t);
          if (!on) return <span key={i} style={{opacity: 0}}>{w.w}</span>;
          const sc = interpolate(p, [0, 1], [.75, 1], {easing: Easing.out(Easing.back(2))});
          if (w.k) {
            const bp = P(t, w.t, w.t + .25);
            return (
              <span key={i} style={{position: "relative", display: "inline-block", scale: String(sc), color: "#fff", padding: "0 14px"}}>
                <span style={{position: "absolute", inset: "2px -2px", background: MC.coral, borderRadius: 999, clipPath: `inset(0 ${100 - bp * 100}% 0 0 round 999px)`,
                  boxShadow: `0 0 30px rgba(246,44,57,.5)`}} />
                <span style={{position: "relative"}}>{w.w}</span>
              </span>
            );
          }
          return <span key={i} style={{display: "inline-block", scale: String(sc), color: activa ? "#FFFFFF" : "rgba(255,219,238,.75)", textShadow: "0 4px 18px rgba(0,0,0,.6)"}}>{w.w}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

export const ProgresoMC: React.FC<{tl: Timeline}> = ({tl}) => {
  const t = useT();
  return <div style={{position: "absolute", left: 0, top: 0, height: 10, width: `${clamp01(t / tl.end) * 100}%`, background: `linear-gradient(90deg, ${MC.coral}, ${MC.violeta})`}} />;
};

export const PuntosMC: React.FC<{inicios: number[]; y?: number}> = ({inicios, y = 470}) => {
  const t = useT();
  const cur = inicios.filter((a) => t >= a).length;
  if (!cur) return null;
  return (
    <div style={{position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18}}>
      {inicios.map((a, i) => <div key={i} style={{width: i < cur ? 64 : 22, height: 14, borderRadius: 7, background: i < cur ? MC.coral : "rgba(255,219,238,.3)"}} />)}
    </div>
  );
};

export const ChipMC: React.FC<{x: number; y: number; t0: number; txt: string; col?: string; size?: number; dark?: boolean}> = ({x, y, t0, txt, col = MC.coral, size = 42, dark}) => {
  const t = useT();
  const s = sp(t, t0, 11);
  if (t < t0) return null;
  return <div style={{position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(s), fontFamily: FONT, fontWeight: 800, fontSize: size, color: dark ? "#140822" : "#fff",
    background: col, padding: "12px 34px", borderRadius: 999, whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,.35)"}}>{txt}</div>;
};

export const AvisoSeguirMC: React.FC<{t0: number; dur?: number}> = ({t0, dur = 3}) => {
  const t = useT();
  if (t < t0 || t > t0 + dur) return null;
  const s = sp(t, t0, 12), o = P(t, t0 + dur - .35, t0 + dur);
  return (
    <div style={{position: "absolute", left: 540, top: 1770, translate: `${-50 + (1 - s) * 120 + o * 120}% -50%`, opacity: 1 - o, display: "flex", alignItems: "center", gap: 18,
      background: MC.rosa, borderRadius: 999, padding: "16px 30px", boxShadow: "0 12px 40px rgba(0,0,0,.45)", whiteSpace: "nowrap"}}>
      <Img src={staticFile("mc_logo_coral.png")} style={{height: 40}} />
      <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 38, color: MC.vosc}}>Síguenos para más</span>
      <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", background: MC.coral, borderRadius: 999, padding: "8px 22px"}}>+ Seguir</span>
    </div>
  );
};

export const SeguirMC: React.FC<{t0: number; t1: number}> = ({t0, t1}) => {
  const t = useT();
  if (t < t0 || t > t1) return null;
  const s = sp(t, t0, 12), tap = t0 + 1.1, ok = t >= tap + .12;
  const hx = lerp(900, 640, ease(P(t, t0 + .4, tap))), hy = lerp(1700, 1215, ease(P(t, t0 + .4, tap)));
  const press = t >= tap && t < tap + .15 ? .9 : 1;
  return (
    <AbsoluteFill style={{background: `rgba(20,8,34,${.75 * P(t, t0, t0 + .3)})`, justifyContent: "center", alignItems: "center"}}>
      <div style={{scale: String(s), width: 820, background: MC.rosa, borderRadius: 48, padding: "60px 50px", display: "flex", flexDirection: "column", alignItems: "center", gap: 28,
        boxShadow: "0 30px 90px rgba(0,0,0,.6)"}}>
        <Img src={staticFile("mc_logo_coral.png")} style={{width: 520}} />
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 38, color: MC.vosc, textAlign: "center"}}>Tu ciclo, explicado con calma</div>
        <div style={{marginTop: 10, width: 560, height: 110, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", scale: String(press),
          fontFamily: FONT, fontWeight: 900, fontSize: 50, background: ok ? "#fff" : MC.coral, color: ok ? MC.vosc : "#fff"}}>
          {ok ? "Siguiendo ✓" : "+ Seguir"}
        </div>
      </div>
      <svg width={1080} height={1920} style={{position: "absolute", left: 0, top: 0}}>
        {ok && Array.from({length: 10}, (_, k) => {const u = P(t, tap + .1, tap + 1.2), a = k / 10 * Math.PI * 2;
          return <circle key={k} cx={640 + Math.cos(a) * 260 * u} cy={1215 + Math.sin(a) * 200 * u - u * 120} r={18 * (1 - u)} fill={k % 2 ? MC.coral : MC.violeta} />;})}
        <g transform={`translate(${hx},${hy}) scale(${press})`}>
          <path d="M0,0 l0,-70 a18,18 0 0 1 36,0 l0,50 l14,-6 a16,16 0 0 1 22,8 l10,-4 a16,16 0 0 1 22,10 l8,-2 a16,16 0 0 1 20,14 l0,70 c0,40 -30,70 -70,70 l-30,0 c-30,0 -50,-20 -60,-46 l-28,-70 a16,16 0 0 1 28,-14Z"
            fill="#F6D2C0" stroke="#3A1E2E" strokeWidth={6} strokeLinejoin="round" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const FirmaMC: React.FC<{tl: Timeline; msg: string}> = ({tl, msg}) => {
  const t = useT();
  const a = tl.end + .15;
  const p = P(t, a, a + .45);
  if (p <= 0) return null;
  const s = back(P(t, a + .15, a + .7));
  return (
    <AbsoluteFill style={{background: `rgba(20,8,34,${p})`, justifyContent: "center", alignItems: "center"}}>
      <div style={{scale: String(s), display: "flex", flexDirection: "column", alignItems: "center", gap: 40}}>
        <Img src={staticFile("mc_logo_coral.png")} style={{width: 720}} />
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, letterSpacing: 4, color: MC.rosa}}>miciclo.co</div>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 40, color: "#fff", maxWidth: 820, textAlign: "center", opacity: P(t, a + .6, a + 1)}}>{msg}</div>
      </div>
    </AbsoluteFill>
  );
};
