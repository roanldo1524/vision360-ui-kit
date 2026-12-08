/* 2026-12-09-1 · «4 cosas que hacen sus plantas y casi nadie sabe» (≈50 s, lista con gancho abierto).
   Datos reales: 1) gutación (gotas que la planta empuja desde la raíz, no rocío); 2) el frijol baja las hojas de noche (nictinastia);
   3) transpiración: las hojas botan agua por los estomas y se enfrían; con sed los cierran y se calientan;
   4) el girasol joven sigue al sol y de noche se voltea al oriente; ya maduro se queda mirando al oriente (Atamian et al., Science 2016).
   Realismo: física de resorte y gravedad, desenfoque de profundidad, ciclo día/noche, vista de calor (ilustrativa). */
import React from "react";
import {AbsoluteFill, random} from "remotion";
import {AvisoSeguir, Camara, Chip, COL, Escenas, Firma, Grano, MARCA, Numero, P, Pregunta, Progreso, Puntos, Seguir, Subtitulos, Timeline, Vineta, back, clamp01, ease, glow, io, lerp, sp, useT, FONT} from "../kit";

const HOJA1 = "#7EDB6B", HOJA2 = "#2F8F45", TALLO = "#3E9A4E";
const mixc = (a: string, b: string, x: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * clamp01(x)).toString(16).padStart(2, "0")).join("");
};

/* cielo con ciclo de día (0 = noche, 1 = día, 0.5 = amanecer) */
const Cielo: React.FC<{dia: number; seed?: number}> = ({dia, seed = 1}) => {
  const top = dia < .5 ? mixc("#050A1F", "#3B2A6B", dia * 2) : mixc("#3B2A6B", "#3D8BFF", (dia - .5) * 2);
  const bot = dia < .5 ? mixc("#0B1433", "#FF8A5B", dia * 2) : mixc("#FF8A5B", "#BFE3FF", (dia - .5) * 2);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${top} 0%, ${bot} 100%)`}}>
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {Array.from({length: 60}, (_, k) => <circle key={k} cx={random(`st${seed}${k}`) * 1080} cy={random(`sy${seed}${k}`) * 1200} r={1.5 + random(`sr${k}`) * 2.5} fill="#fff" opacity={(1 - dia * 1.6) * (.5 + .5 * random(`so${k}`))} />)}
      </svg>
    </AbsoluteFill>
  );
};
/* fondo desenfocado (profundidad de campo) */
const Bokeh: React.FC<{cols: string[]; seed: string; blur?: number}> = ({cols, seed, blur = 26}) => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{position: "absolute", filter: `blur(${blur}px)`}}>
      {Array.from({length: 16}, (_, k) => <circle key={k} cx={random(`${seed}x${k}`) * 1080 + Math.sin(t * .3 + k) * 30} cy={500 + random(`${seed}y${k}`) * 1300}
        r={50 + random(`${seed}r${k}`) * 110} fill={cols[k % cols.length]} opacity={.35} />)}
    </svg>
  );
};

/* gota realista: refracción, brillo, borde oscuro; se estira al caer */
const Gota: React.FC<{x: number; y: number; r: number; estira?: number; id: string}> = ({x, y, r, estira = 0, id}) => (
  <g transform={`translate(${x},${y}) scale(${1 - estira * .25},${1 + estira * .6})`}>
    <defs>
      <radialGradient id={`${id}g`} cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#EAF7FF" stopOpacity=".25" /><stop offset=".7" stopColor="#9FD3FF" stopOpacity=".45" /><stop offset="1" stopColor="#1C4F7A" stopOpacity=".85" /></radialGradient>
    </defs>
    <ellipse rx={r} ry={r * 1.05} fill={`url(#${id}g)`} stroke="rgba(10,40,70,.5)" strokeWidth={r * .05} />
    <ellipse cx={r * .25} cy={r * .3} rx={r * .5} ry={r * .3} fill="#FFE3B0" opacity={.35} />
    <ellipse cx={-r * .35} cy={-r * .4} rx={r * .28} ry={r * .16} fill="#fff" opacity={.9} transform={`rotate(-30 ${-r * .35} ${-r * .4})`} />
    <circle cx={r * .45} cy={r * .5} r={r * .08} fill="#fff" opacity={.8} />
  </g>
);

