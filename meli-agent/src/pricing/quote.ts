import { config } from "../config.ts";
import { MeliClient } from "../meli/client.ts";
import type { Product } from "../catalog/products.ts";
import type { PriceStats } from "./engine.ts";
import { riskFor } from "../research/risk.ts";
import { recommendPrice, breakdown, type CostInputs, type Recommendation, type Strategy } from "./engine.ts";

interface ListingPrice {
  listing_type_id: string;
  sale_fee_amount: number;
  sale_fee_details?: { fixed_fee?: number; percentage_fee?: number; meli_percentage_fee?: number; gross_amount?: number };
}

export interface Quote extends Recommendation {
  listingType: string;
  logisticType: string;
  commissionRate: number;
  shippingCostAboveThreshold: number;
  freeShippingThreshold: number;
  feeSource: "api" | "fallback";
  risk: import("./engine.ts").RiskInputs;
  /** Entradas de costo usadas (para cálculos posteriores, p. ej. costo máximo negociable). */
  costs: CostInputs;
  /** Costo por unidad = precio proveedor + SUPPLIER_HANDLING_FEE. */
  landedUnitCost: number;
}

/**
 * Cotiza con costos REALES de MercadoLibre:
 *  - /sites/{site}/listing_prices → comisión % y cargo fijo según precio, tipo de publicación y logística
 *  - /users/{id}/shipping_options/free → costo del envío gratis que paga el vendedor
 * Itera hasta que el precio recomendado y la comisión consultada converjan.
 */
export class PriceQuoter {
  constructor(private readonly meli: MeliClient) {}

  private async listingPrice(price: number, categoryId: string, listingType: string, logisticType: string): Promise<ListingPrice> {
    const res = await this.meli.get<ListingPrice | ListingPrice[]>(`/sites/${config.siteId}/listing_prices`, {
      price: Math.round(price),
      category_id: categoryId,
      listing_type_id: listingType,
      currency_id: config.currency,
      logistic_type: logisticType,
      shipping_mode: "me2",
    });
    const lp = Array.isArray(res) ? res.find((r) => r.listing_type_id === listingType) ?? res[0] : res;
    if (!lp) throw new Error("listing_prices sin datos");
    return lp;
  }

  async shippingCost(product: Product, price: number): Promise<number> {
    const userId = this.meli.userId;
    if (!userId || !product.weightGrams || !product.dimensionsCm) return 0;
    const dims = product.dimensionsCm.toLowerCase().replace(/\s/g, "");
    const res = await this.meli.get<{ coverage?: { all_country?: { list_cost?: number } } }>(
      `/users/${userId}/shipping_options/free`,
      { dimensions: `${dims},${Math.round(product.weightGrams)}`, item_price: Math.round(price), free_shipping: true,
        currency_id: config.currency, condition: product.condition, logistic_type: config.business.logisticType },
    );
    return res.coverage?.all_country?.list_cost ?? 0;
  }

