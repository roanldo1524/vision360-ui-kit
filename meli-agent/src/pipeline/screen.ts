import fs from "node:fs";
import path from "node:path";
import { config } from "../config.ts";
import { MeliClient } from "../meli/client.ts";
import type { Product } from "../catalog/products.ts";
import { MarketResearch } from "../research/market.ts";
import { PriceQuoter } from "../pricing/quote.ts";
import type { Strategy } from "../pricing/engine.ts";
import { competitivenessGate, maxCostFor } from "./publishProduct.ts";
import { saveRecord, loadRecord } from "../store.ts";

export interface ScreenRow {
  sku: string;
  name: string;
  supplier?: string;
  supplierCost: number;
  price: number | null;
  netProfit: number | null;
  margin: number | null;
  marketMedian: number | null;
  competitors: number;
  positionVsMedian: number | null;
  verdict: string;
  publishable: boolean;
  /** Precio máximo de compra para quedar en la mediana con margen mínimo (para negociar). */
  maxSupplierCostAtMedian: number | null;
  /** Utilidad neta esperada al mes si vende `assumedMonthlyUnits` unidades. */
  monthlyNetAtAssumedVolume: number | null;
  note: string;
}

/**
 * Evalúa TODO el catálogo del proveedor sin publicar ni usar IA:
 * investigación + precio con costos e impuestos reales + regla de competitividad.
 * Ordena por utilidad neta esperada y deja el ranking para que el Publicador empiece por los mejores.
 */
export async function screenCatalog(
  meli: MeliClient,
  catalog: Product[],
  opts: { strategy?: Strategy; assumedMonthlyUnits?: number; concurrency?: number; log?: (s: string) => void } = {},
): Promise<{ rows: ScreenRow[]; reportFile: string }> {
  const log = opts.log ?? console.log;
  const units = opts.assumedMonthlyUnits ?? 10;
  const research = new MarketResearch(meli);
  const quoter = new PriceQuoter(meli);
  const rows: ScreenRow[] = [];
  let i = 0;

  const worker = async () => {
    while (i < catalog.length) {
      const p = catalog[i++]!;
      const base = { sku: p.sku, name: p.name, supplier: p.supplier, supplierCost: p.unitCost };
      try {
        const market = await research.research([p.name, p.brand].filter(Boolean).join(" "), p.categoryId);
        const cat = p.categoryId ?? market.category?.category_id;
        if (!cat) throw new Error("sin categoría");
        const q = await quoter.quote({ product: p, categoryId: cat, market: market.stats, strategy: opts.strategy });
        const gate = q.verdict === "impossible" ? "Costo imposible de rentabilizar" : competitivenessGate(q, market.stats);
        const median = market.stats?.median ?? null;
        rows.push({
          ...base,
          price: Number.isFinite(q.recommendedPrice) ? q.recommendedPrice : null,
          netProfit: q.breakdown.netProfit,
          margin: q.breakdown.margin,
          marketMedian: median,
          competitors: market.stats?.count ?? 0,
          positionVsMedian: q.positionVsMedian,
          verdict: q.verdict,
          publishable: !gate,
          maxSupplierCostAtMedian: median ? Math.round(maxCostFor(q, median)) : null,
          monthlyNetAtAssumedVolume: gate ? 0 : Math.round(q.breakdown.netProfit * units),
          note: gate ?? (market.stats ? "" : "Sin competencia comparable: validar demanda"),
        });
        log(`${gate ? "✘" : "✔"} ${p.sku} ${p.name.slice(0, 40)} → ${gate ? "descartado" : `${Math.round(q.recommendedPrice)} (${(q.breakdown.margin * 100).toFixed(1)} % neto)`}`);
      } catch (e) {
        rows.push({ ...base, price: null, netProfit: null, margin: null, marketMedian: null, competitors: 0, positionVsMedian: null,
          verdict: "error", publishable: false, maxSupplierCostAtMedian: null, monthlyNetAtAssumedVolume: null, note: (e as Error).message });
      }
    }
  };
  await Promise.all(Array.from({ length: opts.concurrency ?? 3 }, worker));

  rows.sort((a, b) => Number(b.publishable) - Number(a.publishable) || (b.netProfit ?? -Infinity) - (a.netProfit ?? -Infinity));
  saveRecord("screening", "latest", { at: new Date().toISOString(), rows });

  const pub = rows.filter((r) => r.publishable);
  const fmt = (n: number | null) => (n === null ? "" : Math.round(n).toLocaleString("es-CO"));
  const date = new Date().toISOString().slice(0, 10);
  const reportFile = path.join(config.dataDir, "reports", `screening-${date}.md`);
  const lines = [
    `# Evaluación del catálogo del proveedor — ${date}`,
    "",
    `Productos evaluados: **${rows.length}** · Publicables (rentables y competitivos): **${pub.length}** · Descartados: ${rows.length - pub.length}`,
    `Utilidad neta mensual estimada si cada publicable vende ${units} u/mes: **${fmt(pub.reduce((s, r) => s + (r.monthlyNetAtAssumedVolume ?? 0), 0))} ${config.currency}**`,
    "",
    "| # | SKU | Producto | Costo proveedor | Precio | Utilidad neta/u | Margen | Mediana mercado | Posición | Costo máx. para competir | Estado |",
    "|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|",
    ...rows.map((r, k) =>
      `| ${k + 1} | ${r.sku} | ${r.name.slice(0, 45)} | ${fmt(r.supplierCost)} | ${fmt(r.price)} | ${fmt(r.netProfit)} | ${r.margin === null ? "" : (r.margin * 100).toFixed(1) + " %"} | ${fmt(r.marketMedian)} | ${r.positionVsMedian === null ? "" : (r.positionVsMedian * 100).toFixed(0) + " %"} | ${fmt(r.maxSupplierCostAtMedian)} | ${r.publishable ? "✔ publicar" : "✘ " + r.note} |`),
    "",
    "**Costo máx. para competir**: precio de compra al proveedor con el que podrías vender en la mediana del mercado conservando tu margen neto mínimo. Úsalo para negociar el convenio.",
  ];
  fs.mkdirSync(path.dirname(reportFile), { recursive: true });
  fs.writeFileSync(reportFile, lines.join("\n") + "\n");
  return { rows, reportFile };
}

/** Orden sugerido para publicar: primero lo evaluado como publicable con mayor utilidad. */
export function rankByScreening(catalog: Product[]): Product[] {
  const s = loadRecord<{ rows: ScreenRow[] }>("screening", "latest");
  if (!s) return catalog;
  const pos = new Map(s.rows.map((r, i) => [r.sku, r.publishable ? i : 1e6 + i]));
  return [...catalog].sort((a, b) => (pos.get(a.sku) ?? 5e5) - (pos.get(b.sku) ?? 5e5));
}