/* frijol con hojas que bajan de noche (sueño: 0 despierto, 1 dormido) — bisagra con resorte */
const Frijol: React.FC<{x: number; y: number; s?: number; sueno: number; t: number}> = ({x, y, s = 1, sueno, t}) => {
  const hoja = (ang: number, k: number) => (
    <g key={k} transform={`rotate(${ang})`}>
      <path d="M0,0 C40,-40 140,-50 190,0 C140,50 40,40 0,0Z" fill={HOJA1} stroke={HOJA2} strokeWidth={4} />
      <path d="M8,0 L180,0" stroke={HOJA2} strokeWidth={3} />
    </g>
  );
  const tri = (px: number, py: number, base: number, k: number) => {
    const caida = sueno * (base < 0 ? -1 : 1) * 70;
    return (
      <g key={k} transform={`translate(${px},${py})`}>
        <path d={`M0,0 L${Math.cos(base * Math.PI / 180) * 80},${Math.sin(base * Math.PI / 180) * 80}`} stroke={TALLO} strokeWidth={8} />
        <g transform={`translate(${Math.cos(base * Math.PI / 180) * 80},${Math.sin(base * Math.PI / 180) * 80})`}>
          {[-40, 0, 40].map((d, i) => hoja(base + d * (1 - sueno * .7) + caida + Math.sin(t * 2 + i) * 2, i))}
        </g>
      </g>
    );
  };
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M0,0 C10,-150 -10,-300 0,-460" stroke={TALLO} strokeWidth={14} fill="none" />
      {tri(0, -200, -30, 0)}{tri(0, -320, 210, 1)}{tri(0, -440, -60, 2)}
    </g>
  );
};

/* girasol: dir -1 = mira al oriente (izq), +1 = al occidente (der) */
const Girasol: React.FC<{x: number; y: number; s?: number; dir: number; t: number; alto?: number}> = ({x, y, s = 1, dir, t, alto = 520}) => {
  const sx = .55 + .45 * (1 - Math.abs(dir)) , off = dir * 38;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d={`M0,0 C8,${-alto * .4} ${-6 + off * .4},${-alto * .7} ${off * .6},${-alto}`} stroke={TALLO} strokeWidth={18} fill="none" />
      {[[-1, -alto * .35], [1, -alto * .55]].map(([sd, yy], k) => <path key={k} d={`M0,${yy} C${sd * 60},${yy - 60} ${sd * 150},${yy - 40} ${sd * 170},${yy + 10} C${sd * 110},${yy} ${sd * 50},${yy + 10} 0,${yy}Z`} fill={HOJA1} stroke={HOJA2} strokeWidth={4} />)}
      <g transform={`translate(${off},${-alto - 30}) rotate(${dir * 18 + Math.sin(t * 1.2) * 2}) scale(${sx},1)`}>
        {Array.from({length: 20}, (_, k) => <ellipse key={k} cx={0} cy={-115} rx={24} ry={62} fill={k % 2 ? "#FFC93C" : "#FFB020"} transform={`rotate(${k * 18})`} />)}
        <circle r={95} fill="#5A3416" />
        <circle r={95} fill="none" stroke="#3A200C" strokeWidth={10} />
        {Array.from({length: 40}, (_, k) => {const a = k * 2.4, rr = Math.sqrt(k) * 13; return <circle key={k} cx={Math.cos(a) * rr} cy={Math.sin(a) * rr} r={5} fill="#7A4A20" />;})}
      </g>
    </g>
  );
};
const Horizonte: React.FC<{dia: number}> = ({dia}) => (
  <svg width={1080} height={1920} style={{position: "absolute"}}>
    <path d="M0,1350 C250,1290 520,1330 760,1300 C900,1285 1000,1300 1080,1290 L1080,1920 L0,1920Z" fill={mixc("#0E2414", "#3F8F3A", dia)} />
    <rect y={1520} width={1080} height={400} fill={mixc("#0A1A0E", "#2E6F2C", dia)} />
  </svg>
);
const Sol: React.FC<{u: number; luna?: boolean}> = ({u, luna = false}) => {
  const x = lerp(80, 1000, u), y = 1300 - Math.sin(u * Math.PI) * 720;
  return luna ? <circle cx={x} cy={y} r={70} fill="#EDEFF7" style={{filter: glow("#C9D4FF", 40)}} />
    : <circle cx={x} cy={y} r={95} fill="#FFE27A" style={{filter: glow("#FFB020", 60)}} />;
};

