// Genera el kit de las primeras 20 publicaciones (subida manual o por la extensión de Chrome).
// Reglas del dueño: parte SIEMPRE del precio del proveedor (nunca el sugerido), todo con envío gratis,
// 15% neto mínimo y además mínimo $10.000 netos por venta, sin publicidad, publicación Clásica.
// Uso: npx tsx tools/kit20.ts  -> escribe data/kit20.json (luego tools/kit20_fotos.py arma las fotos)
import fs from "node:fs";
import { breakdown, priceForMargin, charmPrice, cheaperEqualOrBetter } from "../src/pricing/engine.ts";

const MIN_MARGIN = 0.15;
const MIN_NET = 10_000;
const SHIPPING = 12_000; // envío gratis en TODAS: lo pagamos nosotros siempre

const cat: any[] = JSON.parse(fs.readFileSync("data/catalogo-redslight.json", "utf8"));
// Productos que no estaban en el catálogo guardado (costo verificado en Dropi el 2026-12-09).
cat.push({ sku: "DROPI-2168949", name: "U50 kit exploradoras con ojo de diablo", unitCost: 39900, stock: 539,
  pictures: ["https://d39ru7awumhhs2.cloudfront.net/colombia/products/2168949/1780576555IMG_1773.jpeg"] });

const mk = (u: number): any => ({
  unitCost: u, commissionRate: 0.14, fixedFee: (p: number) => (p < 60000 ? 3000 : 0),
  shippingCost: () => SHIPPING, taxRate: 0.015, vatRate: 0.19, incomeTaxRate: 0.35,
  adsRate: 0, returnsRate: 0,
  risk: { returnRate: 0.05, claimRate: 0.02, damageRate: 0.01, warrantyRate: 0.01, unsellableShare: 0.3,
    returnShippingCost: 12000, incidentHandlingCost: 3000, packagingCost: 1500 },
});

type L = { sku: string; pack?: number; fixed?: number; title: string; category: string;
  variantLabel?: string; hook: string; bullets: string[]; includes: string; check?: string;
  photo: { crop?: number[][]; whiten?: number[]; bg?: string } };

