// Genera el kit de las primeras 20 publicaciones (subida manual o por la extensión de Chrome).
// Precio: parte del costo del proveedor, 15% neto mínimo, sin publicidad, Clásica 14%.
// Uso: npx tsx tools/kit20.ts  -> escribe data/kit20.json
import fs from "node:fs";
import { breakdown, priceForMargin, charmPrice, cheaperEqualOrBetter } from "../src/pricing/engine.ts";

const cat: any[] = JSON.parse(fs.readFileSync("data/catalogo-redslight.json", "utf8"));
const mk = (u: number): any => ({
  unitCost: u, commissionRate: 0.14, fixedFee: (p: number) => (p < 60000 ? 3000 : 0),
  shippingCost: (p: number) => (p >= 60000 ? 12000 : 0), taxRate: 0.015, vatRate: 0.19, incomeTaxRate: 0.35,
  adsRate: 0, returnsRate: 0,
  risk: { returnRate: 0.05, claimRate: 0.02, damageRate: 0.01, warrantyRate: 0.01, unsellableShare: 0.3,
    returnShippingCost: 12000, incidentHandlingCost: 3000, packagingCost: 1500 },
});

type L = { match: string; exclude?: string[]; pack?: number; fixed?: number; title: string; category: string;
  variantLabel?: string; hook: string; bullets: string[]; includes: string; use: string; check?: string };

const COLOR = /\s+(AZUL|HIELO|MORADO|ROSADO|ROJO|BLANCO|NARANJA|VERDE|AMARILLO|NEGRO|PLATA|TORNASOL|ROSA)\s*$/i;

