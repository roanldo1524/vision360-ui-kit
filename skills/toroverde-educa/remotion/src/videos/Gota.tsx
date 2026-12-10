/* 2026-12-10-1 · «La gota de la papa NO es un hongo» — enfermedad + solución.
   Datos reales: Phytophthora infestans es un oomiceto (Stramenopila: más emparentado con algas pardas y diatomeas que con los hongos).
   Gran hambruna irlandesa (desde 1845): ~1 millón de muertes. Favorecida por clima fresco y húmedo (neblina, hojas mojadas).
   Síntomas: lesiones oscuras de aspecto acuoso; en húmedo, esporulación blanca en el envés al borde de la lesión.
   Esporangios dispersados por viento y salpique; en condiciones favorables destruye el follaje en pocos días; infecta tubérculos (pudrición).
   Manejo: semilla sana, variedades con resistencia, eliminar plantas voluntarias (guachas) y residuos, buen aporque, monitoreo, asesoría. */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {AvisoSeguir, Camara, Chip, COL, Escenas, Firma, Fondo, Grano, Numero, P, Pare, Progreso, Puntos, Seguir, Subtitulos, Timeline, Vineta, clamp01, ease, glow, lerp, sp, useT, FONT} from "../kit";

const HOJA = "#3FA45B", HOJA2 = "#22703A", MANCHA = "#3A2A1C", PAPA = "#D9B26A", TIERRA = "#3B2616";
const mix = (a: string, b: string, x: number) => {const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * clamp01(x)).toString(16).padStart(2, "0")).join("");};

/* foliolo de papa con manchas (enf 0..1) */
const Foliolo: React.FC<{x: number; y: number; s?: number; rot?: number; enf?: number; seed: string}> = ({x, y, s = 1, rot = 0, enf = 0, seed}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0,0 C20,-46 110,-56 150,0 C110,56 20,46 0,0Z" fill={mix(HOJA, "#5A4A2A", enf * .7)} stroke={HOJA2} strokeWidth={3} />
    <path d="M0,0 L146,0" stroke="#BFE8C8" strokeWidth={3} opacity={.5} />
    {enf > 0 && [0, 1, 2].map((k) => {const r = 26 * clamp01(enf * 1.8 - k * .3); return r > 0 ?
      <g key={k}><circle cx={40 + random(seed + k) * 80} cy={(random(seed + "y" + k) - .5) * 40} r={r * 1.3} fill="#9FBF6A" opacity={.5} /><circle cx={40 + random(seed + k) * 80} cy={(random(seed + "y" + k) - .5) * 40} r={r} fill={MANCHA} /></g> : null;})}
  </g>
);
const Mata: React.FC<{x: number; y: number; s?: number; t: number; enf?: number; seed: string; tuberculos?: boolean; pudre?: number}> = ({x, y, s = 1, t, enf = 0, seed, tuberculos, pudre = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {tuberculos && [[-90, 120], [60, 150], [-10, 210]].map(([tx, ty], k) => <g key={k}>
      <path d={`M0,0 C${tx * .4},40 ${tx},${ty - 60} ${tx},${ty}`} stroke="#E8D6B0" strokeWidth={5} fill="none" />
      <ellipse cx={tx} cy={ty} rx={60} ry={42} fill={PAPA} stroke="#A07A3A" strokeWidth={4} />
      {pudre > 0 && <ellipse cx={tx + 10} cy={ty} rx={50 * clamp01(pudre * 1.5 - k * .2)} ry={34 * clamp01(pudre * 1.5 - k * .2)} fill="#5A3A1E" opacity={.85} />}
    </g>)}
    <path d="M0,0 L0,-300" stroke={mix("#4E9A3A", "#4A3A1E", enf * .8)} strokeWidth={14} />
    {[-260, -190, -120].map((yy, k) => [-1, 1].map((d) => <g key={`${k}${d}`} transform={`translate(0,${yy}) rotate(${Math.sin(t * 1.3 + k + d) * 3}) scale(${d},1) rotate(-25)`}>
      <path d="M0,0 L110,0" stroke="#4E9A3A" strokeWidth={6} />
      {[30, 70, 110].map((fx, j) => <Foliolo key={j} x={fx} y={0} s={.55} rot={j === 2 ? 0 : (j % 2 ? 50 : -50)} enf={clamp01(enf * 1.3 - (k + j) * .1)} seed={`${seed}${k}${d}${j}`} />)}
    </g>))}
  </g>
);
const Espora: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 14, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}><path d={`M0,${-r * 1.5} C${r},${-r} ${r},${r} 0,${r * 1.3} C${-r},${r} ${-r},${-r} 0,${-r * 1.5}Z`} fill="#F4F0E6" stroke="#B8B0A0" strokeWidth={2} /><circle cy={-r * 1.4} r={r * .25} fill="#fff" /></g>
);