const EXPLO = "Accesorios para Vehículos > Iluminación > Exploradoras";
const L: L[] = [
  { sku: "DROPI-2369870-", pack: 2, fixed: 99900, title: "Par Pepinos Tipo Sol 12v 24v Led Camión Furgón Tractomula",
    category: "Accesorios para Vehículos > Iluminación > Luces laterales", variantLabel: "Color de la luz",
    hook: "Dale a tu camión o furgón ese look que se ve desde lejos: par de pepinos tipo sol que funcionan en 12 y 24 voltios.",
    bullets: ["Sirven para 12v y 24v: camión, furgón, tractomula, bus o camioneta", "Vienen en PAR: 2 unidades del mismo color", "8 colores: azul, hielo, morado, rosado, rojo, blanco, naranja y verde", "Más visibilidad y presencia en carretera de noche"],
    includes: "2 pepinos tipo sol del color que elijas.", photo: {} },
  { sku: "DROPI-2097363-2026091", title: "Par Exploradoras Led Slim 4 Lupas Con Regulador Moto Carro",
    category: EXPLO, hook: "Ilumina el camino como debe ser: par de exploradoras slim de alta gama, 4 lupas, con regulador de intensidad.",
    bullets: ["4 lupas por exploradora", "Con regulador: tú decides cuánta luz necesitas", "Diseño slim que se ve elegante en moto o carro", "Viene en PAR (2 exploradoras)"],
    includes: "2 exploradoras slim de 4 lupas + regulador.", check: "Confirmar voltaje y si trae cableado.", photo: {} },
  { sku: "DROPI-2097363-2026089", title: "Par Exploradoras Led Slim 2 Lupas Con Regulador Moto Carro",
    category: EXPLO, hook: "Luz potente en formato compacto: par de exploradoras slim de 2 lupas con regulador.",
    bullets: ["2 lupas por exploradora", "Con regulador de intensidad", "Diseño slim para moto o carro", "Viene en PAR (2 exploradoras)"],
    includes: "2 exploradoras slim de 2 lupas + regulador.", check: "Confirmar voltaje y si trae cableado.", photo: {} },
  { sku: "DROPI-1772083", title: "Par Exploradoras Led 3 Lupas Luz Federal Moto Carro U86",
    category: EXPLO, hook: "Tres lupas por exploradora y modos de luz que se hacen notar.",
    bullets: ["3 lupas por exploradora", "Varios modos de luz, incluido efecto federal", "Viene en PAR", "Para moto o carro"],
    includes: "2 exploradoras U86.", check: "Confirmar voltaje.", photo: { crop: [[0.2, 0.15, 0.8, 0.68], [0, 0.71, 1, 1]] } },
  { sku: "DROPI-2369779-", title: "Par Bombillos Led M8 Pro Carro Moto H7 H11 H1 H3 9005",
    category: "Accesorios para Vehículos > Iluminación > Bombillos", variantLabel: "Referencia",
    hook: "Cambia la luz amarilla vieja por led M8 Pro y nota la diferencia desde la primera noche.",
    bullets: ["Viene en PAR (2 bombillos)", "Referencias: H7, H11, H1, H3, 9005 y 880", "Para carro o moto"],
    includes: "2 bombillos led M8 Pro de la referencia elegida.", check: "La H4 cuesta más: va en otra publicación.", photo: {} },
  { sku: "DROPI-1619353", title: "Alarma Para Moto Con Encendido A Distancia Y 2 Controles",
    category: "Accesorios para Motos > Seguridad > Alarmas",
    hook: "Duerme tranquilo: alarma para moto con encendido a distancia.",
    bullets: ["Enciende tu moto a distancia", "Sirena incluida", "2 controles remotos", "Kit completo con cableado"],
    includes: "Central, sirena, 2 controles y cableado (según foto).", check: "Confirmar contenido exacto y voltaje.", photo: {} },
  { sku: "DROPI-2168949", title: "Kit Exploradoras Led Con Ojo De Diablo Para Moto U50",
    category: EXPLO, hook: "Luz blanca potente y ojo de diablo rojo: el look más agresivo para tu moto.",
    bullets: ["Kit de exploradoras con ojo de diablo", "Abrazaderas para montar en la moto", "Viene en PAR"],
    includes: "2 exploradoras U50 con ojo de diablo.", check: "Confirmar si trae switch y cableado.", photo: {} },
  { sku: "DROPI-2091611", title: "Par Exploradoras Led 4 Proyectores Moto Carro 70mm Bb2393",
    category: EXPLO, hook: "Cuatro proyectores en cada exploradora: luz concentrada que alumbra lejos.",
    bullets: ["4 proyectores por exploradora", "Medidas: 70 mm alto x 58 mm ancho x 40 mm fondo", "Viene en PAR", "Para moto o carro"],
    includes: "2 exploradoras BB2393.", check: "Confirmar voltaje.", photo: {} },
  { sku: "DROPI-2369626", title: "Par Exploradoras Led 4 Lupas Mini Dual Color Moto Carro H93",
    category: EXPLO, hook: "Mini en tamaño, grandes en luz: exploradoras de 4 lupas con dos colores.",
    bullets: ["4 lupas por exploradora", "Dual color: blanco y amarillo", "Viene en PAR", "Para moto o carro"],
    includes: "2 exploradoras H93.", check: "Confirmar voltaje y modos.", photo: {} },
  { sku: "DROPI-1772079", title: "Par Exploradoras Led 4 Lupas Moto Carro Varios Modos H182-4",
    category: EXPLO, hook: "Exploradoras de 4 lupas con varios colores y modos para cada situación.",
    bullets: ["4 lupas por exploradora", "Varios modos y colores de luz", "Viene en PAR"],
    includes: "2 exploradoras H182-4.", check: "Confirmar voltaje y modos.", photo: { crop: [[0.15, 0.12, 0.92, 0.62], [0, 0.67, 1, 1]] } },
  { sku: "DROPI-1772080", title: "Par Exploradoras Led 6 Lupas Dual Color Moto Carro H182-6",
    category: EXPLO, hook: "Seis lupas por exploradora: la barra de luz que tu moto o carro necesita.",
    bullets: ["6 lupas por exploradora", "Dual color y varios modos", "Viene en PAR"],
    includes: "2 exploradoras H182-6.", check: "Confirmar voltaje.", photo: { crop: [[0.15, 0.15, 0.95, 0.55], [0, 0.57, 1, 1]] } },
  { sku: "DROPI-1065367", title: "Kit 4 Direccionales Led Secuenciales Para Moto Ref 1534",
    category: "Accesorios para Motos > Iluminación > Direccionales",
    hook: "Juego completo de 4 direccionales led para renovar tu moto.",
    bullets: ["Kit x 4 direccionales", "Luz led con diseño moderno"],
    includes: "4 direccionales ref 1534.", check: "Confirmar si son secuenciales; si no, quitar 'Secuenciales' del título.", photo: { crop: [[0, 0, 1, 0.58], [0, 0.6, 1, 1]] } },
  { sku: "DROPI-586970", title: "Spoiler Led Para Baúl Carro Fibra Tipo Carbono Luz Stop",
    category: "Accesorios para Vehículos > Exterior > Spoilers",
    hook: "Dale a la parte trasera de tu carro un look deportivo con luz led integrada.",
    bullets: ["Acabado tipo carbono", "Luz led integrada", "Se instala en el baúl"],
    includes: "1 spoiler led.", check: "Confirmar largo, si es universal y si la luz funciona como stop/direccional.", photo: {} },
  { sku: "DROPI-666746-", title: "Gancho De Remolque Trasero Lujo Aluminio Para Carro",
    category: "Accesorios para Vehículos > Exterior", variantLabel: "Color",
    hook: "Estilo deportivo para tu carro: gancho de remolque trasero de lujo.",
    bullets: ["Colores: negro, verde, azul y rojo", "Incluye tornillería"],
    includes: "1 gancho de remolque con tornillería.", check: "Confirmar material y si es funcional o decorativo.", photo: { whiten: [0, 0, 0.25, 0.08] } },
  { sku: "DROPI-2374746", title: "Alarma Doble Vía Para Moto Con Encendido A Distancia",
    category: "Accesorios para Motos > Seguridad > Alarmas",
    hook: "Tu control vibra si alguien toca tu moto: alarma de doble vía con encendido a distancia.",
    bullets: ["Doble vía: el control te avisa", "Encendido a distancia", "Modo búsqueda y modo silencioso", "Se apaga si intentan robarla", "Hasta 200 metros de señal"],
    includes: "Central, sirena, controles y cableado (según foto).", photo: {} },
  { sku: "DROPI-666665", title: "Exploradoras Calavera Led Dual Color Para Moto Custom",
    category: EXPLO, hook: "Exploradoras en forma de calavera: imposible no mirar tu moto.",
    bullets: ["Diseño calavera", "Dual color", "Para moto"],
    includes: "Exploradoras calavera.", check: "Confirmar si es par o unidad (el nombre del proveedor no lo dice).", photo: { crop: [[0, 0.5, 1, 1]] } },
  { sku: "DROPI-2138449", title: "Exploradora Lineal Pro 4 Lupas Dual Color Moto Carro",
    category: EXPLO, hook: "Lineal, potente y con dos colores de luz: exploradora pro de 4 lupas.",
    bullets: ["4 lupas", "Dual color", "Para moto o carro"],
    includes: "Exploradora lineal pro 4 lupas.", check: "Confirmar si es par o unidad (la foto muestra 2).", photo: {} },
  { sku: "DROPI-1772055", title: "Radio Para Carro 1 Din Mp3 Usb Bluetooth Con Control Ref 950",
    category: "Accesorios para Vehículos > Audio > Radios",
    hook: "Música para cada viaje: radio 1 DIN con USB y control remoto.",
    bullets: ["1 DIN", "Radio FM, USB y MP3", "Bluetooth", "Incluye control remoto y arnés"],
    includes: "Radio, control remoto, cables y manual (según foto).", check: "Confirmar Bluetooth.", photo: {} },
  { sku: "DROPI-1948669", title: "Kit 3 Cornetas De Aire Con Compresor Camión Carro Moto",
    category: "Accesorios para Vehículos > Pitos y bocinas",
    hook: "Que te escuchen en carretera: 3 cornetas de aire con su compresor.",
    bullets: ["3 cornetas", "Compresor incluido", "Con manguera, relé y tornillería"],
    includes: "3 cornetas, compresor, manguera, relé y accesorios (según foto).", check: "Confirmar voltaje (12v/24v).", photo: {} },
  { sku: "DROPI-1065501", title: "Par Exploradoras Led 4 Lupas Aluminio Blanca Ámbar Moto",
    category: EXPLO, hook: "Cuerpo de aluminio y 4 lupas: exploradoras hechas para trabajar duro.",
    bullets: ["4 lupas por exploradora", "Carcasa de aluminio", "Luz blanca y ámbar", "Viene en PAR"],
    includes: "2 exploradoras de aluminio.", check: "Confirmar voltaje y si la ámbar es otra exploradora o un modo.", photo: {} },
  { sku: "DROPI-2029974", title: "Par Exploradoras Led 3 Lupas Con Capa Moto Carro Bb1731-3",
    category: EXPLO, hook: "Tres lupas por exploradora con capa protectora: luz potente con estilo robusto.",
    bullets: ["3 lupas por exploradora", "Capa superior protectora", "Base con tornillo para montaje", "Viene en PAR"],
    includes: "2 exploradoras BB1731-3.", check: "Confirmar voltaje y colores de luz.", photo: {} },
];

