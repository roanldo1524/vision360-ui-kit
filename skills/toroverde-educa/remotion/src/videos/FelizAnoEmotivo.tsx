/* feliz-2027-emotivo · Comercializadora del Rey · versión emotiva con mentalidad y agradecimiento.
   22 líneas: 0 reloj · 1 tormenta · 2 cajitas · 3 compromiso · 4-12 nombres · 13 corona · 14 familia · 15 bombillo · 16 semilla→árbol
   17 escalera al amanecer · 18 caer y levantarse + cima · 19 2027 deseos · 20 GRACIAS · 21 final. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {Camara, Escenas, Estela, Grano, P, Subtitulos, Timeline, Vineta, clamp01, ease, glow, lerp, sp, useT, FONT} from "../kit";
import {COLS, NOCHE, Noche, Nombres, ORO, ORO2, S0, S1, S2, S4, S5, S6, S7} from "./FelizAno";

/* 1 · tormenta: lluvia y rayos, pero una lucecita nunca se apaga */
const Tormenta: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const rayo = [1.2, 3.4].some((r) => lt > r && lt < r + .12);
  const luz = .6 + .4 * ease(P(lt, L * .6, L)) + .05 * Math.sin(t * 9);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: "linear-gradient(180deg, #0A1024 0%, #1A2440 100%)"}} />
      {rayo && <AbsoluteFill style={{background: "rgba(200,220,255,.35)"}} />}
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {[0, 1, 2].map((k) => <ellipse key={k} cx={((lt * (20 + k * 10) + k * 400) % 1500) - 200} cy={560 + k * 90} rx={420} ry={110} fill="#2A3350" opacity={.8} />)}
        {rayo && <path d="M620,520 L560,760 L640,760 L540,1040" stroke="#EAF2FF" strokeWidth={14} fill="none" style={{filter: glow("#BFD8FF", 30)}} />}
        {Array.from({length: 70}, (_, k) => {const y = (lt * 1700 + random(`rl${k}`) * 1920) % 1920; const x = random(`rx${k}`) * 1200 - y * .12;
          return <line key={k} x1={x} y1={y} x2={x + 8} y2={y + 60} stroke="#9FB8E0" strokeWidth={3} opacity={.45} />;})}
        <g transform="translate(540,1350)">
          <circle r={260 * luz} fill={ORO} opacity={.12} style={{filter: "blur(30px)"}} />
          <circle r={130 * luz} fill={ORO} opacity={.25} style={{filter: "blur(16px)"}} />
          <rect x={-46} y={0} width={92} height={150} rx={14} fill="#F4E6D0" />
          <path d={`M0,-100 C40,-40 34,-10 0,0 C-34,-10 -40,-40 0,-100Z`} fill={ORO} transform={`scale(${1 + .08 * Math.sin(t * 11)},${1 + .1 * Math.sin(t * 7)})`} style={{filter: glow(ORO, 30)}} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
/* 15 · bombillo que se enciende */
const Bombillo: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const on = ease(P(lt, .9, 1.3));
  return (
    <AbsoluteFill>
      <Noche tint={on > .5 ? "#5A4A1E" : "#1A1A3A"} seed={15} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 14}, (_, k) => {const an = k / 14 * Math.PI * 2; return <line key={k} x1={540 + Math.cos(an) * 300} y1={1000 + Math.sin(an) * 300} x2={540 + Math.cos(an) * (300 + 150 * on)} y2={1000 + Math.sin(an) * (300 + 150 * on)} stroke={ORO} strokeWidth={14} strokeLinecap="round" opacity={on} />;})}
        <g transform={`translate(540,1000) scale(${sp(t, a + .05, 10)})`}>
          <circle r={200} fill={on > .2 ? ORO2 : "#3A3A50"} stroke="#fff" strokeWidth={8} style={{filter: on > .2 ? glow(ORO, 60 * on) : undefined}} />
          <path d="M-60,40 Q0,-60 60,40" stroke={on > .2 ? "#B8860B" : "#6A6A80"} strokeWidth={10} fill="none" />
          <rect x={-80} y={180} width={160} height={110} rx={20} fill="#9AA3B5" /><path d="M-80,215 L80,215 M-80,250 L80,250" stroke="#6A7280" strokeWidth={8} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