/* S0 · ¿hongo? → el hongo se tacha */
const S0: React.FC<{b: number}> = ({b}) => {
  const t = useT();
  const tacha = sp(t, 2.9, 9);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={81} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1500} width={1080} height={420} fill={TIERRA} />
        <Mata x={330} y={1510} s={1.5 * sp(t, .05, 11)} t={t} enf={P(t, .3, 2.5)} seed="s0" />
        <g transform={`translate(800,1000) scale(${sp(t, .6, 9)})`}>
          <path d="M-130,0 C-130,-120 130,-120 130,0Z" fill="#D64545" /><rect x={-40} y={0} width={80} height={120} rx={20} fill="#F4E6D0" />
          {[[-60, -50], [20, -70], [70, -30]].map(([cx, cy], k) => <circle key={k} cx={cx} cy={cy} r={16} fill="#fff" />)}
          <text y={200} fontFamily={FONT} fontWeight={900} fontSize={56} fill="#fff" textAnchor="middle">¿hongo?</text>
          <g opacity={tacha}><path d="M-170,-150 L170,190 M170,-150 L-170,190" stroke={COL.rojo} strokeWidth={30} strokeLinecap="round" /></g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
/* S1 · árbol de parientes: hongos de un lado, algas del otro; Phytophthora cae del lado de las algas */
const S1: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const r1 = ease(P(lt, .2, 1.2)), r2 = ease(P(lt, 1, 2.4));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={82} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <path d={`M540,1650 L540,${lerp(1650, 1300, r1)}`} stroke="#fff" strokeWidth={10} />
        <path d="M540,1300 C540,1150 260,1150 260,1000" stroke="#fff" strokeWidth={10} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - r1} />
        <path d="M540,1300 C540,1150 820,1150 820,1000" stroke="#fff" strokeWidth={10} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - r1} />
        <path d="M820,1000 C820,880 690,860 690,760 M820,1000 C820,880 950,860 950,760" stroke={COL.cyan} strokeWidth={8} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - r2} />
        <g transform={`translate(260,930) scale(${sp(t, a + .9, 10)})`}>
          <path d="M-90,0 C-90,-80 90,-80 90,0Z" fill="#D64545" /><rect x={-26} y={0} width={52} height={70} rx={14} fill="#F4E6D0" />
          <text y={140} fontFamily={FONT} fontWeight={800} fontSize={42} fill="#fff" textAnchor="middle">hongos</text>
        </g>
        <g transform={`translate(690,700) scale(${sp(t, a + 1.8, 10)})`}>
          {[-30, 0, 30].map((dx, k) => <path key={k} d={`M${dx},60 C${dx - 30},0 ${dx + 30},-40 ${dx},-90`} stroke="#B07A2A" strokeWidth={16} fill="none" strokeLinecap="round" />)}
          <text y={130} fontFamily={FONT} fontWeight={800} fontSize={36} fill="#fff" textAnchor="middle">algas pardas</text>
        </g>
        <g transform={`translate(950,700) scale(${sp(t, a + 2.2, 10)})`}>
          <Espora x={0} y={0} r={40} rot={Math.sin(t * 2) * 10} />
          <text y={130} fontFamily={FONT} fontWeight={800} fontSize={36} fill={COL.cyan} textAnchor="middle">fitóftora</text>
        </g>
      </svg>
      <Chip x={540} y={1760} t0={a + .5} txt="(árbol simplificado)" col="#9AA3B5" size={30} />
    </AbsoluteFill>
  );
};
/* S2 · Irlanda 1845: papas que se ennegrecen y contador */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const c = ease(P(lt, L * .4, L * .9));
  return (
    <AbsoluteFill>
      <Fondo tint="#C98A4A" seed={83} />
      <svg width={1080} height={1920} style={{position: "absolute", filter: "sepia(.4)"}}>
        <path d="M480,640 C600,600 700,680 720,800 C760,900 700,1000 620,1060 C540,1110 420,1080 380,980 C340,880 360,700 480,640Z" fill="#2E5A34" stroke="#E8D9B0" strokeWidth={6} opacity={sp(t, a, 10)} />
        <text x={550} y={880} fontFamily={FONT} fontWeight={900} fontSize={46} fill="#E8D9B0" textAnchor="middle">IRLANDA</text>
        {Array.from({length: 10}, (_, k) => {const x = 150 + (k % 5) * 195, y = 1250 + Math.floor(k / 5) * 140, e = P(lt, .8 + k * .2, 1.6 + k * .2);
          return <ellipse key={k} cx={x} cy={y} rx={70} ry={48} fill={mix(PAPA, "#2A1E14", e)} stroke="#A07A3A" strokeWidth={4} transform={`rotate(${(k % 3 - 1) * 12},${x},${y})`} />;})}
        <text x={540} y={1650} fontFamily={FONT} fontWeight={900} fontSize={110} fill="#fff" textAnchor="middle" opacity={c > 0 ? 1 : 0}>≈ {Math.round(c * 1000).toLocaleString("es-CO")}.000</text>
        <text x={540} y={1720} fontFamily={FONT} fontWeight={700} fontSize={38} fill="#E8D9B0" textAnchor="middle" opacity={c}>personas murieron de hambre</text>
      </svg>
      <Chip x={540} y={600} t0={a + .3} txt="1845" col="#E8D9B0" size={50} />
    </AbsoluteFill>
  );
};
/* S3 · frío y humedad: noche, neblina que se mueve, termómetro bajo, gotas en la hoja */
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: "linear-gradient(180deg, #071530 0%, #12305A 100%)"}} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <circle cx={820} cy={720} r={80} fill="#F4F0D8" style={{filter: glow("#F4F0D8", 30)}} />
        <rect y={1500} width={1080} height={420} fill={TIERRA} />
        {[200, 520, 840].map((x, k) => <Mata key={k} x={x} y={1510} s={.9} t={t + k} seed={`s3${k}`} />)}
        {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={((lt * (40 + k * 20) + k * 300) % 1600) - 300} cy={1180 + k * 90} rx={500} ry={70} fill="#fff" opacity={.12} style={{filter: "blur(20px)"}} />)}
        {Array.from({length: 18}, (_, k) => <circle key={k} cx={120 + random(`gd${k}`) * 840} cy={1260 + random(`gy${k}`) * 200} r={8} fill="#BFE6FF" opacity={P(lt, .5 + k * .05, .8 + k * .05)} />)}
        <g transform="translate(170,800)">
          <rect x={-22} y={-160} width={44} height={260} rx={22} fill="#fff" /><circle cy={120} r={44} fill={COL.cyan} />
          <rect x={-12} y={lerp(-40, 40, ease(P(lt, .2, 1.5)))} width={24} height={lerp(160, 80, ease(P(lt, .2, 1.5)))} fill={COL.cyan} />
        </g>
      </svg>
      <Chip x={540} y={640} t0={a + .4} txt="frío + humedad" col={COL.cyan} size={46} />
    </AbsoluteFill>
  );
};
/* S4 · síntoma: manchas aguadas que crecen; vuelta a la hoja: pelusa blanca en el envés */
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const crece = ease(P(lt, .2, L * .45)), vuelta = sp(t, a + L * .5, 13, 80);
  const envés = vuelta > .5;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={84} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1150) scale(1,${lerp(1, -1, vuelta)})`}>
          <path d="M-420,0 C-300,-300 300,-320 440,0 C300,320 -300,300 -420,0Z" fill={envés ? "#7FBF7A" : HOJA} stroke={HOJA2} strokeWidth={8} />
          <path d="M-420,0 L440,0" stroke="#D6F2D0" strokeWidth={8} opacity={.5} />
          {[[-150, -80, 1], [120, 90, .8], [220, -110, .6]].map(([x, y, f], k) => {const r = 140 * f * crece;
            return <g key={k}>
              <circle cx={x} cy={y} r={r * 1.25} fill="#B8C86A" opacity={.55} />
              <circle cx={x} cy={y} r={r} fill={envés ? "#5A4A30" : MANCHA} opacity={.92} />
              {envés && Array.from({length: 36}, (_, j) => {const an = j / 36 * Math.PI * 2, rr = r * (1 + .05 * Math.sin(j * 3)); const u = P(lt, L * .62 + j * .01, L * .8 + j * .01);
                return <line key={j} x1={x + Math.cos(an) * rr} y1={y + Math.sin(an) * rr} x2={x + Math.cos(an) * (rr + 30 * u)} y2={y + Math.sin(an) * (rr + 30 * u)} stroke="#fff" strokeWidth={5} strokeLinecap="round" />;})}
            </g>;
          })}
        </g>
      </svg>
      <Chip x={540} y={660} t0={a + .4} txt="manchas oscuras, como aguadas" col="#C9A86A" size={40} />
      {envés && <Chip x={540} y={1650} t0={a + L * .65} txt="polvito blanco en el envés" col="#FFFFFF" size={42} />}
    </AbsoluteFill>
  );
};
/* S5 · las esporas saltan de mata en mata con la lluvia; el lote se quema */
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const xs = [140, 400, 660, 920];
  return (
    <AbsoluteFill>
      <Fondo tint="#6A8AB0" seed={85} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 40}, (_, k) => {const y = ((lt * 1400 + random(`ll${k}`) * 1920) % 1920); const x = random(`lx${k}`) * 1080 - (y * .15);
          return <line key={k} x1={x} y1={y} x2={x + 8} y2={y + 50} stroke="#BFE6FF" strokeWidth={4} opacity={.5} />;})}
        <rect y={1550} width={1080} height={370} fill={TIERRA} />
        {xs.map((x, k) => <Mata key={k} x={x} y={1560} s={.8} t={t + k} enf={clamp01(P(lt, k * L * .2, k * L * .2 + 1.4) + (k === 0 ? .6 : 0))} seed={`s5${k}`} />)}
        {[0, 1, 2].map((k) => {const t0 = .3 + k * L * .2, d = lt - t0; if (d < 0 || d > 1.2) return null; const u = d / 1.2;
          return Array.from({length: 4}, (_, j) => <Espora key={`${k}${j}`} x={lerp(xs[k], xs[k + 1], u) + j * 14} y={1350 - Math.sin(u * Math.PI) * (260 + j * 30) + j * 10} r={12} rot={d * 300} />);})}
      </svg>
      <Chip x={540} y={660} t0={a + L * .6} txt="en pocos días, el lote quemado" col={COL.rojo} size={40} />
    </AbsoluteFill>
  );
};
/* S6 · baja a las papas y las pudre */
const S6: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={86} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1000} width={1080} height={920} fill={TIERRA} />
        <Mata x={540} y={1010} s={1.6} t={t} enf={.9} seed="s6" tuberculos pudre={ease(P(lt, .3, L))} />
        {Array.from({length: 8}, (_, k) => {const u = ((lt * .6 + k / 8) % 1 + 1) % 1; return <Espora key={k} x={400 + k * 40} y={lerp(900, 1250, u)} r={10} rot={u * 200} />;})}
      </svg>
    </AbsoluteFill>
  );
};
/* S7 · 1) semilla sana y variedades con resistencia */
const S7: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a;
  const esc = sp(t, a + 1.2, 10);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.cyan} seed={87} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(540,1150) scale(${sp(t, a + .2, 10)})`}>
          <ellipse rx={260} ry={180} fill={PAPA} stroke="#A07A3A" strokeWidth={10} />
          {[[-120, -40], [60, -90], [130, 60], [-40, 90]].map(([x, y], k) => <g key={k}><circle cx={x} cy={y} r={14} fill="#B8904A" />
            <path d={`M${x},${y} q10,-30 ${(k % 2 ? 1 : -1) * 20},-50`} stroke="#9BE38A" strokeWidth={8} fill="none" strokeLinecap="round" opacity={P(lt, .6, 1.2)} /></g>)}
          <ellipse rx={330 * esc} ry={250 * esc} fill="none" stroke={COL.cyan} strokeWidth={10} style={{filter: glow(COL.cyan, 20)}} />
        </g>
        {Array.from({length: 8}, (_, k) => {const u = ((lt * .5 + k / 8) % 1 + 1) % 1, an = k * .8, r = u < .5 ? lerp(700, 360, u * 2) : lerp(360, 700, (u - .5) * 2);
          return <Espora key={k} x={540 + Math.cos(an) * r} y={1150 + Math.sin(an) * r * .8} r={12} rot={t * 100} />;})}
      </svg>
      <Chip x={540} y={660} t0={a + .4} txt="semilla sana" col={COL.verde} size={46} />
      <Chip x={540} y={1600} t0={a + 1.4} txt="variedades con más resistencia" col={COL.cyan} size={40} />
    </AbsoluteFill>
  );
};
/* S8 · 2) arrancar guachas y residuos; aporcar (la tierra sube y tapa las papas) */
const S8: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const arranca = ease(P(lt, .6, 2)), aporque = ease(P(lt, L * .55, L * .9));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={88} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1450} width={1080} height={470} fill={TIERRA} />
        <g transform={`translate(260,${1460 - arranca * 500}) rotate(${arranca * 20})`} opacity={1 - P(lt, 2.2, 2.6)}><Mata x={0} y={0} s={.6} t={t} enf={.8} seed="gu" /></g>
        <g transform={`translate(260,${1460 - arranca * 500 - 330})`} opacity={(1 - P(lt, 2.2, 2.6)) * P(lt, .4, .7)}>
          <path d="M-40,0 l0,-70 a18,18 0 0 1 36,0 l0,50 l60,0 l0,80 l-96,0Z" fill="#FFE0C2" stroke="#3A2A1E" strokeWidth={5} /></g>
        <text x={260} y={1820} fontFamily={FONT} fontWeight={800} fontSize={38} fill="#fff" textAnchor="middle" opacity={P(lt, .8, 1.2) * (1 - P(lt, 2.2, 2.6))}>papa guacha</text>
        <g>
          <Mata x={760} y={1460} s={.9} t={t} seed="ap" tuberculos />
          <path d={`M520,1460 Q760,${1460 - aporque * 240} 1000,1460Z`} fill="#5A3A1E" />
        </g>
      </svg>
      <Chip x={760} y={1020} t0={a + L * .55} txt="aporque" col={COL.ambar} size={46} />
    </AbsoluteFill>
  );
};
/* S9 · 3) revisar seguido en lluvias + asesoría */
const S9: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const lx = lerp(200, 880, ease(P(lt, .8, L * .7)));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={89} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <rect y={1450} width={1080} height={470} fill={TIERRA} />
        {[180, 540, 900].map((x, k) => <Mata key={k} x={x} y={1460} s={.85} t={t + k} enf={k === 1 ? .35 : 0} seed={`s9${k}`} />)}
        <g><circle cx={lx} cy={1250} r={110} fill="rgba(255,255,255,.1)" stroke="#fff" strokeWidth={12} /><line x1={lx + 80} y1={1330} x2={lx + 170} y2={1420} stroke="#fff" strokeWidth={22} strokeLinecap="round" /></g>
        <g transform={`translate(860,760) scale(${sp(t, a + .4, 10)})`}>
          {[-60, 0, 60].map((dx, k) => <g key={k}><ellipse cx={dx} cy={-40} rx={70} ry={50} fill="#C8D2E0" />{[0, 1, 2].map((j) => <line key={j} x1={dx - 20 + j * 20} y1={20 + ((lt * 200 + j * 30) % 60)} x2={dx - 26 + j * 20} y2={44 + ((lt * 200 + j * 30) % 60)} stroke={COL.cyan} strokeWidth={6} strokeLinecap="round" />)}</g>)}
        </g>
      </svg>
      <Chip x={330} y={760} t0={a + .5} txt="revise seguido" col={COL.violeta} size={44} />
      <Chip x={540} y={1760} t0={a + L * .6} txt="asesoría antes de aplicar" col={COL.ambar} size={42} />
    </AbsoluteFill>
  );
};
/* S10 · pregunta */
const S10: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={90} />
      <svg width={1080} height={1920} style={{position: "absolute"}}><Mata x={540} y={1250} s={1.6 * sp(t, a, 11)} t={t} enf={.5} seed="q" /></svg>
      {["Sí, me ha caído", "No, todavía no"].map((o, i) => (
        <div key={i} style={{position: "absolute", left: 540, top: 1440 + i * 150, translate: "-50% -50%", scale: String(sp(t, a + .3 + i * .15, 10)), fontFamily: FONT, fontWeight: 800, fontSize: 54,
          color: "#fff", background: "rgba(10,15,36,.7)", border: `4px solid ${i ? COL.cyan : COL.rojo}`, padding: "20px 56px", borderRadius: 26, whiteSpace: "nowrap"}}>{o}</div>
      ))}
    </AbsoluteFill>
  );
};

