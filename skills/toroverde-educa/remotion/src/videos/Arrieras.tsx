/* 2026-12-08-2 · «Las arrieras no se comen las hojas» — cultivan un hongo con ellas (dato real, comprobado).
   Escenas únicas: hormiga con hoja + NO, fila que entra al nido, jardín de hongo y crías, línea del tiempo,
   red de túneles con millones, la reina y el hongo adentro, pregunta. Paleta cálida (tierra, naranja, crema). */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {Camara, Chip, COL, Escenas, Firma, Fondo, P, Pregunta, Progreso, Subtitulos, Timeline, Vineta, back, ease, glow, lerp, useT, FONT} from "../kit";

const HOR = "#C0532E", HOR2 = "#7E2E16", TIERRA1 = "#3A2417", TIERRA2 = "#1E120B", HONGO = "#F3EBD3", HOJA = "#6BD36F";

const Hormiga: React.FC<{x: number; y: number; s?: number; t: number; ang?: number; carga?: boolean; flip?: boolean; paso?: number}> = ({x, y, s = 1, t, ang = 0, carga = false, flip = false, paso = 14}) => (
  <g transform={`translate(${x},${y}) rotate(${ang}) scale(${flip ? -s : s},${s})`}>
    {[-1, 0, 1].map((k) => [0, 1].map((side) => {
      const ph = Math.sin(t * paso + k * 2.1 + side * Math.PI) * 10;
      return <path key={`${k}${side}`} d={`M${k * 14},4 l${ph - 6},16 l${-4 + ph * .5},18`} stroke={HOR2} strokeWidth={4} fill="none" strokeLinecap="round" opacity={side ? .6 : 1} />;
    }))}
    <ellipse cx={-44} cy={-2} rx={30} ry={22} fill={HOR} stroke={HOR2} strokeWidth={3} />
    <ellipse cx={-4} cy={0} rx={22} ry={11} fill={HOR} stroke={HOR2} strokeWidth={3} />
    <path d="M-6,-10 l-6,-12 M6,-10 l4,-12" stroke={HOR2} strokeWidth={4} />
    <circle cx={32} cy={-4} r={19} fill={HOR} stroke={HOR2} strokeWidth={3} />
    <circle cx={40} cy={-10} r={4} fill="#1A0D06" />
    <path d={`M48,2 l12,${4 + Math.sin(t * 10) * 3} M46,6 l10,10`} stroke={HOR2} strokeWidth={4} strokeLinecap="round" />
    <path d={`M38,-20 q10,-26 30,-30 M32,-22 q2,-28 18,-40`} stroke={HOR2} strokeWidth={3} fill="none" />
    {carga && <g transform={`translate(52,-44) rotate(${-20 + Math.sin(t * 4) * 6})`}>
      <path d="M-56,20 C-40,-50 40,-60 60,10 C20,0 -20,10 -56,20Z" fill={HOJA} stroke="#2E9E52" strokeWidth={4} />
      <path d="M-50,16 C-10,-10 30,-14 56,8" stroke="#C8F7BE" strokeWidth={3} fill="none" opacity={.7} />
    </g>}
  </g>
);

const Hongo: React.FC<{x: number; y: number; r: number; p: number; seed: string}> = ({x, y, r, p, seed}) => (
  <g style={{filter: glow("#FFF6D8", 14)}}>
    {Array.from({length: 14}, (_, k) => {
      const a = random(`${seed}a${k}`) * Math.PI * 2, d = random(`${seed}d${k}`) * r;
      const e = back(P(p, k / 20, k / 20 + .4));
      return <circle key={k} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * .55} r={(r * .28 + random(`${seed}r${k}`) * r * .18) * e} fill={HONGO} opacity={.92} />;
    })}
  </g>
);