/* 16 · semilla que se vuelve árbol: todo empieza en la mente */
const Arbol: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const g = ease(P(lt, .4, L * .85));
  const ramas: [number, number, number, number, number][] = [[540, 1500, 540, 1000, 0], [540, 1200, 360, 1000, .25], [540, 1150, 740, 940, .3], [540, 1050, 420, 840, .45], [540, 1020, 680, 800, .5], [540, 1000, 540, 760, .55]];
  return (
    <AbsoluteFill>
      <Noche tint="#1E4A3A" seed={16} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1500} width={1080} height={420} fill="#3B2616" />
        <ellipse cx={540} cy={1510} rx={30} ry={20} fill="#C8925A" opacity={1 - P(g, 0, .1)} />
        {ramas.map(([x1, y1, x2, y2, d], k) => {const u = clamp01((g - d) / .35);
          return <path key={k} d={`M${x1},${y1} L${lerp(x1, x2, u)},${lerp(y1, y2, u)}`} stroke="#8A5A3A" strokeWidth={k ? 22 : 40} strokeLinecap="round" />;})}
        {Array.from({length: 28}, (_, k) => {const an = random(`ho${k}`) * Math.PI * 2, r = random(`hr${k}`) * 260; const s = clamp01((g - .55 - k * .012) * 4);
          return <circle key={k} cx={540 + Math.cos(an) * r} cy={880 + Math.sin(an) * r * .7} r={46 * s} fill={k % 5 ? "#5BD46A" : ORO} opacity={.9} />;})}
      </svg>
      <div style={{position: "absolute", left: 540, top: 1700, translate: "-50% -50%", scale: String(sp(t, a + .6, 10)), fontFamily: FONT, fontWeight: 900, fontSize: 50,
        color: NOCHE, background: ORO, padding: "14px 44px", borderRadius: 999, whiteSpace: "nowrap"}}>creer → construir</div>
    </AbsoluteFill>
  );
};
/* 17 · escalera al amanecer: mejores que ayer (la estrella sube escalón por escalón) */
const Escalera: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const sol = ease(P(lt, 0, L));
  const paso = Math.min(6, lt / (L * .85) * 6), i = Math.floor(paso), f = paso - i;
  const px = 160 + i * 130 + f * 130, py = 1600 - i * 120 - Math.sin(f * Math.PI) * 90 - (f > .5 ? 120 * (f - .5) * 2 : 0);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${NOCHE} 0%, #4A2A5A ${lerp(60, 30, sol)}%, #FF8A5A 100%)`}} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <circle cx={800} cy={lerp(1500, 820, sol)} r={170} fill="#FFD27A" style={{filter: glow("#FFB04A", 60)}} />
        {Array.from({length: 7}, (_, k) => <rect key={k} x={100 + k * 130} y={1660 - k * 120} width={140} height={260 + k * 120} fill={k <= i ? "#F4E6D0" : "#8A7A90"} stroke="#5A4A60" strokeWidth={4} />)}
      </svg>
      <Estela capas={5} lag={.5} op={.6}>
        <svg width={1080} height={1920} style={{position: "absolute"}}><text x={px + 20} y={py - 30} fontSize={110} textAnchor="middle" style={{filter: glow(ORO, 20)}}>⭐</text></svg>
      </Estela>
      <div style={{position: "absolute", left: 300, top: 760, translate: "-50% -50%", scale: String(sp(t, a + 1, 10)), fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "#fff",
        background: "rgba(10,8,30,.6)", border: `4px solid ${ORO}`, padding: "12px 36px", borderRadius: 999, whiteSpace: "nowrap"}}>hoy &gt; ayer</div>
    </AbsoluteFill>
  );
};
/* 18 · caer y levantarse más fuerte → cima con la bandera y las 9 estrellas */
const Cima: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const d = lt - .2, caeY = d < .6 ? 700 + 1500 * d * d : 1240;
  const sube = ease(P(lt, 1.3, 2.2)), grande = 1 + .6 * sube;
  const monte = ease(P(lt, L * .5, L * .75));
  const y = lerp(caeY, 820, sube);
  return (
    <AbsoluteFill>
      <Noche tint="#3A1E6A" seed={18} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <path d={`M-100,1920 L540,${lerp(1920, 900, monte)} L1180,1920Z`} fill="#2A2050" stroke={ORO} strokeWidth={6} opacity={monte} />
        <path d={`M540,${lerp(1920, 900, monte)} l0,-180 l130,50 l-130,50`} fill="#FF4F7A" stroke="#fff" strokeWidth={5} opacity={P(lt, L * .7, L * .8)} />
        {Array.from({length: 9}, (_, k) => {const s = sp(t, a + L * .72 + k * .08, 8, 200); const x = 540 + (k - 4) * 80;
          return <text key={k} x={x} y={lerp(1920, 900, monte) + 90 + Math.abs(k - 4) * 60} fontSize={60 * s} textAnchor="middle" fill={COLS[k]}>★</text>;})}
        {d > .55 && d < .9 && <ellipse cx={540} cy={1290} rx={200 * (d - .55) * 4} ry={30} fill="none" stroke="#fff" strokeWidth={6} opacity={1 - (d - .55) * 3} />}
      </svg>
      {monte < .5 && <Estela capas={6} lag={.5} op={.6}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          <text x={540} y={y} fontSize={140 * grande} textAnchor="middle" opacity={1 - monte * 2} style={{filter: glow(ORO, 20 + 30 * sube)}}>⭐</text>
        </svg>
      </Estela>}
      <div style={{position: "absolute", left: 540, top: 1700, translate: "-50% -50%", scale: String(sp(t, a + L * .6, 10)), fontFamily: FONT, fontWeight: 900, fontSize: 52,
        color: NOCHE, background: ORO, padding: "14px 44px", borderRadius: 999, whiteSpace: "nowrap", boxShadow: `0 0 40px ${ORO}`}}>juntos, nadie nos para</div>
    </AbsoluteFill>
  );
};
/* 20 · GRACIAS gigante, letra por letra, con chispas que suben */
const Gracias: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const letras = "GRACIAS".split("");
  return (
    <AbsoluteFill>
      <Noche tint="#6A1E3A" seed={20} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 40}, (_, k) => {const y = 1700 - ((lt * (120 + random(`cy${k}`) * 160) + random(`cz${k}`) * 900) % 1300); return <circle key={k} cx={random(`cx${k}`) * 1080} cy={y} r={4 + random(`cr${k}`) * 6} fill={ORO2} opacity={.7} style={{filter: glow(ORO, 8)}} />;})}
        <path d="M540,1420 C380,1300 330,1160 430,1110 C490,1080 530,1120 540,1150 C550,1120 590,1080 650,1110 C750,1160 700,1300 540,1420Z" fill="#FF4F7A" transform={`translate(540,1260) scale(${sp(t, a + 1.4, 9) * (1 + .05 * Math.max(0, Math.sin(lt * 7)))}) translate(-540,-1260)`} style={{filter: glow("#FF4F7A", 30)}} />
      </svg>
      <div style={{position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center"}}>
        {letras.map((l, k) => {const s = sp(t, a + .1 + k * .1, 8, 220); return <span key={k} style={{display: "inline-block", scale: String(s), translate: `0 ${(1 - s) * -80}px`,
          fontFamily: FONT, fontWeight: 900, fontSize: 170, color: ORO, textShadow: `0 0 40px ${ORO}, 0 10px 20px rgba(0,0,0,.5)`}}>{l}</span>;})}
      </div>
    </AbsoluteFill>
  );
};

