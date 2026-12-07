import { z } from "zod";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type Anthropic from "@anthropic-ai/sdk";
import { anthropic, baseParams } from "../claude.ts";
import { config } from "../config.ts";
import type { Product } from "../catalog/products.ts";
import { checkPicture } from "../listings/pictures.ts";
import { loadRecord, saveRecord } from "../store.ts";

/**
 * Investigación profunda del producto REAL (sin generar imágenes):
 *  1. Busca en internet el mismo producto (fabricante, mayoristas, catálogos de importadores)
 *     partiendo del nombre, la descripción y la foto del proveedor.
 *  2. Junta fotos reales de ese mismo producto y su ficha técnica verificable.
 *  3. Verifica cada foto con visión contra la foto del proveedor: mismo producto, sin marcas
 *     de agua, sin logos o marcas de terceros, preferible fondo blanco.
 * Se excluyen publicaciones de otros vendedores de MercadoLibre: copiar sus fotos genera
 * denuncias y la baja de la publicación.
 */

const BLOCKED_DOMAINS = [
  "mercadolibre.com.co", "mercadolibre.com", "mercadolibre.com.mx", "mercadolibre.com.ar",
  "mercadolibre.cl", "mercadolibre.com.pe", "mercadolivre.com.br", "mercadolibre.com.uy",
];

const CandidatesSchema = z.object({
  sameProductFound: z.boolean().describe("¿Se encontró en internet el mismo producto (no uno parecido)?"),
  productName: z.string().describe("Nombre genérico correcto del producto en español de Colombia"),
  searchTerms: z.array(z.string()).describe("Cómo lo buscan los compradores (términos reales)"),
  specs: z.array(z.object({ name: z.string(), value: z.string(), source: z.string().describe("URL de donde sale el dato") }))
    .describe("Solo especificaciones que aparecen en fuentes del mismo producto o en la descripción del proveedor"),
  packageContents: z.array(z.string()),
  imageCandidates: z.array(z.object({ url: z.string(), pageUrl: z.string(), note: z.string() }))
    .describe("URLs directas de imagen (jpg/png/webp) del MISMO producto"),
  conflicts: z.array(z.string()).describe("Datos que no coinciden entre fuentes o con el proveedor"),
});

const VerdictSchema = z.object({
  verdicts: z.array(z.object({
    index: z.number().int(),
    sameProduct: z.boolean(),
    whiteBackground: z.boolean(),
    watermarkOrForeignBrand: z.boolean().describe("Marca de agua, logo de otra tienda o marca registrada visible"),
    hasTextOverlay: z.boolean(),
    kind: z.enum(["principal", "detalle", "uso_instalado", "medidas", "empaque", "colores", "otro"]),
  })),
});

export interface ProductIntel {
  family: string;
  sameProductFound: boolean;
  productName: string;
  searchTerms: string[];
  specs: { name: string; value: string; source: string }[];
  packageContents: string[];
  pictures: { url: string; kind: string; whiteBackground: boolean; pageUrl: string }[];
  conflicts: string[];
  researchedAt: string;
}

/** Identificador de familia: las variantes de color del mismo producto comparten investigación. */
export function familyOf(product: Product): string {
  const m = product.sku.match(/^DROPI-(\d+)/);
  return m ? `DROPI-${m[1]}` : product.sku;
}

function textOf(content: Anthropic.Beta.BetaContentBlock[]): string {
  return content.filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text").map((b) => b.text).join("\n");
}

async function searchWeb(product: Product): Promise<string> {
  const supplierPhoto = product.pictures[0];
  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (supplierPhoto) content.push({ type: "image", source: { type: "url", url: supplierPhoto } });
  content.push({
    type: "text",
    text: `Producto de mi proveedor (esta es la fuente de verdad):
Nombre: ${product.name}
Descripción del proveedor: ${product.notes ?? "(sin descripción)"}
${supplierPhoto ? "Arriba está la foto del proveedor." : ""}

Tarea:
1. Busca en internet ESTE MISMO producto (misma forma, mismo modelo): fabricantes, mayoristas, catálogos de importadores, tiendas de repuestos. No busques en MercadoLibre.
2. Abre las páginas más prometedoras y saca URLs DIRECTAS de imagen (que terminen en .jpg, .jpeg, .png o .webp o sean de un CDN de imágenes) del mismo producto. Prioriza fondo blanco, luego detalle, instalado en el vehículo, medidas y empaque. Hasta 12.
3. Anota especificaciones técnicas reales (voltaje, potencia, material, medidas, contenido) SOLO si aparecen en una fuente del mismo producto o en la descripción del proveedor, con su URL.
4. Si una fuente contradice al proveedor, manda el proveedor y anota el conflicto.
5. Cómo lo buscan los compradores en Colombia.
Si no encuentras el mismo producto, dilo; no rellenes con productos parecidos.`,
  });

  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content }];
  const tools: Anthropic.Beta.BetaToolUnion[] = [
    { type: "web_search_20260318", name: "web_search", max_uses: 8, blocked_domains: BLOCKED_DOMAINS },
    { type: "web_fetch_20260318", name: "web_fetch", max_uses: 8, blocked_domains: BLOCKED_DOMAINS },
  ] as Anthropic.Beta.BetaToolUnion[];

  let out = "";
  for (let i = 0; i < 4; i++) {
    const stream = anthropic.beta.messages.stream({ ...baseParams, max_tokens: 32000, tools, messages });
    const res = await stream.finalMessage();
    out += "\n" + textOf(res.content);
    if (res.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: res.content });
  }
  return out.trim();
}

