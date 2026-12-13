/* 2026-12-13-1 · «La sigatoka negra» — enfermedad + solución.
   Datos reales: hongo Pseudocercospora fijiensis (sigatoka negra) en hojas de plátano y banano.
   El nombre «sigatoka» viene del valle de Sigatoka, en Fiyi, donde se describió la sigatoka amarilla hacia 1912-1913.
   Síntomas: pizcas y rayitas pequeñas → rayas y manchas negras → la hoja se seca (necrosis).
   Esporas: por viento y salpique de agua; la favorece la humedad y el agua sobre la hoja.
   Menos área de hoja sana → racimo que llena menos y maduración prematura de la fruta.
   Manejo: deshoje / cirugía sanitaria frecuente, drenajes, distancia de siembra y aireación, control de malezas, nutrición balanceada, asesoría. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {AvisoSeguir, Camara, Chip, COL, Escenas, Estela, Firma, Fondo, Grano, Numero, P, Pare, Progreso, Puntos, Seguir, Subtitulos, Timeline, Vineta, clamp01, ease, glow, lerp, sp, useT, FONT} from "../kit";

const HV = "#4FB35A", HV2 = "#2A7A38", SECA = "#8A6A3A", NEGRA = "#1E1712", TALLO = "#8DBF5A", TIERRA = "#3B2616";
const mix = (a: string, b: string, x: number) => {const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * clamp01(x)).toString(16).padStart(2, "0")).join("");};

/* hoja de plátano: base en (0,0), largo L hacia +x. raya 0..1 = rayitas, mancha 0..1 = manchas negras, seca 0..1 */
const Hoja: React.FC<{L?: number; W?: number; raya?: number; mancha?: number; seca?: number; seed: string; corte?: number}> = ({L = 420, W = 110, raya = 0, mancha = 0, seca = 0, seed, corte = 1}) => {
  const Lc = L * corte;
  return (
    <g>
      <clipPath id={`c${seed}`}><rect x={-10} y={-W - 20} width={Lc + 10} height={W * 2 + 40} /></clipPath>
      <g clipPath={`url(#c${seed})`}>
        <path d={`M0,0 C${L * .15},${-W} ${L * .8},${-W} ${L},0 C${L * .8},${W} ${L * .15},${W} 0,0Z`} fill={mix(HV, SECA, seca)} stroke={mix(HV2, "#5A4020", seca)} strokeWidth={4} />
        {Array.from({length: 14}, (_, k) => {const x = L * (.08 + k * .065); return <path key={k} d={`M${x},0 l${W * .35},${-W * .62} M${x},0 l${W * .35},${W * .62}`} stroke="#BFE8B0" strokeWidth={2} opacity={.35} />;})}
        {Array.from({length: 26}, (_, k) => {const u = random(`${seed}r${k}`), v = random(`${seed}v${k}`) - .5; const x = L * (.15 + u * .75), y = v * W * 1.1;
          const show = clamp01(raya * 2.2 - k * .05); const m = clamp01(mancha * 2 - k * .04);
          return show > 0 ? <g key={k}>
            <path d={`M${x},${y} l${14 + 18 * show},${-y * .12 - 8}`} stroke={mix("#6A5A20", NEGRA, m)} strokeWidth={5 + m * 6} strokeLinecap="round" opacity={show} />
            {m > 0 && <ellipse cx={x + 12} cy={y - 4} rx={16 * m} ry={9 * m} fill={NEGRA} transform={`rotate(-25,${x + 12},${y - 4})`} />}
            {m > .6 && <ellipse cx={x + 12} cy={y - 4} rx={6 * (m - .6) * 2.5} ry={3.5 * (m - .6) * 2.5} fill="#B8A890" transform={`rotate(-25,${x + 12},${y - 4})`} />}
          </g> : null;})}
        <path d={`M0,0 L${L},0`} stroke={mix("#E8F2C8", "#C8A870", seca)} strokeWidth={8} />
      </g>
    </g>
  );
};
/* mata de plátano: seudotallo + hojas; enf 0..1, sanas = cuántas hojas siguen verdes, racimo 0..1 (tamaño), maduro 0..1 */
const Mata: React.FC<{x: number; y: number; s?: number; t: number; enf?: number; racimo?: number; maduro?: number; seed: string}> = ({x, y, s = 1, t, enf = 0, racimo = 0, maduro = 0, seed}) => {
  const angs = [-150, -115, -70, -35, -5, -175];
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-34,0 L-26,-420 L26,-420 L34,0Z" fill={TALLO} stroke="#5A8A34" strokeWidth={4} />
      <path d="M-14,-10 L-10,-410 M12,-10 L10,-410" stroke="#6E9E44" strokeWidth={3} opacity={.6} />
      {angs.map((a, k) => {const e = clamp01(enf * 1.6 - (angs.length - 1 - k) * .18);
        return <g key={k} transform={`translate(0,-410) rotate(${a + Math.sin(t * 1.1 + k) * 2.5})`}>
          <Hoja L={300} W={80} raya={e} mancha={clamp01(e * 1.4 - .3)} seca={clamp01(e * 1.6 - .9)} seed={`${seed}${k}`} />
        </g>;})}
      {racimo > 0 && <g transform={`translate(30,-380) scale(${racimo})`}>
        <path d="M0,0 C40,40 50,120 40,240" stroke="#6E8E3A" strokeWidth={10} fill="none" />
        {Array.from({length: 4}, (_, r) => Array.from({length: 4}, (_, c) => <path key={`${r}${c}`} d={`M${20 + c * 14},${60 + r * 42} c18,-10 40,-30 46,-64`} stroke={mix("#7EC24A", "#F2D24A", maduro)} strokeWidth={16} strokeLinecap="round" fill="none" />))}
        <path d="M40,240 c-18,10 -24,50 0,74 c24,-24 18,-64 0,-74Z" fill="#7A2A4A" />
      </g>}
    </g>
  );
};
const Espora: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 9}) => (
  <g transform={`translate(${x},${y})`}><ellipse rx={r * 2.4} ry={r * .8} fill="#E8E0C8" stroke="#8A8070" strokeWidth={2} />{[-1, 0, 1].map((k) => <line key={k} x1={k * r * .8} y1={-r * .7} x2={k * r * .8} y2={r * .7} stroke="#8A8070" strokeWidth={1.5} />)}</g>
);

