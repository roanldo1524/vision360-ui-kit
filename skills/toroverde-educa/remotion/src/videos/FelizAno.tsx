/* feliz-2027 · Comercializadora del Rey · mensaje del jefe a su equipo de ecommerce por el año nuevo.
   Sin cifras ni logros inventados: solo agradecimiento, los 9 nombres y buenos deseos. Dorado de fiesta. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {Camara, Escenas, Estela, Grano, P, Subtitulos, Timeline, Vineta, clamp01, ease, glow, lerp, sp, useT, FONT} from "../kit";

export const ORO = "#F5C542", ORO2 = "#FFE7A0", NOCHE = "#0B0A24";
export const COLS = ["#FF5A8A", "#4FE3FF", "#9B7BFF", "#5BD46A", "#FFB03A", "#FF6F4F", "#3FD0C9", "#E86BFF", ORO];
export const NOMBRES = ["Sandra", "Juan", "Luisa", "Samanta", "Karen", "Juliet", "José", "Carolina", "Leidy"];

/* fondo de noche con bokeh dorado */
export const Noche: React.FC<{tint?: string; seed?: number}> = ({tint = "#3A1E6A", seed = 1}) => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: `radial-gradient(120% 80% at 50% 40%, ${tint} 0%, ${NOCHE} 70%)`}}>
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 26}, (_, k) => {const x = random(`bx${seed}${k}`) * 1080, y = (random(`by${seed}${k}`) * 2100 - t * (10 + random(`bv${k}`) * 25)) % 2100;
          return <circle key={k} cx={x} cy={y < 0 ? y + 2100 : y} r={6 + random(`br${k}`) * 26} fill={k % 3 ? ORO : "#FF8AB8"} opacity={.06 + random(`bo${k}`) * .12} style={{filter: "blur(4px)"}} />;})}
      </svg>
    </AbsoluteFill>
  );
};
/* fuego artificial: partículas que salen en círculo y caen con gravedad */
export const Fuego: React.FC<{x: number; y: number; t0: number; col: string; n?: number; v?: number}> = ({x, y, t0, col, n = 44, v = 520}) => {
  const t = useT(), d = t - t0;
  if (d < 0 || d > 2.2) return null;
  const f = 1 - P(d, 1.2, 2.2);
  return (
    <g>
      {d < .25 && <circle cx={x} cy={y} r={lerp(10, 160, d / .25)} fill="#fff" opacity={(1 - d / .25) * .8} />}
      {Array.from({length: n}, (_, k) => {const a = k / n * Math.PI * 2 + random(`fa${t0}${k}`) * .2, vv = v * (.7 + random(`fv${t0}${k}`) * .5);
        const px = x + Math.cos(a) * vv * d * Math.exp(-d * .9), py = y + Math.sin(a) * vv * d * Math.exp(-d * .9) + 260 * d * d;
        return <circle key={k} cx={px} cy={py} r={7 * f + 2} fill={k % 4 ? col : "#fff"} opacity={f} style={{filter: glow(col, 10)}} />;})}
    </g>
  );
};
/* confeti que cae girando */
export const Confeti: React.FC<{t0: number; n?: number; seed?: string}> = ({t0, n = 90, seed = "c"}) => {
  const t = useT(), d = t - t0;
  if (d < 0) return null;
  return (
    <svg width={1080} height={1920} style={{position: "absolute"}}>
      {Array.from({length: n}, (_, k) => {const dd = d - random(`${seed}d${k}`) * 1.2; if (dd < 0) return null;
        const x = random(`${seed}x${k}`) * 1080 + Math.sin(dd * 2.5 + k) * 60, y = -60 + dd * (380 + random(`${seed}v${k}`) * 380);
        if (y > 1990) return null; const r = dd * 360 * (k % 2 ? 1 : -1) + k * 40;
        return <rect key={k} x={-12} y={-7} width={24} height={14} rx={3} fill={COLS[k % COLS.length]} transform={`translate(${x},${y}) rotate(${r}) scale(1,${Math.abs(Math.cos(dd * 6 + k)) + .1})`} />;})}
    </svg>
  );
};
export const Corona: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-120,60 L-140,-70 L-70,-10 L0,-100 L70,-10 L140,-70 L120,60Z" fill={ORO} stroke="#B8860B" strokeWidth={8} strokeLinejoin="round" style={{filter: glow(ORO, 24)}} />
    <rect x={-120} y={50} width={240} height={36} rx={8} fill={ORO2} stroke="#B8860B" strokeWidth={6} />
    {[-140, 0, 140].map((cx, k) => <circle key={k} cx={cx} cy={k === 1 ? -108 : -78} r={16} fill="#FF4F7A" stroke="#fff" strokeWidth={4} />)}
    {[-60, 0, 60].map((cx) => <circle key={cx} cx={cx} cy={68} r={9} fill="#4FE3FF" />)}
  </g>
);
export const Texto2027: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={300 * s} textAnchor="middle" fill={ORO} stroke="#FFF6D0" strokeWidth={6 * s}
    style={{filter: `${glow(ORO, 40)} drop-shadow(0 16px 20px rgba(0,0,0,.5))`}}>2027</text>
);