/* ---------- escenas ---------- */
// S0 · gancho: 4 cuadros que pasan rápido, el 4.º escondido
const S0: React.FC<{b: number}> = ({b}) => {
  const t = useT();
  const cel = [[290, 860], [790, 860], [290, 1400], [790, 1400]];
  return (
    <AbsoluteFill>
      <Cielo dia={.35} />
      <Bokeh cols={[COL.magenta, COL.violeta, COL.ambar]} seed="h" />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {cel.map(([x, y], k) => {
          const s = sp(t, .3 + k * .35, 10, 160);
          const oculto = k === 3;
          return (
            <g key={k} transform={`translate(${x},${y}) scale(${s}) rotate(${(k % 2 ? 3 : -3)})`}>
              <rect x={-220} y={-240} width={440} height={480} rx={36} fill="rgba(255,255,255,.1)" stroke={k === 3 ? MARCA.lima : "rgba(255,255,255,.5)"} strokeWidth={6} />
              <text x={-190} y={-180} fontFamily={FONT} fontWeight={900} fontSize={56} fill={MARCA.lima}>{k + 1}</text>
              <g style={{filter: oculto ? "blur(14px)" : undefined}}>
                {k === 0 && <Gota x={0} y={20} r={90} id="hk0" />}
                {k === 1 && <g transform="translate(0,200) scale(.75)"><Frijol x={0} y={0} sueno={.5 + .5 * Math.sin(t * 3)} t={t} /></g>}
                {k === 2 && <g><rect x={-150} y={-120} width={300} height={260} rx={30} fill="url(#termo)" /><defs><linearGradient id="termo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2C7BFF" /><stop offset=".5" stopColor="#FFD23C" /><stop offset="1" stopColor="#FF3B3B" /></linearGradient></defs></g>}
                {k === 3 && <g transform="translate(0,230) scale(.4)"><Girasol x={0} y={0} dir={Math.sin(t * 2)} t={t} /></g>}
              </g>
              {oculto && <text y={60} fontFamily={FONT} fontWeight={900} fontSize={220} fill="#fff" textAnchor="middle" opacity={P(t, 1.6, 2)} style={{filter: glow(MARCA.lima, 30)}}>?</text>}
            </g>
          );
        })}
      </svg>
      <Chip x={540} y={1750} t0={b - 1.6} txt="la 4.ª parece mentira" col={COL.magenta} size={48} rot={-2} />
    </AbsoluteFill>
  );
};