/* S0 · hoja con rayitas negras; ¿quemadura de sol? se tacha */
const S0: React.FC = () => {
  const t = useT();
  const tacha = sp(t, 2.9, 9);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={131} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(60,1250) rotate(-8) scale(${2.2 * sp(t, .05, 11)})`}><Hoja L={440} W={120} raya={P(t, .2, 2)} mancha={P(t, 1.5, 3.5) * .6} seed="h0" /></g>
        <g transform={`translate(830,800) scale(${sp(t, 1.2, 9)})`}>
          <circle r={70} fill={COL.ambar} style={{filter: glow(COL.ambar, 30)}} />
          {Array.from({length: 10}, (_, k) => {const a = k / 10 * Math.PI * 2 + t; return <line key={k} x1={Math.cos(a) * 95} y1={Math.sin(a) * 95} x2={Math.cos(a) * 130} y2={Math.sin(a) * 130} stroke={COL.ambar} strokeWidth={12} strokeLinecap="round" />;})}
          <text y={210} fontFamily={FONT} fontWeight={900} fontSize={50} fill="#fff" textAnchor="middle">¿el sol?</text>
          <g opacity={tacha}><path d="M-150,-150 L150,170 M150,-150 L-150,170" stroke={COL.rojo} strokeWidth={28} strokeLinecap="round" /></g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
/* S1 · lupa sobre la mancha: el hongo, «sigatoka negra» */
const S1: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const z = sp(t, a + .1, 12, 90);
  return (
    <AbsoluteFill>
      <Fondo tint="#5A3A8A" seed={132} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1180) scale(${lerp(1, 1.25, z)})`}>
          <circle r={330} fill={HV} stroke="#fff" strokeWidth={18} />
          <clipPath id="lupa1"><circle r={320} /></clipPath>
          <g clipPath="url(#lupa1)">
            {Array.from({length: 8}, (_, k) => <path key={k} d={`M${-400 + k * 110},400 L${-100 + k * 110},-400`} stroke="#BFE8B0" strokeWidth={4} opacity={.3} />)}
            <ellipse rx={200} ry={110} fill={NEGRA} transform="rotate(-25)" />
            <ellipse rx={80} ry={44} fill="#B8A890" transform="rotate(-25)" />
            {Array.from({length: 22}, (_, k) => {const an = k / 22 * Math.PI * 2, r0 = 120 + random(`hf${k}`) * 60, g = ease(P(lt, .3 + k * .03, 1.4 + k * .03));
              return <path key={k} d={`M${Math.cos(an) * r0},${Math.sin(an) * r0 * .6} q${Math.cos(an + 1) * 40 * g},${Math.sin(an + 1) * 40 * g} ${Math.cos(an) * 90 * g},${Math.sin(an) * 70 * g}`} stroke="#2E2620" strokeWidth={6} fill="none" strokeLinecap="round" />;})}
          </g>
          <line x1={240} y1={240} x2={420} y2={420} stroke="#fff" strokeWidth={46} strokeLinecap="round" />
        </g>
      </svg>
      <Chip x={540} y={700} t0={a + .3} txt="hongo" col={COL.violeta} size={60} />
      <Chip x={540} y={1650} t0={a + .9} txt="SIGATOKA NEGRA" col={COL.rojo} size={56} />
    </AbsoluteFill>
  );
};
/* S2 · el nombre viene de Fiyi: globo que gira, arco hasta Colombia con un punto que vuela (estela) */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const u = ease(P(lt, .6, L * .85));
  const arc = (v: number) => [lerp(820, 300, v), 1150 - Math.sin(v * Math.PI) * 420];
  const [px, py] = arc(u);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: "radial-gradient(circle at 50% 55%, #10305A 0%, #050A1E 70%)"}} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <circle cx={540} cy={1200} r={420} fill="#14508A" stroke="#4FE3FF" strokeWidth={6} style={{filter: glow("#4FE3FF", 30)}} />
        <clipPath id="glob"><circle cx={540} cy={1200} r={420} /></clipPath>
        <g clipPath="url(#glob)">
          {[0, 1].map((k) => {const off = ((lt * 30 + k * 900) % 1800) - 900;
            return <g key={k} transform={`translate(${off},0)`}>
              <path d="M220,1000 C300,950 380,1030 340,1120 C320,1200 260,1330 300,1420 C240,1400 200,1250 210,1150 C190,1080 180,1030 220,1000Z" fill="#3FA45B" />
              <path d="M700,930 C800,900 900,960 880,1060 C860,1130 760,1120 720,1060 C690,1010 660,960 700,930Z" fill="#3FA45B" />
            </g>;})}
        </g>
        <path d={`M820,1150 Q560,${1150 - 840} 300,1150`} stroke="#fff" strokeWidth={6} strokeDasharray="18 16" fill="none" opacity={.7} />
        <circle cx={820} cy={1150} r={20} fill={COL.ambar} /><circle cx={300} cy={1150} r={20} fill={COL.ambar} />
      </svg>
      <Estela capas={8} lag={.5}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          {u > 0 && u < 1 && <g transform={`translate(${px},${py})`}><circle r={26} fill={NEGRA} stroke="#fff" strokeWidth={6} /></g>}
        </svg>
      </Estela>
      <Chip x={820} y={1230} t0={a + .2} txt="Fiyi" col={COL.ambar} size={46} />
      <Chip x={300} y={1230} t0={a + L * .7} txt="Colombia" col={COL.ambar} size={46} />
      <Chip x={540} y={1700} t0={a + .5} txt="(mapa simplificado)" col="#9AA3B5" size={30} />
    </AbsoluteFill>
  );
};
/* S3 · las 3 etapas: rayitas → manchas negras → hoja seca */
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const et = [P(lt, .2, L * .3), P(lt, L * .3, L * .6), P(lt, L * .6, L * .9)];
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={133} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {[0, 1, 2].map((k) => <g key={k} transform={`translate(90,${820 + k * 330}) scale(${sp(t, a + k * L * .3, 11)})`}>
          <Hoja L={900} W={120} raya={k === 0 ? et[0] : 1} mancha={k === 0 ? 0 : k === 1 ? et[1] : 1} seca={k === 2 ? et[2] : 0} seed={`e${k}`} />
        </g>)}
      </svg>
      <Chip x={250} y={680} t0={a + .2} txt="1 · rayitas" col="#C8B060" size={38} />
      <Chip x={290} y={1010} t0={a + L * .3} txt="2 · manchas negras" col={COL.rojo} size={38} />
      <Chip x={250} y={1340} t0={a + L * .6} txt="3 · se seca" col="#C8A070" size={38} />
    </AbsoluteFill>
  );
};
/* S4 · esporas que vuelan con el viento y la lluvia (estela = movimiento real) */
const S4: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <Fondo tint="#5A7AB0" seed={134} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 40}, (_, k) => {const y = (lt * 1500 + random(`ll${k}`) * 1920) % 1920; const x = random(`lx${k}`) * 1300 - y * .25;
          return <line key={k} x1={x} y1={y} x2={x + 14} y2={y + 56} stroke="#BFE6FF" strokeWidth={4} opacity={.5} />;})}
        <rect y={1560} width={1080} height={360} fill={TIERRA} />
        <Mata x={220} y={1570} s={.95} t={t} enf={.8} seed="s4a" />
        <Mata x={820} y={1570} s={.95} t={t} enf={P(lt, 1.5, 4)} seed="s4b" />
        {[0, 1, 2].map((k) => <path key={k} d={`M${-100 + ((lt * 500 + k * 400) % 1300)},${900 + k * 110} q60,-40 120,0 t120,0`} stroke="#fff" strokeWidth={8} fill="none" opacity={.5} strokeLinecap="round" />)}
      </svg>
      <Estela capas={7} lag={.45} op={.75}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          {Array.from({length: 22}, (_, k) => {const t0 = .2 + random(`st${k}`) * 2.6, d = lt - t0; if (d < 0) return null; const u = (d * .55) % 1;
            const x = lerp(280, 900, u) + Math.sin(d * 3 + k) * 30, y = 1150 - Math.sin(u * Math.PI) * (300 + random(`sy${k}`) * 200) + (random(`sz${k}`) - .5) * 160;
            return <Espora key={k} x={x} y={y} r={8} />;})}
        </svg>
      </Estela>
      <Chip x={540} y={660} t0={a + .3} txt="viento + lluvia + humedad" col={COL.cyan} size={42} />
    </AbsoluteFill>
  );
};
/* S5 · menos hojas sanas: el racimo llena menos y se madura antes */
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const enf = ease(P(lt, .2, L * .5)), mad = ease(P(lt, L * .6, L * .95));
  const sanas = Math.round(lerp(6, 2, enf));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={135} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1600} width={1080} height={320} fill={TIERRA} />
        <Mata x={420} y={1610} s={1.45} t={t} enf={enf} racimo={lerp(1, .7, enf)} maduro={mad} seed="s5" />
        <text x={880} y={960} fontFamily={FONT} fontWeight={900} fontSize={170} fill="#fff" textAnchor="middle" style={{filter: glow(COL.verde, 20)}}>{sanas}</text>
        <text x={880} y={1020} fontFamily={FONT} fontWeight={800} fontSize={36} fill="#fff" textAnchor="middle">hojas sanas</text>
      </svg>
      {mad > .2 && <Chip x={540} y={660} t0={a + L * .62} txt="se madura antes de tiempo" col={COL.ambar} size={42} />}
      <Chip x={850} y={1720} t0={a + .2} txt="(dibujo)" col="#9AA3B5" size={28} />
    </AbsoluteFill>
  );
};
/* S6 · 1) revisar y cortar la parte enferma: el machete baja con estela y la punta cae */
const S6: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const golpe = 1.4, sw = ease(P(lt, golpe - .3, golpe)), cae = Math.max(0, lt - golpe);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={136} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform="translate(60,1150)"><Hoja L={940} W={150} raya={1} mancha={1} seed="c6" corte={lt < golpe ? 1 : .55} /></g>
        {lt >= golpe && <g transform={`translate(${60 + 940 * .55 + cae * 60},${1150 + 9.8 * 160 * cae * cae}) rotate(${cae * 90},0,0)`} opacity={1 - P(cae, .7, 1)}>
          <g transform={`translate(${-940 * .55},0)`}><clipPath id="punta"><rect x={940 * .55} y={-200} width={500} height={400} /></clipPath><g clipPath="url(#punta)"><Hoja L={940} W={150} raya={1} mancha={1} seed="c6" /></g></g>
        </g>}
      </svg>
      <Estela capas={6} lag={.6} op={.6}>
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          <g transform={`translate(${60 + 940 * .55},900) rotate(${lerp(-70, 20, sw)},0,260)`} opacity={1 - P(lt, L * .7, L * .8)}>
            <path d="M-14,-80 L14,-80 L14,40 L-14,40Z" fill="#5A3A1E" />
            <path d="M-16,40 C-30,180 -10,280 30,340 C30,240 30,140 16,40Z" fill="#D8E0E8" stroke="#8A98A8" strokeWidth={4} />
          </g>
        </svg>
      </Estela>
      <Chip x={540} y={700} t0={a + .3} txt="revise seguido" col={COL.cyan} size={46} />
      <Chip x={540} y={1550} t0={a + golpe + .2} txt="corte la parte enferma" col={COL.verde} size={42} />
    </AbsoluteFill>
  );
};
/* S7 · 2) drenajes + distancia: el agua corre por la zanja y el viento pasa entre las matas */
const S7: React.FC<{a: number; b: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const sep = ease(P(lt, .3, 1.6));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={137} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1480} width={1080} height={440} fill={TIERRA} />
        <path d="M0,1600 L1080,1640 L1080,1700 L0,1660Z" fill="#2A5A8A" />
        {Array.from({length: 12}, (_, k) => {const x = ((lt * 260 + k * 100) % 1200) - 60; return <line key={k} x1={x} y1={1630 + x * .037} x2={x + 40} y2={1631 + x * .037} stroke="#BFE6FF" strokeWidth={6} strokeLinecap="round" />;})}
        {[-1, 0, 1].map((k) => <Mata key={k} x={540 + k * lerp(160, 340, sep)} y={1490} s={.7} t={t + k} seed={`d${k}`} />)}
        {[0, 1, 2, 3].map((k) => {const x = ((lt * 520 + k * 300) % 1300) - 120; return <path key={k} d={`M${x},${1050 + k * 70} q50,-30 100,0 t100,0`} stroke="#fff" strokeWidth={8} fill="none" opacity={.55 * sep} strokeLinecap="round" />;})}
      </svg>
      <Chip x={540} y={700} t0={a + .3} txt="drenajes" col={COL.cyan} size={46} />
      <Chip x={540} y={830} t0={a + 1.2} txt="distancia: que corra el aire" col={COL.violeta} size={40} />
    </AbsoluteFill>
  );
};
/* S8 · 3) maleza controlada + nutrición + asesoría */
const S8: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const baja = ease(P(lt, .3, 1.3));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={138} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1480} width={1080} height={440} fill={TIERRA} />
        <Mata x={540} y={1490} s={1.1} t={t} racimo={1} seed="n8" />
        {Array.from({length: 14}, (_, k) => {const x = 60 + k * 72 + (k > 5 && k < 9 ? 300 : 0) * 0; const h = (80 + random(`w${k}`) * 90) * (1 - baja);
          return Math.abs(x - 540) < 80 ? null : <path key={k} d={`M${x},1490 q-12,${-h * .5} -26,${-h} M${x},1490 q10,${-h * .6} 24,${-h * .9}`} stroke="#7ED06A" strokeWidth={8} fill="none" strokeLinecap="round" />;})}
        <g transform={`translate(860,1300) scale(${sp(t, a + L * .35, 10)})`}>
          <path d="M-90,-120 L90,-120 L110,140 L-110,140Z" fill="#E8DCC0" stroke="#8A7A5A" strokeWidth={6} />
          <text y={20} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#5A4A2A" textAnchor="middle">nutrición</text>
        </g>
      </svg>
      <Chip x={540} y={700} t0={a + .3} txt="maleza controlada" col={COL.verde} size={44} />
      <Chip x={540} y={1650} t0={a + L * .6} txt="asesoría antes de aplicar" col={COL.ambar} size={42} />
    </AbsoluteFill>
  );
};
/* S9 · pregunta */
const S9: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={139} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><Mata x={540} y={1330} s={1.1 * sp(t, a, 11)} t={t} enf={.4} racimo={1} seed="q" /></svg>
      {["Sigatoka", "Mancha negra"].map((o, i) => (
        <div key={i} style={{position: "absolute", left: 540, top: 1450 + i * 150, translate: "-50% -50%", scale: String(sp(t, a + .3 + i * .15, 10)), fontFamily: FONT, fontWeight: 800, fontSize: 54,
          color: "#fff", background: "rgba(10,15,36,.7)", border: `4px solid ${i ? COL.cyan : COL.rojo}`, padding: "20px 56px", borderRadius: 26, whiteSpace: "nowrap"}}>{o}</div>
      ))}
    </AbsoluteFill>
  );
};