export const FelizAnoEmotivo: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const seg = (i: number, el: React.ReactNode, dir: "up" | "left" | "zoom", to?: number) => ({from: i ? ST[i] : 0, to: to ?? ST[i + 1], el, dir});
  const lista = [
    seg(0, <S0 />, "zoom"),
    seg(1, <Tormenta a={ST[1]} b={ST[2]} />, "up"),
    seg(2, <S1 a={ST[2]} b={ST[3]} />, "zoom"),
    seg(3, <S2 a={ST[3]} b={ST[4]} tl={tl} />, "left"),
    seg(4, <Nombres tl={tl} a={ST[4]} off={4} />, "zoom", ST[13]),
    seg(13, <S4 a={ST[13]} b={ST[14]} />, "up"),
    seg(14, <S5 a={ST[14]} b={ST[15]} />, "zoom"),
    seg(15, <Bombillo a={ST[15]} b={ST[16]} />, "zoom"),
    seg(16, <Arbol a={ST[16]} b={ST[17]} />, "up"),
    seg(17, <Escalera a={ST[17]} b={ST[18]} />, "left"),
    seg(18, <Cima a={ST[18]} b={ST[19]} />, "up"),
    seg(19, <S6 a={ST[19]} b={ST[20]} tl={tl} />, "zoom"),
    seg(20, <Gracias a={ST[20]} b={ST[21]} />, "zoom"),
    seg(21, <S7 a={ST[21]} />, "zoom", end + 3),
  ];
  const t = useT();
  return (
    <AbsoluteFill style={{background: NOCHE}}>
      <Camara tl={tl} temblores={[2.0, ST[12], ST[18] + .75]}>
        <Escenas lista={lista} />
      </Camara>
      <Vineta />
      <Grano op={.05} />
      <Subtitulos tl={tl} col={ORO} />
      <div style={{position: "absolute", left: 0, top: 0, height: 10, width: `${clamp01(t / end) * 100}%`, background: ORO, boxShadow: `0 0 20px ${ORO}`}} />
    </AbsoluteFill>
  );
};