/* S0 · reloj que llega a las 12 → boom, fuegos y 2027 */
export const S0: React.FC = () => {
  const t = useT();
  const u = ease(P(t, .1, 1.9)), boom = 2.0;
  const ang = lerp(-50, 0, u);
  const sale = ease(P(t, boom, boom + .4));
  return (
    <AbsoluteFill>
      <Noche seed={1} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1100) scale(${lerp(1, .4, sale)})`} opacity={1 - sale}>
          <circle r={330} fill="rgba(255,255,255,.06)" stroke={ORO} strokeWidth={16} style={{filter: glow(ORO, 20)}} />
          {Array.from({length: 12}, (_, k) => {const a = k / 12 * Math.PI * 2; return <circle key={k} cx={Math.sin(a) * 280} cy={-Math.cos(a) * 280} r={k ? 10 : 20} fill={ORO2} />;})}
          <line x1={0} y1={0} x2={0} y2={-190} stroke="#fff" strokeWidth={22} strokeLinecap="round" />
          <line x1={0} y1={0} x2={Math.sin(ang * Math.PI / 180) * 260} y2={-Math.cos(ang * Math.PI / 180) * 260} stroke={ORO} strokeWidth={14} strokeLinecap="round" />
          <circle r={24} fill={ORO} />
        </g>
        <g transform={`translate(540,1200) scale(${sp(t, boom, 9, 170)})`}><Texto2027 x={0} y={0} /></g>
      </svg>
      <Estela capas={5} lag={.5} op={.6}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          <Fuego x={270} y={760} t0={boom} col="#FF5A8A" />
          <Fuego x={820} y={700} t0={boom + .3} col="#4FE3FF" />
          <Fuego x={540} y={1550} t0={boom + .6} col={ORO} />
          <Fuego x={200} y={1400} t0={boom + 1.2} col="#9B7BFF" />
          <Fuego x={880} y={1450} t0={boom + 1.5} col="#5BD46A" />
        </svg>
      </Estela>
    </AbsoluteFill>
  );
};
/* S1 · cajitas que vuelan (estela) y llegan a las casas con corazón */
export const S1: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const casas = [[200, 1500], [540, 1560], [880, 1500]];
  return (
    <AbsoluteFill>
      <Noche tint="#1E3A6A" seed={2} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {casas.map(([x, y], k) => <g key={k} transform={`translate(${x},${y}) scale(${sp(t, a + .1 + k * .15, 10)})`}>
          <path d="M-100,0 L0,-90 L100,0Z" fill="#FF6F4F" /><rect x={-80} y={0} width={160} height={130} fill="#F4E6D0" /><rect x={-24} y={50} width={48} height={80} fill="#8A5A3A" />
        </g>)}
        {casas.map(([x, y], k) => {const tl0 = .6 + k * .9 + 1.1; const s = sp(t, a + tl0, 8, 200);
          return s > .01 ? <g key={k} transform={`translate(${x},${y - 200}) scale(${s})`}><path d="M0,30 C-60,-10 -50,-70 0,-40 C50,-70 60,-10 0,30Z" fill="#FF4F7A" style={{filter: glow("#FF4F7A", 16)}} /></g> : null;})}
      </svg>
      <Estela capas={7} lag={.45} op={.7}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          {casas.map(([x, y], k) => {const d = lt - .6 - k * .9; if (d < 0 || d > 1.1) return null; const u = ease(d / 1.1);
            const px = lerp(540, x, u), py = lerp(800, y - 70, u) - Math.sin(u * Math.PI) * 260;
            return <g key={k} transform={`translate(${px},${py}) rotate(${u * 360})`}><rect x={-50} y={-40} width={100} height={80} rx={8} fill="#C8925A" stroke="#7A5030" strokeWidth={5} /><rect x={-8} y={-40} width={16} height={80} fill="#E8D0A0" /></g>;})}
        </svg>
      </Estela>
    </AbsoluteFill>
  );
};
/* S2 · compromiso, buena energía y ganas: se encienden al oírlas */
export const S2: React.FC<{a: number; b: number; tl: Timeline}> = ({a, b, tl}) => {
  const t = useT();
  const w = (re: RegExp) => tl.words.find((x) => x.t >= a - .1 && x.t < b && re.test(x.w))?.t ?? a;
  const items = [["💪", "compromiso", w(/compromiso/i), "#FF5A8A"], ["⚡", "buena energía", w(/energía/i), "#4FE3FF"], ["🔥", "ganas", w(/ganas/i), "#FFB03A"]] as const;
  return (
    <AbsoluteFill>
      <Noche tint="#5A1E4A" seed={3} />
      {items.map(([ico, txt, t0, col], k) => {const s = sp(t, t0 - .05, 8, 200);
        return <div key={k} style={{position: "absolute", left: 540, top: 820 + k * 300, translate: "-50% -50%", scale: String(s), rotate: `${(1 - s) * (k % 2 ? 12 : -12)}deg`,
          display: "flex", alignItems: "center", gap: 26, padding: "26px 56px", borderRadius: 999, background: "rgba(10,8,30,.7)", border: `6px solid ${col}`, boxShadow: `0 0 50px ${col}88`}}>
          <span style={{fontSize: 90}}>{ico}</span><span style={{fontFamily: FONT, fontWeight: 900, fontSize: 76, color: "#fff"}}>{txt}</span></div>;})}
    </AbsoluteFill>
  );
};
/* S3 · los 9 nombres: cada uno sale gigante en el centro con su fuego y vuela a su puesto */
const SLOTS = [[210, 860], [540, 860], [870, 860], [210, 1130], [540, 1130], [870, 1130], [185, 1400], [895, 1400], [540, 1430]];
export const Nombres: React.FC<{tl: Timeline; a: number; off?: number}> = ({tl, off = 3}) => {
  const t = useT();
  const ts = NOMBRES.map((_, i) => tl.ST[off + i]);
  return (
    <AbsoluteFill>
      <Noche tint="#3A1E6A" seed={4} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,640) scale(${.6 * sp(t, ts[0] - .2, 10)})`}><Corona x={0} y={0} /></g>
        {ts.map((t0, i) => <Fuego key={i} x={SLOTS[i][0]} y={SLOTS[i][1]} t0={t0 + .75} col={COLS[i]} n={24} v={260} />)}
      </svg>
      <Estela capas={6} lag={.4} op={.6}>
        <AbsoluteFill>
          {ts.map((t0, i) => {const s = sp(t, t0 - .05, 9, 220); if (s < .01) return null; const last = i === 8, big = last ? 2.1 : 1.8, u = ease(P(t, t0 + .4, t0 + .8));
            const fin = last ? 1.3 : 1;
            const x = lerp(540, SLOTS[i][0], u), y = lerp(1130, SLOTS[i][1], u), sc = s * lerp(big, fin, u) * (last ? 1 + .05 * Math.sin(t * 8) : 1);
            return <div key={i} style={{position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(sc), width: 300, height: 190, borderRadius: 32,
              background: `linear-gradient(160deg, ${COLS[i]} 0%, #1A1040 120%)`, border: `5px solid ${ORO2}`, boxShadow: `0 0 ${40 + (1 - u) * 60}px ${COLS[i]}`,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, zIndex: u < 1 ? 10 : 1}}>
              <span style={{fontSize: 44}}>⭐</span>
              <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff", textShadow: "0 4px 14px rgba(0,0,0,.5)"}}>{NOMBRES[i]}</span>
            </div>;})}
        </AbsoluteFill>
      </Estela>
      <Confeti t0={ts[8] + .1} n={70} seed="n" />
    </AbsoluteFill>
  );
};
/* S4 · la corona baja sobre «EQUIPO»: lo mejor de la empresa */
export const S4: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const baja = sp(t, a + .8, 9, 120);
  return (
    <AbsoluteFill>
      <Noche tint="#6A4A1E" seed={5} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 16}, (_, k) => {const an = k / 16 * Math.PI * 2 + lt * .4; return <path key={k} d={`M540,1200 L${540 + Math.cos(an) * 1400},${1200 + Math.sin(an) * 1400} L${540 + Math.cos(an + .12) * 1400},${1200 + Math.sin(an + .12) * 1400}Z`} fill={ORO} opacity={.07} />;})}
        <g transform={`translate(540,${lerp(300, 980, baja)}) rotate(${(1 - baja) * -25})`}><Corona x={0} y={0} s={1.3} /></g>
        <text x={540} y={1290} fontFamily={FONT} fontWeight={900} fontSize={190} textAnchor="middle" fill="#fff" opacity={P(lt, .1, .4)} style={{filter: glow(ORO, 30)}}>EQUIPO</text>
        {Array.from({length: 9}, (_, k) => {const s = sp(t, a + 1.6 + k * .12, 8, 200); const x = 140 + k * 100;
          return <text key={k} x={x} y={1450} fontSize={70 * s} textAnchor="middle">⭐</text>;})}
      </svg>
      <div style={{position: "absolute", left: 540, top: 1620, translate: "-50% -50%", scale: String(sp(t, a + 2.2, 10)), fontFamily: FONT, fontWeight: 900, fontSize: 52,
        color: NOCHE, background: ORO, padding: "16px 44px", borderRadius: 999, whiteSpace: "nowrap", boxShadow: `0 0 50px ${ORO}`}}>lo mejor de esta empresa</div>
    </AbsoluteFill>
  );
};
/* S5 · los 9 nombres forman un corazón: familia */
export const S5: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const late = 1 + .04 * Math.max(0, Math.sin(lt * 7));
  const heart = (u: number) => {const th = u * Math.PI * 2; return [16 * Math.sin(th) ** 3, -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th))];};
  return (
    <AbsoluteFill>
      <Noche tint="#6A1E3A" seed={6} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1100) scale(${late})`}>
          <path d={Array.from({length: 121}, (_, k) => {const [x, y] = heart(k / 120); return `${k ? "L" : "M"}${x * 18},${y * 18 - 20}`;}).join(" ") + "Z"}
            fill="rgba(255,79,122,.18)" stroke="#FF4F7A" strokeWidth={10} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(P(lt, .1, 1.6))} style={{filter: glow("#FF4F7A", 30)}} />
          <text y={20} fontFamily={FONT} fontWeight={900} fontSize={96} textAnchor="middle" fill="#fff" opacity={P(lt, 2, 2.4)} style={{filter: glow("#FF4F7A", 20)}}>familia</text>
        </g>
      </svg>
      {NOMBRES.map((n, i) => {const an = -Math.PI / 2 + i / 9 * Math.PI * 2; const s = sp(t, a + .3 + i * .15, 9, 200);
        return <div key={i} style={{position: "absolute", left: 540 + Math.cos(an) * 360, top: 1100 + Math.sin(an) * 540, translate: "-50% -50%", scale: String(s),
          fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", background: COLS[i], padding: "8px 24px", borderRadius: 999, whiteSpace: "nowrap", boxShadow: `0 0 24px ${COLS[i]}`}}>{n}</div>;})}
    </AbsoluteFill>
  );
};
/* S6 · 2027 gigante + salud, alegría, amor en casa */
export const S6: React.FC<{a: number; b: number; tl: Timeline}> = ({a, b, tl}) => {
  const t = useT();
  const w = (re: RegExp) => tl.words.find((x) => x.t >= a - .1 && x.t < b && re.test(x.w))?.t ?? a;
  const items = [["💚", "salud", w(/salud/i)], ["😄", "alegría", w(/alegría/i)], ["🏡", "amor en casa", w(/amor/i)]] as const;
  return (
    <AbsoluteFill>
      <Noche tint="#1E4A5A" seed={7} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,900) scale(${sp(t, a + .05, 9, 160)})`}><Texto2027 x={0} y={0} /></g>
        {Array.from({length: 18}, (_, k) => {const an = random(`sp${k}`) * Math.PI * 2, r = 300 + random(`sr${k}`) * 200, tw = Math.max(0, Math.sin(t * 5 + k * 1.7));
          return <text key={k} x={540 + Math.cos(an) * r} y={800 + Math.sin(an) * r * .6} fontSize={40 * tw + 10} textAnchor="middle" fill={ORO2} opacity={tw}>✦</text>;})}
      </svg>
      {items.map(([ico, txt, t0], k) => <div key={k} style={{position: "absolute", left: 540, top: 1200 + k * 170, translate: "-50% -50%", scale: String(sp(t, t0 - .05, 9, 200)),
        display: "flex", alignItems: "center", gap: 20, fontFamily: FONT, fontWeight: 900, fontSize: 62, color: "#fff", background: "rgba(10,8,30,.65)", border: `4px solid ${ORO}`,
        padding: "14px 44px", borderRadius: 999, whiteSpace: "nowrap"}}><span style={{fontSize: 64}}>{ico}</span>{txt}</div>)}
    </AbsoluteFill>
  );
};
/* S7 · final: ¡Feliz Año Nuevo! con fuegos, confeti y la firma del jefe */
export const S7: React.FC<{a: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Noche tint="#3A1E6A" seed={8} />
      <Estela capas={5} lag={.5} op={.6}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          {Array.from({length: 10}, (_, k) => <Fuego key={k} x={150 + random(`fx${k}`) * 780} y={600 + random(`fy${k}`) * 900} t0={a + .2 + k * .55} col={COLS[k % COLS.length]} />)}
        </svg>
      </Estela>
      <div style={{position: "absolute", left: 540, top: 1000, translate: "-50% -50%", scale: String(sp(t, a + .1, 9, 170)), textAlign: "center", fontFamily: FONT, fontWeight: 900,
        fontSize: 150, lineHeight: 1, color: ORO, textShadow: `0 0 50px ${ORO}, 0 14px 24px rgba(0,0,0,.6)`, rotate: `${Math.sin(lt * 2) * 2}deg`}}>¡Feliz<br />Año Nuevo!</div>
      <svg width={1080} height={1920} style={{position: "absolute"}}><g transform={`translate(540,700) scale(${.7 * sp(t, a + .4, 10)})`}><Corona x={0} y={0} /></g></svg>
      <div style={{position: "absolute", left: 540, top: 1400, translate: "-50% -50%", opacity: P(lt, 1.2, 1.7), textAlign: "center", fontFamily: FONT, whiteSpace: "nowrap"}}>
        <div style={{fontWeight: 700, fontSize: 46, color: "#fff"}}>Con cariño, de su jefe 🥂</div>
        <div style={{fontWeight: 900, fontSize: 56, color: ORO2, marginTop: 14, letterSpacing: 1}}>COMERCIALIZADORA DEL REY</div>
      </div>
      <Confeti t0={a + .2} n={110} seed="f" />
    </AbsoluteFill>
  );
};