// S1 · 1) gota en la punta de la hoja al amanecer (no siempre es rocío)
const S1: React.FC<{a: number; b: number; tRocio: number}> = ({a, b, tRocio}) => {
  const t = useT(), lt = t - a, L = b - a;
  const crece = io(P(lt, .6, L * .75));
  const tc = a + L * .78, caida = Math.max(0, t - tc);
  const tipX = 640, tipY = 980;
  const gy = tipY + 96 * crece + .5 * 3200 * caida * caida;
  return (
    <AbsoluteFill>
      <Cielo dia={.45 + lt * .02} />
      <Bokeh cols={["#FF9A6A", "#FFD08A", "#7FD08A"]} seed="g1" blur={34} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <defs><linearGradient id="hl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={HOJA2} /><stop offset="1" stopColor={HOJA1} /></linearGradient></defs>
        {/* hoja de pasto/maíz en primer plano, con luz del amanecer */}
        <path d={`M-120,1500 C150,1250 450,1060 ${tipX},${tipY} C470,1180 200,1520 -120,1780Z`} fill="url(#hl)" />
        <path d={`M-60,1640 C230,1420 480,1190 ${tipX - 10},${tipY + 6}`} stroke="#C9F5B8" strokeWidth={5} fill="none" opacity={.6} />
        <path d={`M-80,1600 C200,1400 500,1150 ${tipX},${tipY}`} stroke="#FFC48A" strokeWidth={6} fill="none" opacity={.5} />
        {caida < .6 && <Gota x={tipX + 6} y={gy} r={24 + 86 * crece} estira={Math.min(1, caida * 6)} id="g1" />}
        {/* salpicadura */}
        {caida > .45 && Array.from({length: 8}, (_, k) => {const u = clamp01((caida - .45) * 3); const an = -Math.PI * (k + .5) / 8;
          return <circle key={k} cx={tipX + 6 + Math.cos(an) * 120 * u} cy={1800 + Math.sin(an) * 90 * u + 200 * u * u} r={10 * (1 - u)} fill="#BFE6FF" />;})}
      </svg>
      <Chip x={540} y={640} t0={tRocio} txt="¿rocío? no siempre" col={COL.cyan} size={50} rot={-3} />
    </AbsoluteFill>
  );
};

// S2 · la raíz empuja el agua hacia arriba (presión de raíz) → sale por la punta: gutación
const S2: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const pres = ease(P(lt, .3, L * .7));
  return (
    <AbsoluteFill>
      <Cielo dia={.5} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <defs><linearGradient id="su2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A2F1C" /><stop offset="1" stopColor="#1A0F08" /></linearGradient></defs>
        <rect y={1380} width={1080} height={540} fill="url(#su2)" />
        {/* raíces */}
        {[-1, -.4, .4, 1].map((d, k) => <path key={k} d={`M400,1380 C${400 + d * 60},1500 ${400 + d * 160},1600 ${400 + d * 200},1820`} stroke="#E8D6B0" strokeWidth={12} fill="none" />)}
        {/* tallo transparente con su tubo */}
        <path d="M400,1380 C410,1100 400,900 410,700" stroke="rgba(110,210,120,.35)" strokeWidth={70} fill="none" strokeLinecap="round" />
        <path d="M410,700 C520,640 700,600 860,620" stroke="rgba(110,210,120,.35)" strokeWidth={46} fill="none" strokeLinecap="round" />
        {[[-1, 1050], [1, 900]].map(([sd, yy], k) => <path key={k} d={`M405,${yy} C${405 + sd * 70},${yy - 70} ${405 + sd * 190},${yy - 50} ${405 + sd * 230},${yy + 10} C${405 + sd * 150},${yy} ${405 + sd * 60},${yy + 10} 405,${yy}Z`} fill={HOJA1} stroke={HOJA2} strokeWidth={4} opacity={.9} />)}
        <path id="tubo" d="M400,1800 C400,1500 404,1380 400,1380 C410,1100 400,900 410,700 C520,640 700,600 860,620" stroke="#2E6FB8" strokeWidth={14} fill="none" opacity={.5} />
        {/* agua que sube empujada */}
        {Array.from({length: 26}, (_, k) => {
          const u = (((lt * (.25 + pres * .35)) + k / 26) % 1 + 1) % 1;
          const pts: [number, number][] = [[400, 1800], [400, 1380], [405, 1050], [410, 700], [600, 620], [860, 620]];
          const seg = Math.min(4, Math.floor(u * 5)), f = u * 5 - seg;
          const x = lerp(pts[seg][0], pts[seg + 1][0], f), y = lerp(pts[seg][1], pts[seg + 1][1], f);
          return <circle key={k} cx={x} cy={y} r={9} fill="#8FD0FF" style={{filter: glow("#8FD0FF", 8)}} opacity={P(lt, .2, .6)} />;
        })}
        {/* flechas de empuje en la raíz */}
        {[0, 1, 2].map((k) => <path key={k} d={`M${330 + k * 70},${1700 - ((lt * 90 + k * 40) % 120)} l0,-50 m-18,18 l18,-18 l18,18`} stroke={MARCA.lima} strokeWidth={9} fill="none" strokeLinecap="round" opacity={pres} />)}
        {/* gota que sale por la punta */}
        <Gota x={880} y={640 + 20 * pres} r={14 + 40 * P(lt, L * .45, L * .9)} id="g2" />
        {/* manómetro */}
        <g transform="translate(820,1580)">
          <circle r={110} fill="#101A33" stroke="#fff" strokeWidth={8} />
          {Array.from({length: 9}, (_, k) => <line key={k} x1={0} y1={-92} x2={0} y2={-74} stroke="#fff" strokeWidth={5} transform={`rotate(${-120 + k * 30})`} />)}
          <line x1={0} y1={0} x2={0} y2={-80} stroke={COL.rojo} strokeWidth={10} strokeLinecap="round" transform={`rotate(${-120 + pres * 200 + Math.sin(t * 20) * 2})`} />
          <circle r={14} fill="#fff" />
          <text y={70} fontFamily={FONT} fontWeight={800} fontSize={28} fill="#fff" textAnchor="middle">presión</text>
        </g>
      </svg>
      <Chip x={250} y={1540} t0={a + .8} txt="la raíz empuja" col={MARCA.lima} size={40} />
      <Chip x={700} y={820} t0={a + L * .6} txt="se llama gutación" col={COL.cyan} size={44} />
    </AbsoluteFill>
  );
};