const Corte: React.FC<{y?: number}> = ({y = 820}) => (
  <svg width={1080} height={1920} style={{position: "absolute"}}>
    <defs><linearGradient id="tierra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={TIERRA1} /><stop offset="1" stopColor={TIERRA2} /></linearGradient></defs>
    <rect y={y} width={1080} height={1920 - y} fill="url(#tierra)" />
    <rect y={y - 10} width={1080} height={16} fill="#5C8A3A" />
    {Array.from({length: 40}, (_, k) => <circle key={k} cx={random(`pz${k}`) * 1080} cy={y + 40 + random(`py${k}`) * (1880 - y)} r={4 + random(`pr${k}`) * 10} fill="#4A3020" opacity={.6} />)}
  </svg>
);

/* S0 · la hormiga corta y carga la hoja… y un NO gigante */
const S0: React.FC<{tl: Timeline}> = ({tl}) => {
  const t = useT();
  const tNo = tl.words.find((w) => w.w === "NO")?.t ?? 1.2;
  const walk = ease(P(t, .1, 3.8));
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={11} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {/* rama con hojas: mordiscos en el borde */}
        <path d="M-40,560 C300,620 700,560 1120,640" stroke="#6B4A2E" strokeWidth={22} fill="none" strokeLinecap="round" />
        {[0, 1, 2, 3].map((k) => {
          const x = 120 + k * 260, y = 590 + (k % 2) * 10, m = P(t, .3 + k * .25, .7 + k * .25);
          return (
            <g key={k} transform={`translate(${x},${y}) rotate(${70 + (k % 2 ? -12 : 12)})`}>
              <mask id={`mk${k}`}><rect x={-60} y={-200} width={400} height={400} fill="#fff" /><circle cx={130} cy={-46} r={52 * m} fill="#000" /></mask>
              <path d="M0,0 C60,-80 200,-80 280,0 C200,80 60,80 0,0Z" fill={HOJA} stroke="#2E9E52" strokeWidth={4} mask={`url(#mk${k})`} />
              <path d="M6,0 L270,0" stroke="#2E9E52" strokeWidth={4} />
            </g>
          );
        })}
        <path d="M-20,1500 C300,1460 700,1540 1100,1480" stroke="#5C3A22" strokeWidth={80} fill="none" opacity={.55} />
        <Hormiga x={lerp(-160, 760, walk)} y={1440} s={3.1} t={t} carga />
      </svg>
      <div style={{position: "absolute", left: 540, top: 1060, translate: "-50% -50%", rotate: "-8deg", scale: String(back(P(t, tNo, tNo + .3)) * (1 + .05 * Math.sin(t * 12))),
        fontFamily: FONT, fontWeight: 900, fontSize: 230, color: "#fff", WebkitTextStroke: `10px ${COL.rojo}`, textShadow: `0 0 60px ${COL.rojo}`}}>NO</div>
      <Chip x={540} y={1300} t0={tNo + .5} txt="no se las comen" col={COL.rojo} />
    </AbsoluteFill>
  );
};

/* S1 · fila de hormigas que bajan al hormiguero; las hojas se vuelven pasta */
const S1: React.FC<{a: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const ruta = (u: number): [number, number, number] => {
    if (u < .45) return [lerp(-80, 520, u / .45), 760, 0];
    const v = (u - .45) / .55;
    return [520 + Math.sin(v * 5) * 90, lerp(760, 1420, v), 90 - Math.cos(v * 5) * 40];
  };
  const pasta = P(lt, .8, 3.2);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={12} />
      <Corte y={800} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <path d={Array.from({length: 41}, (_, k) => {const [x, y] = ruta(.45 + k / 40 * .55); return `${k ? "L" : "M"}${x},${y + 30}`;}).join(" ")} stroke="#0F0905" strokeWidth={90} fill="none" strokeLinecap="round" />
        <ellipse cx={540} cy={1500} rx={300} ry={150} fill="#0F0905" />
        {/* pasta que crece */}
        <ellipse cx={540} cy={1540} rx={230 * pasta} ry={90 * pasta} fill="#3F8A3F" style={{filter: glow(HOJA, 16)}} />
        {Array.from({length: 7}, (_, k) => {
          const u = ((lt * .22 + k / 7) % 1);
          const [x, y, an] = ruta(u);
          return <Hormiga key={k} x={x} y={y} s={1.15} t={t + k} ang={an} carga={u < .92} />;
        })}
        {/* mordiscos que trituran */}
        {[0, 1, 2].map((k) => <circle key={k} cx={420 + k * 120} cy={1470 + Math.sin(lt * 8 + k) * 10} r={18} fill={HOJA} opacity={(1 - pasta) * .9} />)}
      </svg>
      <Chip x={800} y={620} t0={a + .3} txt="al hormiguero" col={COL.ambar} rot={-3} />
      <Chip x={540} y={1730} t0={a + 1.8} txt="hoja masticada = pasta" col={HOJA} />
    </AbsoluteFill>
  );
};