export const SigatokaNegra: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const E = [S1, S2, S3, S4, S5, S6, S7, S8];
  const dirs = ["zoom", "left", "up", "zoom", "left", "up", "left", "zoom"] as const;
  const lista = [
    {from: 0, to: ST[1], el: <S0 />, dir: "zoom" as const},
    ...E.map((C, k) => ({from: ST[k + 1], to: ST[k + 2], el: <C a={ST[k + 1]} b={b(k + 1)} />, dir: dirs[k]})),
    {from: ST[9], to: end + 3, el: <S9 a={ST[9]} />, dir: "zoom" as const},
  ];
  const sol = [ST[6], ST[7], ST[8]];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[ST[6] + 1.4, ...sol]}>
        <Escenas lista={lista} />
      </Camara>
      {sol.map((d, i) => <Numero key={i} n={i + 1} total={3} t0={d} />)}
      <Vineta />
      <Grano />
      <Pare tl={tl} />
      <Subtitulos tl={tl} />
      <Puntos inicios={sol} />
      <Progreso tl={tl} />
      <AvisoSeguir t0={ST[4] + .8} />
      <Seguir t0={ST[10]} t1={end + .2} />
      <Firma tl={tl} msg="Comparta este video con alguien que siembra plátano." />
    </AbsoluteFill>
  );
};