// S3 · 2) el frijol duerme: noche baja las hojas, día las sube
const S3: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const noche = clamp01(P(lt, .9, L * .35) - P(lt, L * .62, L * .88));
  const dia = 1 - noche;
  // el «sueño» sigue a la noche con resorte (retraso físico)
  const sueno = clamp01(sp(t, a + .9, 14, 60) - sp(t, a + L * .62, 14, 60));
  return (
    <AbsoluteFill>
      <Cielo dia={.15 + dia * .85} seed={3} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Sol u={lerp(.75, .5, dia)} luna={noche > .5} />
        <rect y={1520} width={1080} height={400} fill={mixc("#0B1A10", "#3B6A2A", dia)} />
        <Frijol x={540} y={1530} s={1.65} sueno={sueno} t={t} />
        {noche > .3 && [0, 1, 2].map((k) => {const u = ((lt * .5 + k / 3) % 1); return <text key={k} x={720 + u * 120} y={900 - u * 220} fontFamily={FONT} fontWeight={900} fontSize={60 + k * 14} fill="#C9D4FF" opacity={noche * (1 - u)}>z</text>;})}
      </svg>
      <Chip x={540} y={640} t0={a + .9} txt={noche > .5 ? "de noche: hojas abajo" : "de día: hojas arriba"} col={noche > .5 ? COL.violeta : COL.ambar} size={46} />
    </AbsoluteFill>
  );
};