  async quote(params: {
    product: Product;
    categoryId: string;
    market: PriceStats | null;
    strategy?: Strategy;
    listingType?: string;
    logisticType?: string;
  }): Promise<Quote> {
    const { product, categoryId, market } = params;
    const strategy = params.strategy ?? "competitive";
    const listingType = params.listingType ?? config.business.defaultListingType;
    const logisticType = params.logisticType ?? config.business.logisticType;
    const threshold = config.business.freeShippingThreshold;
    const b = config.business;

    let estimate = product.fixedPrice ?? market?.median ?? product.unitCost * (product.packSize ?? 1) * 2.2;
    let feeSource: Quote["feeSource"] = "api";
    let shipping = 0;
    let shippingSource: "api" | "fallback" = "api";
    try {
      shipping = await this.shippingCost(product, Math.max(estimate, threshold));
    } catch {
      shipping = 0;
    }
    if (!(shipping > 0)) {
      // Nunca costear el envío gratis en 0: se usa el respaldo configurado.
      shipping = b.fallbackShippingCost;
      shippingSource = "fallback";
    }

    const risk = riskFor(product, shipping);
    const landed = product.unitCost * (product.packSize ?? 1) + b.supplierHandlingFee;
    let costs!: CostInputs;
    let rec: Recommendation | null = null;
    let rate = b.fallbackCommission;
    let fixedLow = b.fallbackFixedFee;
    try {
      // Cargo fijo por debajo del umbral (se consulta una vez)
      if (Number.isFinite(threshold)) {
        const low = await this.listingPrice(Math.min(estimate, threshold * 0.8), categoryId, listingType, logisticType);
        fixedLow = low.sale_fee_details?.fixed_fee ?? fixedLow;
      }
    } catch {
      feeSource = "fallback";
    }

    for (let i = 0; i < 4; i++) {
      try {
        const lp = await this.listingPrice(estimate, categoryId, listingType, logisticType);
        const d = lp.sale_fee_details;
        rate = d?.percentage_fee !== undefined ? d.percentage_fee / 100 : (lp.sale_fee_amount - (d?.fixed_fee ?? 0)) / estimate;
      } catch {
        feeSource = "fallback";
      }
      costs = {
        unitCost: landed,
        commissionRate: rate,
        fixedFee: (p) => (p < threshold ? fixedLow : 0),
        shippingCost: (p) => (p >= threshold ? shipping : 0),
        taxRate: b.taxRate,
        vatRate: b.vatRate,
        incomeTaxRate: b.incomeTaxRate,
        adsRate: b.adsRate,
        returnsRate: b.returnsRate,
        risk,
      };
      rec = recommendPrice({ costs, market, strategy, minMargin: b.minMargin, targetMargin: b.targetMargin, currency: config.currency });
      if (!Number.isFinite(rec.recommendedPrice) || Math.abs(rec.recommendedPrice - estimate) / estimate < 0.02) break;
      estimate = rec.recommendedPrice;
    }
    if (feeSource === "fallback") rec!.notes.push("No se pudo consultar listing_prices: se usó comisión de respaldo (${(b.fallbackCommission * 100).toFixed(1)} %). Verifica antes de publicar.");
    if (product.fixedPrice) {
      // Precio fijado por el dueño: se respeta; se recalcula comisión/envío a ese precio y se informa la utilidad.
      const lp = await this.listingPrice(product.fixedPrice, categoryId, listingType, logisticType).catch(() => null);
      if (lp?.sale_fee_details?.percentage_fee !== undefined) costs!.commissionRate = lp.sale_fee_details.percentage_fee / 100;
      const bd = breakdown(product.fixedPrice, costs!);
      const verdict: Recommendation["verdict"] = bd.netProfit <= 0 ? "impossible" : bd.margin < b.minMargin ? "margin_below_target" : "ok";
      rec = { ...rec!, recommendedPrice: product.fixedPrice, breakdown: bd, verdict, marketTarget: rec!.marketTarget,
        positionVsMedian: market ? product.fixedPrice / market.median - 1 : null,
        notes: [`Precio fijado por ti: ${product.fixedPrice}. Utilidad neta ${Math.round(bd.netProfit)} (${(bd.margin * 100).toFixed(1)} %).` +
          (bd.netProfit <= 0 ? " Pierde dinero: no se publica." : bd.margin < b.minMargin ? ` Bajo el mínimo de ${(b.minMargin * 100).toFixed(0)} %, se publica porque lo fijaste tú.` : "")] };
    }
    if (shippingSource === "fallback")
      rec!.notes.push(`Envío sin cotizar (falta peso/dimensiones): se costeó con el respaldo de ${b.fallbackShippingCost}. Agrega weightGrams y dimensionsCm para afinarlo.`);
    return { ...rec!, risk, costs, landedUnitCost: landed, listingType, logisticType, commissionRate: rate, shippingCostAboveThreshold: shipping, freeShippingThreshold: threshold, feeSource };
  }
}