const L: L[] = [
  { match: "PEPINO TIPO SOL", pack: 2, fixed: 99900, title: "Par Pepinos Tipo Sol 12v 24v Led Camión Furgón Tractomula",
    category: "Accesorios para Vehículos > Iluminación > Luces laterales / plafones", variantLabel: "Color de la luz",
    hook: "Dale a tu camión o furgón ese look que se ve desde lejos: par de pepinos tipo sol que funcionan en 12 y 24 voltios.",
    bullets: ["Sirven para 12v y 24v: camión, furgón, tractomula, bus o camioneta", "Vienen en PAR: 2 unidades del mismo color", "8 colores para elegir: azul, hielo, morado, rosado, rojo, blanco, naranja y verde", "Más visibilidad y presencia en carretera de noche"],
    includes: "2 pepinos tipo sol del color que elijas.", use: "camiones y furgones" },
  { match: "BB696 LATERALES PARA CAMION", title: "Luz Lateral Led Para Camión Furgón Tractomula Bb696",
    category: "Accesorios para Vehículos > Iluminación > Luces laterales", variantLabel: "Color",
    hook: "Marca los costados de tu camión y hazte ver en carretera: lateral led BB696.",
    bullets: ["Diseñada para camión, furgón y tractomula", "Colores: verde, azul o blanco", "Ayuda a que otros conductores te vean de noche"],
    includes: "1 luz lateral BB696 del color elegido.", use: "camiones y furgones", check: "Confirmar voltaje (12v/24v) y si es unidad o par en la ficha de Dropi." },
  { match: "Par explo slim Alta gama con regulador", title: "Par Exploradoras Led Slim Alta Gama Con Regulador Moto Carro",
    category: "Accesorios para Vehículos > Iluminación > Exploradoras", variantLabel: "Número de lupas",
    hook: "Ilumina el camino como debe ser: par de exploradoras slim de alta gama con regulador de intensidad.",
    bullets: ["Diseño slim que se ve elegante en moto o carro", "Con regulador: tú decides cuánta luz necesitas", "Disponible en 2 o 4 lupas", "Viene en PAR (2 exploradoras)"],
    includes: "2 exploradoras slim + regulador.", use: "moto y carro", check: "Confirmar voltaje, potencia y si trae cableado/switch en la ficha de Dropi." },
  { match: "Bb2381 kit exploradoras slim con switch", title: "Kit Exploradoras Led Slim Con Switch Para Moto Y Carro",
    category: "Accesorios para Vehículos > Iluminación > Exploradoras",
    hook: "Kit completo para instalar y salir rodando: exploradoras slim con switch incluido.",
    bullets: ["Kit con switch para encender y apagar fácil", "Diseño slim para moto o carro", "Más luz para carretera y trocha"],
    includes: "Kit de exploradoras slim con switch.", use: "moto y carro", check: "Confirmar cuántas exploradoras trae el kit y voltaje." },
  { match: "ref u86 par exploradora 3 lupas federal", title: "Par Exploradoras Led 3 Lupas Luz Federal Moto Carro U86",
    category: "Accesorios para Vehículos > Iluminación > Exploradoras",
    hook: "Tres lupas por exploradora y efecto federal: luz potente que se hace notar.",
    bullets: ["3 lupas por exploradora", "Función de luz tipo federal", "Viene en PAR", "Para moto o carro"],
    includes: "2 exploradoras U86.", use: "moto y carro", check: "Confirmar colores del modo federal y voltaje." },
  { match: "M8PRO par bombillos led", exclude: ["H4"], title: "Par Bombillos Led M8 Pro Carro Moto H7 H11 H1 H3 9005",
    category: "Accesorios para Vehículos > Iluminación > Bombillos", variantLabel: "Referencia de bombillo",
    hook: "Cambia la luz amarilla vieja por led M8 Pro y nota la diferencia desde la primera noche.",
    bullets: ["Viene en PAR (2 bombillos)", "Referencias: H7, H11, H1, H3, 9005 y 880", "Para carro o moto", "Elige la referencia que usa tu vehículo"],
    includes: "2 bombillos led M8 Pro de la referencia elegida.", use: "carro y moto", check: "La H4 cuesta más (55.000): publicarla aparte. Confirmar potencia/lúmenes reales." },
  { match: "LM21 KIT MODULOS 3 LED X 10", title: "Kit 10 Módulos Led 3 Led Para Carro Moto Camión Decoración",
    category: "Accesorios para Vehículos > Iluminación > Módulos led",
    hook: "Diez módulos led para decorar e iluminar donde quieras: carro, moto o camión.",
    bullets: ["Kit x 10 unidades", "3 led por módulo", "Ideal para decorar bajos, cabina, carrocería o letreros"],
    includes: "10 módulos de 3 led.", use: "carro, moto y camión", check: "Confirmar voltaje (12v) y color." },
  { match: "REF M12-FLASH MODULO 12 LED FLASH X 10", title: "Kit 10 Módulos 12 Led Flash Para Camión Carro Moto Colores",
    category: "Accesorios para Vehículos > Iluminación > Módulos led", variantLabel: "Color",
    hook: "Luz que llama la atención: 10 módulos de 12 led con efecto flash.",
    bullets: ["Kit x 10 unidades", "12 led por módulo con efecto flash", "Colores: hielo, azul, blanco, rojo y amarillo"],
    includes: "10 módulos M12 flash del color elegido.", use: "camión, carro y moto", check: "Confirmar voltaje." },
  { match: "REF LM21-12V MODULO 6 LED x 10", title: "Kit 10 Módulos Led 6 Led 12v Carro Moto Decoración Colores",
    category: "Accesorios para Vehículos > Iluminación > Módulos led", variantLabel: "Color",
    hook: "Diez módulos de 6 led a 12v para darle vida a tu carro o moto.",
    bullets: ["Kit x 10 unidades", "6 led por módulo, 12 voltios", "Colores: azul, rosado, rojo, amarillo, hielo y morado"],
    includes: "10 módulos LM21 de 6 led del color elegido.", use: "carro y moto" },
  { match: "Tapavalvulas X4 granada o cohete", title: "Tapa Válvulas X4 Granada O Cohete Para Carro Moto Lujo",
    category: "Accesorios para Vehículos > Llantas > Tapa válvulas", variantLabel: "Color y modelo",
    hook: "Un detalle pequeño que se nota: 4 tapa válvulas en forma de granada o cohete.",
    bullets: ["Juego x 4 unidades", "Modelos granada o cohete", "Colores: morado, plateado, dorado, negro, verde y más"],
    includes: "4 tapa válvulas del modelo y color elegido.", use: "carro y moto" },
  { match: "Ojos led carro moto", title: "Ojos Led Para Carro Y Moto Luz Decorativa Colores",
    category: "Accesorios para Vehículos > Iluminación > Luces decorativas", variantLabel: "Color",
    hook: "Dale personalidad a tu moto o carro con ojos led de color.",
    bullets: ["Para carro o moto", "Colores: rojo, verde, azul, blanco, morado y amarillo"],
    includes: "Ojos led del color elegido.", use: "carro y moto", check: "Confirmar si es unidad o par." },
  { match: "Modulos estacionarias moto black days", title: "Módulos Led Estacionarias Para Moto Luz Intermitente",
    category: "Accesorios para Motos > Iluminación",
    hook: "Hazte ver cuando te detienes: módulos de estacionarias para tu moto.",
    bullets: ["Diseñados para moto", "Función de estacionarias (intermitente)"],
    includes: "Módulos de estacionarias.", use: "moto", check: "Confirmar cuántos módulos trae y si incluye relé." },
  { match: "DIRECCIONALES MOTO REF 1713", title: "Direccionales Led Para Moto Luz Brillante Ref 1713",
    category: "Accesorios para Motos > Iluminación > Direccionales",
    hook: "Renueva las direccionales de tu moto con led: más visibles y con mejor estilo.",
    bullets: ["Para moto", "Luz led"],
    includes: "Direccionales ref 1713.", use: "moto", check: "Confirmar si es par o juego x4 y si es universal." },
  { match: "Par ojos de aguila colores", exclude: ["Azul"], title: "Par Ojos De Águila Led Para Carro Moto Luz Decorativa",
    category: "Accesorios para Vehículos > Iluminación > Luces decorativas",
    hook: "El clásico ojo de águila para decorar bajos, parrilla o moto.",
    bullets: ["Viene en PAR", "Para carro o moto"],
    includes: "2 ojos de águila led.", use: "carro y moto", check: "Azul solo tiene 1 en stock: se publica solo amarillo." },
  { match: "New Ojos led placa  3211", exclude: ["Morado"], title: "Ojos Led Para Placa Moto Carro 3211 Iluminación Placa",
    category: "Accesorios para Vehículos > Iluminación > Luces de placa", variantLabel: "Modelo",
    hook: "Placa visible y con estilo: ojos led 3211 para iluminar la placa.",
    bullets: ["Para placa de moto o carro", "4 modelos para elegir"],
    includes: "Ojos led de placa 3211 del modelo elegido.", use: "moto y carro" },
  { match: "tapatornillos kit x 30 piezas ref 705", exclude: ["plata", "rosa"], title: "Kit 30 Tapa Tornillos Para Moto Carro Lujo Colores Ref 705",
    category: "Accesorios para Vehículos > Tuning", variantLabel: "Color",
    hook: "30 tapa tornillos para darle acabado de lujo a tu moto o carro.",
    bullets: ["Kit x 30 piezas", "Colores: tornasol, rojo, naranja y verde"],
    includes: "30 tapa tornillos del color elegido.", use: "moto y carro" },
  { match: "Pack fusibles x 100 pcs", title: "Pack 100 Fusibles Para Carro Moto 10 15 20 25 30 Amperios",
    category: "Accesorios para Vehículos > Electricidad > Fusibles", variantLabel: "Amperaje",
    hook: "Nunca te quedes varado por un fusible: paquete de 100 unidades.",
    bullets: ["100 fusibles por paquete", "Amperajes: 10, 15, 20, 25 y 30"],
    includes: "100 fusibles del amperaje elegido.", use: "carro y moto", check: "Confirmar tipo (cuchilla estándar o mini)." },
  { match: "PAR COCUYOS T10 RGB CONTROL Y MEMORIA", title: "Par Cocuyos Led T10 Rgb Con Control Y Memoria Carro Moto",
    category: "Accesorios para Vehículos > Iluminación > Bombillos",
    hook: "Cambia de color cuando quieras desde el control: cocuyos T10 RGB con memoria.",
    bullets: ["Viene en PAR", "RGB: muchos colores con control", "Con memoria: recuerda el último color", "Rosca T10, para carro o moto"],
    includes: "2 cocuyos T10 RGB + control.", use: "carro y moto" },
  { match: "Bb2395 par", title: "Par Exploradoras Led Telescópicas Para Moto Carro Bb2395",
    category: "Accesorios para Vehículos > Iluminación > Exploradoras",
    hook: "Par de exploradoras led tipo telescopio: luz concentrada y look agresivo.",
    bullets: ["Viene en PAR", "Para moto o carro"],
    includes: "2 exploradoras BB2395.", use: "moto y carro", check: "Confirmar voltaje y si trae switch." },
  { match: "SIMULADOR DE GANCHO ARRASTRE", title: "Simulador Gancho De Arrastre Para Camioneta Carro Decorativo",
    category: "Accesorios para Vehículos > Exterior", variantLabel: "Forma",
    hook: "El look de gancho de arrastre sin complicarte: simulador decorativo.",
    bullets: ["Decorativo", "Formas: redondo o triángulo", "Para camioneta o carro"],
    includes: "1 simulador de gancho de la forma elegida.", use: "camioneta y carro", check: "Es decorativo: NO decir que sirve para remolcar." },
];