// estoma (poro) que se abre/cierra: ap 0..1
const Estoma: React.FC<{x: number; y: number; ap: number; s?: number; calor?: number}> = ({x, y, ap, s = 1, calor = 0}) => {
  const g = mixc("#4FBF5A", "#FF6A3D", calor);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse rx={20 + ap * 26} ry={70} fill="#1A2A16" />
      <path d={`M0,-80 C${-70 - ap * 20},-70 ${-70 - ap * 20},70 0,80 C${-26 - ap * 30},40 ${-26 - ap * 30},-40 0,-80Z`} fill={g} stroke="#1F5A28" strokeWidth={4} />
      <path d={`M0,-80 C${70 + ap * 20},-70 ${70 + ap * 20},70 0,80 C${26 + ap * 30},40 ${26 + ap * 30},-40 0,-80Z`} fill={g} stroke="#1F5A28" strokeWidth={4} />
    </g>
  );
};
const Celdas: React.FC<{calor: number; termica: number}> = ({calor, termica}) => {
  const base = termica > 0 ? mixc(mixc("#4FBF5A", "#2C7BFF", termica), "#FF4A2A", calor * termica) : "#4FBF5A";
  return (
    <svg width={1080} height={1920} style={{position: "absolute"}}>
      <rect width={1080} height={1920} fill={base} />
      {Array.from({length: 14 * 18}, (_, k) => {const cx = (k % 14) * 80 + (Math.floor(k / 14) % 2) * 40, cy = 520 + Math.floor(k / 14) * 80;
        return <path key={k} d={`M${cx},${cy - 40} l35,20 v40 l-35,20 l-35,-20 v-40Z`} fill="none" stroke="rgba(0,0,0,.18)" strokeWidth={3} />;})}
    </svg>
  );
};
// S4 · 3) las hojas sudan: poros abiertos, vapor que sube, la hoja se enfría (vista de calor)
const S4: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const ap = sp(t, a + .5, 14, 70);
  const termica = P(lt, L * .55, L * .65);
  return (
    <AbsoluteFill>
      <Celdas calor={0} termica={termica} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {[[300, 1000], [760, 1150], [460, 1450]].map(([x, y], k) => <Estoma key={k} x={x} y={y} ap={ap} s={1.4} />)}
        {Array.from({length: 36}, (_, k) => {
          const src = [[300, 1000], [760, 1150], [460, 1450]][k % 3];
          const u = ((lt * .5 + random(`v${k}`)) % 1);
          const x = src[0] + Math.sin(u * 9 + k) * (20 + u * 70), y = src[1] - u * 520;
          return <circle key={k} cx={x} cy={y} r={10 + u * 26} fill="#fff" opacity={ap * .45 * (1 - u)} style={{filter: "blur(4px)"}} />;
        })}
      </svg>
      {termica > 0 && <div style={{position: "absolute", left: 60, top: 560, fontFamily: FONT, fontWeight: 800, fontSize: 32, color: "#fff", letterSpacing: 4, opacity: termica,
        background: "rgba(0,0,0,.45)", padding: "8px 18px", borderRadius: 10}}>VISTA DE CALOR (dibujo)</div>}
      <Termometro x={930} y={1250} nivel={lerp(.6, .25, termica)} vis={termica} />
      <Chip x={540} y={1720} t0={a + .9} txt="poros = estomas" col={COL.cyan} />
    </AbsoluteFill>
  );
};
const Termometro: React.FC<{x: number; y: number; nivel: number; vis: number}> = ({x, y, nivel, vis}) => (
  <svg width={1080} height={1920} style={{position: "absolute", opacity: vis}}>
    <g transform={`translate(${x},${y})`}>
      <rect x={-26} y={-300} width={52} height={330} rx={26} fill="#fff" />
      <rect x={-14} y={-288 + 300 * (1 - nivel)} width={28} height={300 * nivel} rx={14} fill={mixc("#2C7BFF", "#FF3B3B", nivel)} />
      <circle cy={50} r={46} fill={mixc("#2C7BFF", "#FF3B3B", nivel)} stroke="#fff" strokeWidth={8} />
    </g>
  </svg>
);
// S5 · con sed: cierra los poros, se calienta y se marchita
const S5: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const cierra = sp(t, a + .3, 16, 60);
  const calor = ease(P(lt, .8, L * .7));
  const mar = sp(t, a + L * .55, 9, 40);
  return (
    <AbsoluteFill>
      <Celdas calor={calor} termica={1} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {[[260, 900], [720, 980]].map(([x, y], k) => <Estoma key={k} x={x} y={y} ap={1 - cierra} s={1.1} calor={calor} />)}
        {/* planta que se marchita (resorte) */}
        <rect y={1500} width={1080} height={420} fill="#7A4A26" />
        {Array.from({length: 9}, (_, k) => <path key={k} d={`M${80 + k * 115},1500 l${(k % 2 ? 1 : -1) * 40},120`} stroke="#4A2A14" strokeWidth={5} opacity={calor} />)}
        <g transform="translate(540,1500)">
          <path d={`M0,0 C0,-150 ${mar * 60},-260 ${mar * 140},${-330 + mar * 120}`} stroke={mixc(TALLO, "#9A8A3A", calor)} strokeWidth={16} fill="none" />
          {[[-1, -140], [1, -220]].map(([sd, yy], k) => <path key={k} transform={`rotate(${sd * mar * 50} 0 ${yy})`} d={`M0,${yy} C${sd * 60},${yy - 60} ${sd * 160},${yy - 40} ${sd * 190},${yy + 10} C${sd * 120},${yy} ${sd * 50},${yy + 10} 0,${yy}Z`} fill={mixc(HOJA1, "#C9B84A", calor)} stroke={HOJA2} strokeWidth={3} />)}
        </g>
      </svg>
      <Termometro x={930} y={1200} nivel={lerp(.25, .95, calor)} vis={1} />
      <Chip x={540} y={640} t0={a + .4} txt="con sed: cierra los poros" col={COL.rojo} size={46} />
    </AbsoluteFill>
  );
};