/* S2 · jardín de hongo sobre la pasta y crías que comen */
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const crece = P(lt, .2, L * .6);
  return (
    <AbsoluteFill>
      <Fondo tint="#FFF0C8" seed={13} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <ellipse cx={540} cy={1150} rx={470} ry={380} fill="#140B06" stroke="#4A3020" strokeWidth={14} />
        <ellipse cx={540} cy={1250} rx={360} ry={130} fill="#2F6B30" />
        <Hongo x={540} y={1150} r={300} p={crece} seed="h1" />
        {/* crías */}
        {[0, 1, 2].map((k) => {
          const e = back(P(lt, L * .55 + k * .15, L * .7 + k * .15));
          const cx = 330 + k * 210, cy = 1420;
          return <g key={k} transform={`translate(${cx},${cy}) scale(${e * (1 + .05 * Math.sin(t * 6 + k))})`}>
            <path d="M-46,0 C-40,-40 40,-40 46,0 C40,30 -40,30 -46,0Z" fill="#FFF8EA" stroke="#D8CBAE" strokeWidth={4} />
            {[-20, 0, 20].map((d) => <path key={d} d={`M${d},-26 v52`} stroke="#E2D6BC" strokeWidth={3} />)}
          </g>;
        })}
        <Hormiga x={lerp(1150, 760, ease(P(lt, L * .5, L * .75)))} y={1330} s={1.4} t={t} flip />
      </svg>
      <Chip x={540} y={700} t0={a + .6} txt="hongo" col={HONGO} size={56} />
      <Chip x={540} y={1650} t0={a + L * .6} txt="comida de las crías" col={COL.ambar} />
    </AbsoluteFill>
  );
};

/* S3 · línea del tiempo: ellas cultivan desde hace millones de años */
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const pan = ease(P(lt, .6, L * .75));
  const x0 = lerp(1500, 0, pan);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.violeta} seed={14} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <g transform={`translate(${x0},0)`}>
          <rect x={-1700} y={1080} width={2600} height={14} rx={7} fill="#fff" opacity={.35} />
          {Array.from({length: 26}, (_, k) => <rect key={k} x={-1700 + k * 100} y={1068} width={4} height={38} fill="#fff" opacity={.3} />)}
          {/* barra de las hormigas: casi toda la línea */}
          <rect x={-1600} y={1140} width={2420 * Math.max(.05, pan)} height={44} rx={22} fill={HOR} style={{filter: glow(HOR, 20)}} />
          <Hormiga x={-1480} y={1010} s={2.2} t={t} carga paso={6} />
          {/* barra humana: un pedacito al final */}
          <rect x={830} y={1210} width={50} height={44} rx={22} fill={COL.cyan} style={{filter: glow(COL.cyan, 16)}} opacity={P(lt, 1, 1.4)} />
          <g transform="translate(860,960)" opacity={P(lt, 1, 1.4)}>
            <circle cy={-60} r={26} fill="#F0C9A0" />
            <ellipse cy={-86} rx={46} ry={9} fill="#E8D7A8" />
            <rect x={-22} y={-34} width={44} height={70} rx={14} fill={COL.cyan} />
          </g>
          <text x={860} y={870} fill={COL.cyan} fontFamily={FONT} fontWeight={800} fontSize={40} textAnchor="middle" opacity={P(lt, 1, 1.4)}>nosotros</text>
          <text x={855} y={1320} fill={COL.cyan} fontFamily={FONT} fontWeight={800} fontSize={38} textAnchor="middle">HOY</text>
        </g>
      </svg>
      <Chip x={540} y={1460} t0={a + L * .35} txt="millones de años" col={HOR} size={56} />
      <Chip x={540} y={600} t0={a + L * .2} txt="las primeras agricultoras" col={COL.ambar} rot={-2} />
      <div style={{position: "absolute", left: 540, top: 1600, translate: "-50% 0", fontFamily: FONT, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,.55)"}}>(dibujo no a escala)</div>
    </AbsoluteFill>
  );
};