const out = L.map((l, i) => {
  let items = cat.filter((x) => x.name.toLowerCase().includes(l.match.toLowerCase()));
  for (const e of l.exclude ?? []) items = items.filter((x) => !x.name.toLowerCase().includes(e.toLowerCase()));
  if (!items.length) throw new Error("sin match " + l.match);
  const pack = l.pack ?? 1;
  const cost = Math.max(...items.map((x) => x.unitCost)) * pack;
  const c = mk(cost);
  let price = l.fixed ?? charmPrice(priceForMargin(0.15, c)!, "COP");
  if (!l.fixed) { const lo = cheaperEqualOrBetter(price, c, 0.15, "COP"); if (lo) price = lo; }
  const b = breakdown(price, c);
  const variants = items.map((x) => ({ sku: x.sku + (pack > 1 ? `-X${pack}` : ""),
    label: (x.name.match(COLOR)?.[1] ?? x.name.replace(l.match, "").trim()) || "Único",
    stock: Math.floor(x.stock / pack), cost: x.unitCost * pack }));
  const pictures = [...new Set(items.flatMap((x) => x.pictures))];
  const free = price >= 60000;
  const description = [
    l.hook, "",
    "✅ LO QUE TE LLEVAS:", ...l.bullets.map((s) => "• " + s), "",
    "📦 INCLUYE: " + l.includes, "",
    "🚚 " + (free ? "ENVÍO GRATIS a toda Colombia." : "Envío a toda Colombia."),
    "🛡️ Garantía de 30 días por defectos de fábrica.",
    "❓ ¿Dudas sobre la referencia o el color para tu vehículo? Pregúntanos antes de comprar y te respondemos rápido.", "",
    "👉 Haz clic en COMPRAR y recíbelo en la puerta de tu casa.",
  ].join("\n");
  return { n: i + 1, title: l.title, titleLen: l.title.length, category: l.category, price, cost,
    net: Math.round(b.netProfit), margin: +(b.margin * 100).toFixed(1), freeShipping: free,
    listingType: "Clásica", condition: "Nuevo", variantLabel: l.variantLabel ?? null, variants,
    stockTotal: variants.reduce((a, v) => a + v.stock, 0), pictures, description, use: l.use, check: l.check ?? null,
    costNote: items.some((x) => x.unitCost * pack !== cost) ? "Variantes con costos distintos: precio calculado con el más alto." : null };
});
for (const o of out) if (o.titleLen > 60) throw new Error("título largo: " + o.title);
fs.writeFileSync("data/kit20.json", JSON.stringify(out, null, 1));
console.log(out.map((o) => `${o.n}. ${o.title} | ${o.price} net ${o.net} (${o.margin}%) v${o.variants.length} st${o.stockTotal}`).join("\n"));