// S6 · 4) el girasol joven sigue al sol de oriente a occidente
const S6: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const u = io(P(lt, .3, L - .2));
  return (
    <AbsoluteFill>
      <Cielo dia={.95} seed={6} />
      <Sol u={u} />
      <Horizonte dia={1} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Girasol x={540} y={1600} s={.95} dir={lerp(-1, 1, u)} t={t} />
        <g transform={`translate(540,1300)`} opacity={P(lt, .5, .9)}><path d={`M-260,0 A260,120 0 0 1 260,0`} stroke={MARCA.lima} strokeWidth={8} fill="none" strokeDasharray="20 14" strokeDashoffset={-lt * 60} /></g>
      </svg>
      <Etiquetas />
    </AbsoluteFill>
  );
};
const Etiquetas: React.FC = () => (
  <>
    <div style={{position: "absolute", left: 40, top: 1640, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: 3, textShadow: "0 3px 12px #000"}}>← ORIENTE</div>
    <div style={{position: "absolute", right: 40, top: 1640, fontFamily: FONT, fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: 3, textShadow: "0 3px 12px #000"}}>OCCIDENTE →</div>
  </>
);
// S7 · de noche se voltea otra vez al oriente
const S7: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  const vuelta = io(P(lt, .6, L * .85));
  return (
    <AbsoluteFill>
      <Cielo dia={.05} seed={7} />
      <Sol u={lerp(.3, .6, lt / L)} luna />
      <Horizonte dia={.1} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        <Girasol x={540} y={1600} s={.95} dir={lerp(1, -1, vuelta)} t={t} />
        <path d="M720,820 C620,700 460,700 360,820" stroke={COL.violeta} strokeWidth={14} fill="none" strokeLinecap="round" opacity={P(lt, .4, .8)} style={{filter: glow(COL.violeta, 16)}} />
        <path d="M360,820 l10,-50 m-10,50 l50,-6" stroke={COL.violeta} strokeWidth={14} fill="none" strokeLinecap="round" opacity={P(lt, .4, .8)} />
      </svg>
      <Etiquetas />
      <Chip x={540} y={640} t0={a + .5} txt="a oscuras, se devuelve" col={COL.violeta} size={46} />
    </AbsoluteFill>
  );
};
// S8 · ya grande: se queda mirando al oriente aunque el sol se mueva
const S8: React.FC<{a: number; b: number}> = ({a, b}) => {
  const t = useT(), lt = t - a, L = b - a;
  return (
    <AbsoluteFill>
      <Cielo dia={.9} seed={8} />
      <Sol u={io(P(lt, 0, L)) * .8 + .1} />
      <Horizonte dia={1} />
      <svg width={1080} height={1920} style={{position: "absolute"}}>
        {[[220, .7, 0], [540, 1.05, 1], [860, .75, 2]].map(([x, s, k]) => <Girasol key={k} x={x} y={1640} s={s * sp(t, a + k * .15, 12)} dir={-1} t={t + k} alto={600} />)}
      </svg>
      <Etiquetas />
      <Chip x={540} y={640} t0={a + .5} txt="maduro: mira al oriente" col={COL.ambar} size={46} />
    </AbsoluteFill>
  );
};
// S9 · pregunta (comentarios)
const S9: React.FC<{a: number}> = ({a}) => {
  const t = useT();
  const items = ["1 · gotas", "2 · frijol", "3 · sudor", "4 · girasol"];
  return (
    <AbsoluteFill>
      <Cielo dia={.4} seed={9} />
      <Bokeh cols={[COL.cyan, COL.magenta, COL.ambar]} seed="q" />
      {items.map((it, k) => {
        const s = sp(t, a + .2 + k * .14, 10, 170);
        return <div key={k} style={{position: "absolute", left: 290 + (k % 2) * 500, top: 900 + Math.floor(k / 2) * 300, translate: "-50% -50%", scale: String(s * (1 + .03 * Math.sin(t * 5 + k))),
          fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#fff", background: "rgba(255,255,255,.1)", border: `5px solid ${[COL.cyan, COL.violeta, COL.rojo, COL.ambar][k]}`,
          borderRadius: 30, padding: "40px 34px", whiteSpace: "nowrap"}}>{it}</div>;
      })}
      <Chip x={540} y={1560} t0={a + 1} txt="escríbalo en los comentarios 👇" col={MARCA.lima} size={42} />
    </AbsoluteFill>
  );
};
// S10 · fondo para el «Síganos»
const S10: React.FC = () => (
  <AbsoluteFill>
    <Cielo dia={.8} seed={10} />
    <Horizonte dia={1} />
  </AbsoluteFill>
);