async function structure(product: Product, findings: string) {
  const res = await anthropic.beta.messages.parse({
    ...baseParams,
    max_tokens: 16000,
    messages: [{
      role: "user",
      content: `Convierte estos hallazgos de investigación sobre "${product.name}" al formato pedido. No agregues nada que no esté en los hallazgos o en la descripción del proveedor.\n\nDescripción del proveedor:\n${product.notes ?? "(sin descripción)"}\n\nHallazgos:\n${findings}`,
    }],
    output_config: { ...baseParams.output_config, format: betaZodOutputFormat(CandidatesSchema) },
  });
  if (!res.parsed_output) throw new Error(`Investigación sin formato (stop_reason=${res.stop_reason})`);
  return res.parsed_output;
}

async function verifyImages(product: Product, urls: string[]) {
  const ref = product.pictures[0];
  if (!ref || urls.length === 0) return [];
  const content: Anthropic.Beta.BetaContentBlockParam[] = [
    { type: "text", text: "Imagen de referencia (foto del proveedor):" },
    { type: "image", source: { type: "url", url: ref } },
  ];
  urls.forEach((u, i) => {
    content.push({ type: "text", text: `Candidata ${i}:` }, { type: "image", source: { type: "url", url: u } });
  });
  content.push({ type: "text", text: `Para cada candidata dime si es EXACTAMENTE el mismo producto que la referencia (no uno parecido), si tiene fondo blanco, si tiene marca de agua o logo de otra tienda o marca, si tiene texto encima, y qué tipo de foto es. Producto: ${product.name}.` });
  const res = await anthropic.beta.messages.parse({
    ...baseParams,
    max_tokens: 8000,
    messages: [{ role: "user", content }],
    output_config: { ...baseParams.output_config, format: betaZodOutputFormat(VerdictSchema) },
  });
  return res.parsed_output?.verdicts ?? [];
}

/** Investiga (o lee de caché) la familia del producto. */
export async function researchProduct(product: Product, opts: { refresh?: boolean } = {}): Promise<ProductIntel> {
  const family = familyOf(product);
  const cached = loadRecord<ProductIntel>("intel", family);
  const maxAgeMs = config.photoSearch.cacheDays * 86_400_000;
  if (cached && !opts.refresh && Date.now() - Date.parse(cached.researchedAt) < maxAgeMs) return cached;

  const findings = await searchWeb(product);
  const cand = await structure(product, findings);

  // Tamaño mínimo (500 px) antes de gastar visión.
  const sized = await Promise.all(cand.imageCandidates.slice(0, 12).map(async (c) => ({ c, check: await checkPicture(c.url) })));
  const usable = sized.filter((s) => s.check.ok);
  let verdicts: Awaited<ReturnType<typeof verifyImages>> = [];
  try {
    verdicts = await verifyImages(product, usable.map((s) => s.c.url));
  } catch {
    verdicts = []; // si la verificación falla no se usa ninguna foto externa
  }
  const pictures = verdicts
    .filter((v) => v.sameProduct && !v.watermarkOrForeignBrand && usable[v.index])
    .map((v) => ({ url: usable[v.index]!.c.url, pageUrl: usable[v.index]!.c.pageUrl, kind: v.kind, whiteBackground: v.whiteBackground && !v.hasTextOverlay }))
    .sort((a, b) => Number(b.whiteBackground) - Number(a.whiteBackground));

  const intel: ProductIntel = {
    family,
    sameProductFound: cand.sameProductFound,
    productName: cand.productName,
    searchTerms: cand.searchTerms,
    specs: cand.specs,
    packageContents: cand.packageContents,
    pictures,
    conflicts: cand.conflicts,
    researchedAt: new Date().toISOString(),
  };
  saveRecord("intel", family, intel);
  return intel;
}

/**
 * Combina fotos: primero una foto real de fondo blanco (portada), luego las del proveedor y el resto
 * de las verificadas. Sin duplicados, máximo 10.
 */
export function mergePictures(supplier: string[], intel: ProductIntel | null): string[] {
  const verified = intel?.pictures ?? [];
  const cover = verified.filter((p) => p.whiteBackground).map((p) => p.url);
  const rest = verified.filter((p) => !p.whiteBackground).map((p) => p.url);
  return [...new Set([...cover.slice(0, 1), ...supplier, ...cover.slice(1), ...rest])].slice(0, 10);
}

/** Ficha verificada en texto, para que el copy use SOLO datos reales. */
export function intelNotes(intel: ProductIntel | null): string {
  if (!intel) return "";
  const lines = [
    `Nombre genérico: ${intel.productName}`,
    intel.searchTerms.length ? `Así lo buscan los compradores: ${intel.searchTerms.join(", ")}` : "",
    ...intel.specs.map((s) => `- ${s.name}: ${s.value}`),
    intel.packageContents.length ? `Contenido del paquete: ${intel.packageContents.join(", ")}` : "",
    intel.conflicts.length ? `Datos en conflicto (NO usar): ${intel.conflicts.join("; ")}` : "",
  ].filter(Boolean);
  return `\n\nFicha verificada en internet (mismo producto):\n${lines.join("\n")}`;
}