/* S4 · alejamos la cámara: red de túneles con millones de obreras */
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const z = lerp(1.8, .9, ease(P(lt, 0, L * .8)));
  const cams = [[540, 760], [300, 960], [780, 980], [200, 1240], [520, 1260], [860, 1280], [340, 1520], [720, 1560], [540, 1780]];
  const tun = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 8], [7, 8]];
  return (
    <AbsoluteFill>
      <Fondo tint={COL.ambar} seed={15} />
      <AbsoluteFill style={{scale: String(z), transformOrigin: "540px 800px"}}>
        <Corte y={640} />
        <svg width={1080} height={1920} style={{position: "absolute"}}>
          {tun.map(([i, j], k) => <line key={k} x1={cams[i][0]} y1={cams[i][1]} x2={cams[j][0]} y2={cams[j][1]} stroke="#0F0905" strokeWidth={34} strokeLinecap="round" opacity={P(lt, k * .08, k * .08 + .3)} />)}
          {cams.map(([x, y], k) => <g key={k} opacity={P(lt, k * .1, k * .1 + .3)}>
            <ellipse cx={x} cy={y} rx={90} ry={54} fill="#0F0905" />
            <Hongo x={x} y={y + 4} r={60} p={P(lt, .3 + k * .1, 1 + k * .1)} seed={`c${k}`} />
          </g>)}
          {/* puntitos = obreras moviéndose por los túneles */}
          {Array.from({length: 160}, (_, k) => {
            const [i, j] = tun[k % tun.length];
            const u = (lt * (.15 + random(`v${k}`) * .25) + random(`u${k}`)) % 1;
            return <circle key={k} cx={lerp(cams[i][0], cams[j][0], u)} cy={lerp(cams[i][1], cams[j][1], u)} r={5} fill={HOR} opacity={P(lt, .4, 1)} />;
          })}
        </svg>
      </AbsoluteFill>
      <Chip x={540} y={560} t0={a + L * .35} txt="millones de obreras" col={HOR} size={52} />
    </AbsoluteFill>
  );
};