// Solo productos con stock alto Y ventas comprobadas en Dropi (Dropkiller, 8-dic-2026): unidades vendidas en total / últimos 30 días.
const DEMAND: Record<string, [number, number]> = {
  "DROPI-2369870-": [42, 42], "DROPI-2097363-2026091": [1206, 0], "DROPI-2097363-2026089": [1206, 0],
  "DROPI-1619353": [3525, 15], "DROPI-2029974": [1587, 113], "DROPI-2138449": [1103, 750],
  "DROPI-1772055": [838, 55], "DROPI-1065367": [585, 0], "DROPI-2168949": [482, 30], "DROPI-2091611": [241, 0],
};
const ACTIVE = L.filter((l) => l.sku in DEMAND);

const exclude: Record<string, string[]> = { "DROPI-2369779-": ["H4"] };
const out = ACTIVE.map((l, i) => {
  let items = cat.filter((x) => x.sku === l.sku || (l.sku.endsWith("-") && x.sku.startsWith(l.sku)));
  for (const e of exclude[l.sku] ?? []) items = items.filter((x) => !x.name.toLowerCase().endsWith(e.toLowerCase()));
  if (!items.length) throw new Error("sin match " + l.sku);
  const pack = l.pack ?? 1;
  const cost = Math.max(...items.map((x) => x.unitCost)) * pack;
  const c = mk(cost);
  let price = l.fixed ?? charmPrice(priceForMargin(MIN_MARGIN, c)!, "COP");
  if (!l.fixed) { const lo = cheaperEqualOrBetter(price, c, MIN_MARGIN, "COP"); if (lo) price = lo; }
  while (!l.fixed && breakdown(price, c).netProfit < MIN_NET) price += 1000;
  const b = breakdown(price, c);
  const base = items[0].name.split(" ").slice(0, 3).join(" ");
  const variants = items.map((x) => ({ sku: x.sku + (pack > 1 ? `-X${pack}` : ""),
    label: items.length > 1 ? x.name.split(" ").slice(-1)[0] : "Único",
    stock: Math.floor(x.stock / pack), cost: x.unitCost * pack }));
  const description = [
    l.hook, "",
    "✅ LO QUE TE LLEVAS:", ...l.bullets.map((s) => "• " + s), "",
    "📦 INCLUYE: " + l.includes, "",
    "🚚 ENVÍO GRATIS a toda Colombia.",
    "🛡️ Garantía de 30 días por defectos de fábrica.",
    "❓ ¿Dudas sobre la referencia o la instalación en tu vehículo? Pregúntanos antes de comprar y te respondemos rápido.", "",
    "👉 Haz clic en COMPRAR y recíbelo en la puerta de tu casa.",
  ].join("\n");
  return { n: i + 1, title: l.title, titleLen: l.title.length, category: l.category, price, cost,
    net: Math.round(b.netProfit), margin: +(b.margin * 100).toFixed(1), freeShipping: true,
    listingType: "Clásica", condition: "Nuevo", variantLabel: l.variantLabel ?? null, variants,
    stockTotal: variants.reduce((a, v) => a + v.stock, 0), source: items[0].pictures[0], photo: l.photo,
    description, check: l.check ?? null, base, sold: DEMAND[l.sku] };
});
for (const o of out) {
  if (o.titleLen > 60) throw new Error("título largo: " + o.title);
  if (o.net < MIN_NET || o.margin < MIN_MARGIN * 100 - 0.05) throw new Error("no cumple utilidad: " + o.title);
}
fs.writeFileSync("data/kit20.json", JSON.stringify(out, null, 1));
console.log(out.map((o) => `${o.n}. ${o.title} | costo ${o.cost} -> ${o.price} neto ${o.net} (${o.margin}%) v${o.variants.length} st${o.stockTotal}`).join("\n"));
