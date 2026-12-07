import { config } from "../config.ts";
import { MeliClient } from "../meli/client.ts";
import type { Product } from "../catalog/products.ts";
import { MarketResearch, type MarketReport } from "../research/market.ts";
import { PriceQuoter, type Quote } from "../pricing/quote.ts";
import { generateListing, repairListing, type ListingDraft } from "../listings/generator.ts";
import { Publisher, buildItemBody, isUserProductSeller, type PublishResult } from "../listings/publisher.ts";
import { maxUnitCostFor, type Strategy } from "../pricing/engine.ts";
import { saveRecord } from "../store.ts";
import { sourcePictures, type PictureSourcing } from "../listings/pictures.ts";
import { researchProduct, mergePictures, intelNotes, type ProductIntel } from "../research/productIntel.ts";

/**
 * Regla de "no perder dinero y ser competitivo": si el precio necesario para el margen mínimo
 * queda muy por encima del mercado, no se publica (no vendería y solo gasta stock y reputación).
 */
export function competitivenessGate(quote: Quote, stats: MarketReport["stats"]): string | null {
  if (!stats || stats.count < 3) return null; // sin competencia comparable: se permite y se reporta
  const limit = stats.median * (1 + config.business.maxAboveMedian);
  if (quote.recommendedPrice > limit) {
    return `No competitivo: para dejar el margen mínimo hay que vender a ${Math.round(quote.recommendedPrice)} y la mediana del mercado es ${Math.round(stats.median)} (límite ${Math.round(limit)}). Negocia un costo de proveedor ≤ ${Math.round(maxCostFor(quote, limit))} o arma un kit.`;
  }
  return null;
}

/** Precio de compra máximo al proveedor para vender en `price` con el margen mínimo. */
export function maxCostFor(quote: Quote, price: number): number {
  const maxLanded = maxUnitCostFor(price, config.business.minMargin, quote.costs);
  return Math.max(0, maxLanded - config.business.supplierHandlingFee);
}