export const GotaPapa: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const E = [S1, S2, S3, S4, S5, S6, S7, S8, S9];
  const dirs = ["up", "left", "zoom", "up", "left", "zoom", "up", "left", "zoom"] as const;
  const lista = [
    {from: 0, to: ST[1], el: <S0 b={ST[1]} />, dir: "zoom" as const},
    ...E.map((C, k) => ({from: ST[k + 1], to: ST[k + 2], el: <C a={ST[k + 1]} b={b(k + 1)} />, dir: dirs[k]})),
    {from: ST[10], to: end + 3, el: <S10 a={ST[10]} />, dir: "zoom" as const},
  ];
  const sol = [ST[7], ST[8], ST[9]];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[2.9, ...sol]}>
        <Escenas lista={lista} />
      </Camara>
      {sol.map((d, i) => <Numero key={i} n={i + 1} total={3} t0={d} />)}
      <Vineta />
      <Grano />
      <Pare tl={tl} />
      <Subtitulos tl={tl} />
      <Puntos inicios={sol} />
      <Progreso tl={tl} />
      <AvisoSeguir t0={ST[5] + 1.2} />
      <Seguir t0={ST[11]} t1={end + .2} />
      <Firma tl={tl} msg="Comparta este video con alguien que siembra papa." />
    </AbsoluteFill>
  );
};