export const PlantasSecretos: React.FC<{tl: Timeline}> = ({tl}) => {
  const {ST, end} = tl;
  const b = (i: number) => (i + 1 < ST.length ? ST[i + 1] : end + 3);
  const tRocio = tl.words.find((w) => w.w.startsWith("rocío"))?.t ?? ST[1] + 3;
  const lista = [
    {from: 0, to: ST[1], el: <S0 b={ST[1]} />, dir: "zoom" as const},
    {from: ST[1], to: ST[2], el: <S1 a={ST[1]} b={b(1)} tRocio={tRocio} />, dir: "up" as const},
    {from: ST[2], to: ST[3], el: <S2 a={ST[2]} b={b(2)} />, dir: "left" as const},
    {from: ST[3], to: ST[4], el: <S3 a={ST[3]} b={b(3)} />, dir: "zoom" as const},
    {from: ST[4], to: ST[5], el: <S4 a={ST[4]} b={b(4)} />, dir: "up" as const},
    {from: ST[5], to: ST[6], el: <S5 a={ST[5]} b={b(5)} />, dir: "left" as const},
    {from: ST[6], to: ST[7], el: <S6 a={ST[6]} b={b(6)} />, dir: "zoom" as const},
    {from: ST[7], to: ST[8], el: <S7 a={ST[7]} b={b(7)} />, dir: "up" as const},
    {from: ST[8], to: ST[9], el: <S8 a={ST[8]} b={b(8)} />, dir: "left" as const},
    {from: ST[9], to: ST[10], el: <S9 a={ST[9]} />, dir: "zoom" as const},
    {from: ST[10], to: end + 3, el: <S10 />, dir: "up" as const},
  ];
  const datos = [ST[1], ST[3], ST[4], ST[6]];
  return (
    <AbsoluteFill style={{background: COL.bg1}}>
      <Camara tl={tl} temblores={datos}>
        <Escenas lista={lista} />
      </Camara>
      {datos.map((d, i) => <Numero key={i} n={i + 1} total={4} t0={d} />)}
      <Vineta />
      <Grano />
      <Subtitulos tl={tl} />
      <Puntos inicios={datos} />
      <Progreso tl={tl} />
      <AvisoSeguir t0={ST[4] + 2.4} />
      <Seguir t0={ST[10]} t1={end + .2} />
      <Firma tl={tl} msg="Síganos para más datos así de su finca." />
    </AbsoluteFill>
  );
};