/** Detecta marcas de terceros en nombre/notas (palabra completa, sin importar mayúsculas). */
export function thirdPartyBrand(product: Product): string | null {
  const text = `${product.name} ${product.brand ?? ""}`.toLowerCase();
  return config.business.brandBlocklist.find((b) => new RegExp(`(^|[^a-z0-9])${b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(text)) ?? null;
}

export interface ProductRun {
  sku: string;
  startedAt: string;
  finishedAt?: string;
  market?: Pick<MarketReport, "category" | "stats" | "warnings" | "bestSellerCount"> & { competitorCount: number };
  quote?: Quote;
  draft?: ListingDraft;
  pictures?: Omit<PictureSourcing, "checks">;
  intel?: ProductIntel | null;
  result: PublishResult;
  repairs: number;
}

/**
 * Flujo completo para UN producto:
 * investigación → categoría y ficha técnica → precio con costos reales → copy con Claude →
 * validación oficial → autocorrección (hasta 2 veces) → publicación (si DRY_RUN=false).
 */
export async function publishProduct(
  meli: MeliClient,
  inputProduct: Product,
  opts: { strategy?: Strategy; dryRun?: boolean; maxRepairs?: number } = {},
): Promise<ProductRun> {
  let product = inputProduct;
  const run: ProductRun = { sku: product.sku, startedAt: new Date().toISOString(), result: { sku: product.sku, status: "error" }, repairs: 0 };
  const research = new MarketResearch(meli);
  const quoter = new PriceQuoter(meli);
  const publisher = new Publisher(meli);

  try {
    const existing = await publisher.findBySku(product.sku);
    if (existing) {
      run.result = { sku: product.sku, status: "duplicate", itemId: existing };
      return run;
    }

    const brandHit = thirdPartyBrand(product);
    if (brandHit) {
      run.result = { sku: product.sku, status: "invalid", causes: [{ message: `Menciona la marca de terceros "${brandHit}": no se publica (riesgo de suspensión por réplica). Si es original con factura, quítala de BRAND_BLOCKLIST.` }] };
      return run;
    }
    // Investigación del producto REAL: fotos verificadas del mismo producto + ficha técnica.
    let intel: ProductIntel | null = null;
    if (config.photoSearch.enabled) {
      try {
        intel = await researchProduct(product);
      } catch (e) {
        run.intel = null;
        console.warn(`Investigación de ${product.sku} falló: ${(e as Error).message}`);
      }
    }
    run.intel = intel;
    product = { ...product, pictures: mergePictures(product.pictures, intel), notes: (product.notes ?? "") + intelNotes(intel) };
    if (product.useFor)
      product = { ...product, notes: `${product.notes}\n\nUso principal: ${product.useFor}. Ponlo en el título y en la descripción.` };
    if ((product.packSize ?? 1) > 1)
      product = { ...product, notes: `${product.notes}\n\nSe vende en KIT de ${product.packSize} unidades iguales: el título y la descripción deben decirlo claramente (ej. "Par" o "x${product.packSize}").` };

    const pics = await sourcePictures(meli, product);
    run.pictures = { pictures: pics.pictures, source: pics.source, catalogProductId: pics.catalogProductId, warnings: pics.warnings };
    if (pics.pictures.length === 0) {
      run.result = { sku: product.sku, status: "invalid", causes: [{ message: pics.warnings.join(" ") || "Sin fotos válidas." }] };
      return run;
    }
    product = { ...product, pictures: pics.pictures };

    const query = [product.name, product.brand].filter(Boolean).join(" ");
    const market = await research.research(query, product.categoryId);
    run.market = { category: market.category, stats: market.stats, warnings: market.warnings,
      bestSellerCount: market.bestSellerCount, competitorCount: market.competitors.length };
    const categoryId = product.categoryId ?? market.category?.category_id;
    if (!categoryId) throw new Error("No se pudo determinar la categoría. Define categoryId en el catálogo.");

    const [attributes, quote] = await Promise.all([
      research.categoryAttributes(categoryId),
      quoter.quote({ product, categoryId, market: market.stats, strategy: opts.strategy }),
    ]);
    run.quote = quote;
    if (quote.verdict === "impossible" || !Number.isFinite(quote.recommendedPrice)) {
      run.result = { sku: product.sku, status: "invalid", causes: [{ message: `Precio imposible: ${quote.notes.join(" ")}` }] };
      return run;
    }
    const gate = product.fixedPrice ? null : competitivenessGate(quote, market.stats);
    if (gate) {
      run.result = { sku: product.sku, status: "skipped_not_competitive", causes: [{ message: gate }] };
      return run;
    }

    let draft = await generateListing({
      product, siteId: config.siteId, categoryId, categoryName: market.category?.category_name, attributes,
      competitorTitles: market.competitors.map((c) => c.title),
      trendKeywords: market.trendKeywords,
      priceContext: `Precio de venta ${quote.recommendedPrice} ${config.currency}; mediana del mercado ${market.stats?.median ?? "s/d"}.`,
    });

    const userProductSeller = await isUserProductSeller(meli);
    const maxRepairs = opts.maxRepairs ?? 2;
    for (;;) {
      run.draft = draft;
      const body = buildItemBody({ product, draft, categoryId, price: quote.recommendedPrice, listingType: quote.listingType, userProductSeller });
      if (pics.catalogProductId) body.catalog_product_id = pics.catalogProductId;
      run.result = await publisher.publish({ product, body, description: draft.description, dryRun: opts.dryRun });
      if (run.result.status !== "invalid" || !run.result.causes?.length || run.repairs >= maxRepairs) break;
      // Si el problema es del producto (sin fotos/stock) no hay nada que el copy pueda corregir.
      if (product.pictures.length === 0 || product.stock <= 0) break;
      run.repairs++;
      draft = await repairListing({ draft, causes: run.result.causes, attributes, product });
    }
  } catch (e) {
    run.result = { sku: product.sku, status: "error", error: (e as Error).message };
  } finally {
    run.finishedAt = new Date().toISOString();
    saveRecord("runs", `${run.startedAt.slice(0, 10)}_${product.sku}`, run);
  }
  return run;
}