/* S5 · matar las del camino no basta: la reina y el hongo están adentro */
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const baja = ease(P(lt, L * .4, L * .55));
  const camY = lerp(0, -560, baja);
  return (
    <AbsoluteFill>
      <Fondo tint={COL.magenta} seed={16} />
      <AbsoluteFill style={{translate: `0px ${camY}px`}}>
        <Corte y={1000} />
        <svg width={1080} height={2600} style={{position: "absolute"}}>
          {/* camino de superficie: se tachan pero siguen saliendo */}
          {Array.from({length: 6}, (_, k) => {
            const u = (lt * .18 + k / 6) % 1, x = lerp(1100, 120, u);
            const tachada = x < 600;
            return <g key={k} opacity={tachada ? .35 : 1}>
              <Hormiga x={x} y={960} s={1} t={t + k} flip carga={!tachada} />
              {tachada && <path d={`M${x - 40},920 l80,80 M${x + 40},920 l-80,80`} stroke={COL.rojo} strokeWidth={9} strokeLinecap="round" />}
            </g>;
          })}
          <ellipse cx={1000} cy={995} rx={60} ry={18} fill="#0F0905" />
          {/* cámara real con la reina */}
          <ellipse cx={540} cy={1700} rx={420} ry={260} fill="#0F0905" stroke="#4A3020" strokeWidth={12} />
          <Hongo x={700} y={1700} r={170} p={P(lt, L * .45, L * .7)} seed="r" />
          <g style={{filter: glow(COL.ambar, 26 * P(lt, L * .55, L * .7))}}>
            <Hormiga x={420} y={1720} s={2.3} t={t} paso={3} />
            <ellipse cx={318} cy={1712} rx={70} ry={50} fill={HOR} stroke={HOR2} strokeWidth={4} />
          </g>
        </svg>
      </AbsoluteFill>
      <Chip x={300} y={1080 + camY + 560 * baja - 30} t0={a + L * .6} txt="reina" col={COL.ambar} size={48} />
      <Chip x={760} y={1080 + camY + 560 * baja + 290} t0={a + L * .7} txt="hongo" col={HONGO} size={48} />
      <div style={{position: "absolute", left: 540, top: 640, translate: "-50% -50%", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#fff", opacity: 1 - baja,
        scale: String(back(P(lt, .3, .7)))}}>¿y si mata las del camino?</div>
    </AbsoluteFill>
  );
};

/* S6 · pregunta: árbol pelado */
const S6: React.FC<{a: number}> = ({a}) => {
  const t = useT(), lt = t - a;
  const hojas = [[400, 760], [520, 700], [650, 760], [360, 880], [700, 880], [470, 840], [600, 830], [540, 940]];
  return (
    <AbsoluteFill>
      <Fondo tint={COL.verde} seed={17} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <path d="M540,1300 L540,900 M540,1000 L400,820 M540,980 L690,820 M540,920 L520,720" stroke="#6B4A2E" strokeWidth={26} strokeLinecap="round" />
        {hojas.map(([x, y], k) => {
          const pel = k % 3 !== 0 ? P(lt, .3 + k * .12, .7 + k * .12) : 0;
          return <ellipse key={k} cx={x} cy={y + pel * 500} rx={54 * (1 - pel * .5)} ry={30} fill={HOJA} stroke="#2E9E52" strokeWidth={3} opacity={1 - pel} transform={`rotate(${pel * 200} ${x} ${y + pel * 500})`} />;
        })}
        <Hormiga x={600} y={1240} s={1.6} t={t} carga flip />
      </svg>
      <Pregunta t0={a} opciones={["Sí, varios", "Todavía no"]} y={1450} />
    </AbsoluteFill>
  );
};

export const Arrieras: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const lista = [
    {from: 0, to: ST[1], el: <S0 tl={tl} />, dir: "zoom" as const},
    {from: ST[1], to: ST[2], el: <S1 a={ST[1]} />, dir: "up" as const},
    {from: ST[2], to: ST[3], el: <S2 a={ST[2]} b={b(2)} />, dir: "zoom" as const},
    {from: ST[3], to: ST[4], el: <S3 a={ST[3]} b={b(3)} />, dir: "left" as const},
    {from: ST[4], to: ST[5], el: <S4 a={ST[4]} b={b(4)} />, dir: "zoom" as const},
    {from: ST[5], to: ST[6], el: <S5 a={ST[5]} b={b(5)} />, dir: "up" as const},
    {from: ST[6], to: end + 3, el: <S6 a={ST[6]} />, dir: "left" as const},
  ];
  const tNo = tl.words.find((w) => w.w === "NO")?.t ?? 1.2;
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={[tNo]}>
        <Escenas lista={lista} />
      </Camara>
      <Vineta />
      <Subtitulos tl={tl} />
      <Progreso tl={tl} />
      <Firma tl={tl} msg="Comparta este video con quien pelea con las arrieras." />
    </AbsoluteFill>
  );
};