export const FelizAno2027: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const lista = [
    {from: 0, to: ST[1], el: <S0 />, dir: "zoom" as const},
    {from: ST[1], to: ST[2], el: <S1 a={ST[1]} b={ST[2]} />, dir: "up" as const},
    {from: ST[2], to: ST[3], el: <S2 a={ST[2]} b={ST[3]} tl={tl} />, dir: "left" as const},
    {from: ST[3], to: ST[12], el: <Nombres tl={tl} a={ST[3]} />, dir: "zoom" as const},
    {from: ST[12], to: ST[13], el: <S4 a={ST[12]} b={ST[13]} />, dir: "up" as const},
    {from: ST[13], to: ST[14], el: <S5 a={ST[13]} b={ST[14]} />, dir: "zoom" as const},
    {from: ST[14], to: ST[15], el: <S6 a={ST[14]} b={ST[15]} tl={tl} />, dir: "left" as const},
    {from: ST[15], to: end + 3, el: <S7 a={ST[15]} />, dir: "zoom" as const},
  ];
  return (
    <AbsoluteFill style={{background: NOCHE}}>
      <Camara tl={tl} temblores={[2.0, ST[11]]}>
        <Escenas lista={lista} />
      </Camara>
      <Vineta />
      <Grano op={.05} />
      <Subtitulos tl={tl} col={ORO} />
      {/* barra dorada de avance */}
      <div style={{position: "absolute", left: 0, top: 0, height: 10, width: `${clamp01(useT() / end) * 100}%`, background: ORO, boxShadow: `0 0 20px ${ORO}`}} />
    </AbsoluteFill>
  );
};
