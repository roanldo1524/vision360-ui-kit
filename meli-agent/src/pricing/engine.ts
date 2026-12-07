/**
 * Motor de precios — funciones puras, sin red. Todo en la moneda del sitio.
 *
 * Utilidad neta por unidad a un precio P:
 *   neto(P) = P − costo − envío(P) − comisión(P) − P·(impuestos + ads + devoluciones)
 * La comisión y el envío dependen del precio (cargo fijo bajo un umbral, envío gratis
 * obligatorio sobre otro umbral), por eso se reciben como funciones y se itera.
 */

/**
 * Riesgos posventa. Todo se expresa como probabilidad por unidad vendida, y los costos en moneda.
 * - Devolución: el producto vuelve; se pierde el envío de ida y vuelta, la pauta, el empaque,
 *   la gestión, y la fracción que regresa dañada / no revendible.
 * - Reclamo perdido: se reembolsa al comprador y el producto NO se recupera (no llegó, llegó
 *   dañado, fraude, mediación perdida).
 * - Daño/merma: mercancía que se daña o pierde en bodega o tránsito sin venta asociada.
 * - Garantía: reposiciones o reparaciones después de la venta.
 */
export interface RiskInputs {
  returnRate: number;
  claimRate: number;
  damageRate: number;
  warrantyRate: number;
  /** Fracción de las devoluciones que no se puede volver a vender. */
  unsellableShare: number;
  /** Costo de la guía de devolución que paga el vendedor. */
  returnShippingCost: number;
  /** Costo operativo por incidente (revisión, reempaque, tiempo de atención). */
  incidentHandlingCost: number;
  /** Empaque por unidad enviada. */
  packagingCost: number;
}

export const NO_RISK: RiskInputs = {
  returnRate: 0, claimRate: 0, damageRate: 0, warrantyRate: 0, unsellableShare: 0,
  returnShippingCost: 0, incidentHandlingCost: 0, packagingCost: 0,
};

export interface CostInputs {
  /** Costo del producto puesto en bodega (compra + flete de entrada + empaque). */
  unitCost: number;
  /** Comisión variable de MercadoLibre como fracción (0.15 = 15 %). */
  commissionRate: number;
  /** Cargo fijo por venta según el precio (0 si no aplica). */
  fixedFee?: (price: number) => number;
  /** Costo de envío que paga el vendedor según el precio (0 si lo paga el comprador). */
  shippingCost?: (price: number) => number;
  /** Otros impuestos sobre la venta bruta (ej. ICA, GMF) como fracción del precio. */
  taxRate: number;
  /**
   * IVA (0.19 en Colombia) si eres responsable de IVA. Se asume que el precio, el costo,
   * la comisión y el envío incluyen IVA: se paga el IVA generado menos el descontable.
   */
  vatRate?: number;
  /** Impuesto de renta sobre la utilidad (0.35 en Colombia, persona jurídica). */
  incomeTaxRate?: number;
  /** Publicidad (ACOS) como fracción del precio. */
  adsRate: number;
  /** Provisión adicional libre como fracción del precio (0 si no aplica). */
  returnsRate: number;
  /** Devoluciones, reclamos, daños, garantías y empaque. */
  risk?: RiskInputs;
}

export interface Breakdown {
  price: number;
  commission: number;
  fixedFee: number;
  shipping: number;
  taxes: number;
  ads: number;
  returns: number;
  unitCost: number;
  /** Empaque por unidad. */
  packaging: number;
  /** Costo esperado por devoluciones (por unidad vendida). */
  returnsCost: number;
  /** Costo esperado por reclamos perdidos (por unidad vendida). */
  claimsCost: number;
  /** Costo esperado por mercancía dañada/perdida (por unidad vendida). */
  damageCost: number;
  /** Costo esperado por garantías (por unidad vendida). */
  warrantyCost: number;
  /** IVA neto a pagar (generado − descontable). */
  vat: number;
  /** Utilidad antes de impuesto de renta. */
  profitBeforeIncomeTax: number;
  /** Provisión de impuesto de renta. */
  incomeTax: number;
  /** Utilidad NETA libre: después de todos los costos e impuestos. */
  netProfit: number;
  /** Margen neto sobre el precio de venta. */
  margin: number;
  /** Retorno sobre el costo del producto. */
  roi: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function breakdown(price: number, c: CostInputs): Breakdown {
  const r = c.risk ?? NO_RISK;
  const commission = price * c.commissionRate;
  const fixedFee = c.fixedFee?.(price) ?? 0;
  const shipping = c.shippingCost?.(price) ?? 0;
  const taxes = price * c.taxRate;
  const ads = price * c.adsRate;
  const returns = price * c.returnsRate;
  const packaging = r.packagingCost;
  const v = c.vatRate ?? 0;

  // 1) Economía de una venta que se QUEDA con el cliente.
  const vat = Math.max(0, (price - c.unitCost - commission - fixedFee - shipping - ads - packaging) * (v / (1 + v)));
  const keptPreTax = price - c.unitCost - commission - fixedFee - shipping - taxes - ads - returns - packaging - vat;

  // 2) Pérdidas cuando la venta falla (en esos casos MercadoLibre reintegra la comisión y se revierte el IVA).
  const lossPerReturn =
    shipping + r.returnShippingCost + r.incidentHandlingCost + ads + packaging + r.unsellableShare * c.unitCost;
  const lossPerClaim = c.unitCost + shipping + r.incidentHandlingCost + ads + packaging;
  const kept = Math.max(0, 1 - r.returnRate - r.claimRate);

  const returnsCost = r.returnRate * lossPerReturn;
  const claimsCost = r.claimRate * lossPerClaim;
  const damageCost = r.damageRate * c.unitCost;
  const warrantyCost = r.warrantyRate * c.unitCost;

  // 3) Valor esperado por unidad vendida, y renta sobre ese resultado.
  const profitBeforeIncomeTax = kept * keptPreTax - returnsCost - claimsCost - damageCost - warrantyCost;
  const incomeTax = Math.max(0, profitBeforeIncomeTax) * (c.incomeTaxRate ?? 0);
  const netProfit = profitBeforeIncomeTax - incomeTax;
  return {
    price: round2(price),
    commission: round2(commission),
    fixedFee: round2(fixedFee),
    shipping: round2(shipping),
    taxes: round2(taxes),
    ads: round2(ads),
    returns: round2(returns),
    unitCost: round2(c.unitCost),
    packaging: round2(packaging),
    returnsCost: round2(returnsCost),
    claimsCost: round2(claimsCost),
    damageCost: round2(damageCost),
    warrantyCost: round2(warrantyCost),
    vat: round2(vat),
    profitBeforeIncomeTax: round2(profitBeforeIncomeTax),
    incomeTax: round2(incomeTax),
    netProfit: round2(netProfit),
    margin: price > 0 ? netProfit / price : 0,
    roi: c.unitCost > 0 ? netProfit / c.unitCost : 0,
  };
}

/**
 * Precio MÍNIMO que deja `margin` neto (después de impuestos). La función de margen no es
 * monótona (el envío gratis obligatorio aparece al cruzar un umbral), así que se hace un
 * barrido grueso para encontrar el primer precio factible y luego bisección. Null si es imposible.
 */
export function priceForMargin(margin: number, c: CostInputs): number | null {
  const ok = (p: number) => breakdown(p, c).margin >= margin - 1e-9;
  const lo = Math.max(c.unitCost, 1);
  let hi = lo * 2;
  let guard = 0;
  while (!ok(hi) && guard++ < 12) hi *= 2;
  if (!ok(hi)) return null;
  const steps = 800;
  let prev = lo;
  for (let i = 1; i <= steps; i++) {
    const p = lo + ((hi - lo) * i) / steps;
    if (ok(p)) {
      let a = prev;
      let b = p;
      for (let k = 0; k < 60; k++) {
        const m = (a + b) / 2;
        if (ok(m)) b = m;
        else a = m;
      }
      return b;
    }
    prev = p;
  }
  return hi;
}

export interface PriceStats {
  count: number;
  min: number;
  p10: number;
  p25: number;
  median: number;
  p75: number;
  p90: number;
  max: number;
  mean: number;
}

export function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return NaN;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  const a = sorted[lo]!;
  const b = sorted[hi]!;
  return a + (b - a) * (pos - lo);
}

/** Estadísticas robustas: descarta valores atípicos con la regla de Tukey (1.5·IQR). */
export function priceStats(prices: number[]): PriceStats | null {
  const clean = prices.filter((p) => Number.isFinite(p) && p > 0).sort((a, b) => a - b);
  if (clean.length === 0) return null;
  let data = clean;
  if (clean.length >= 8) {
    const q1 = quantile(clean, 0.25);
    const q3 = quantile(clean, 0.75);
    const iqr = q3 - q1;
    data = clean.filter((p) => p >= q1 - 1.5 * iqr && p <= q3 + 1.5 * iqr);
  }
  return {
    count: data.length,
    min: data[0]!,
    p10: quantile(data, 0.1),
    p25: quantile(data, 0.25),
    median: quantile(data, 0.5),
    p75: quantile(data, 0.75),
    p90: quantile(data, 0.9),
    max: data[data.length - 1]!,
    mean: data.reduce((s, x) => s + x, 0) / data.length,
  };
}

/** Redondeo psicológico: COP/CLP/ARS terminan en 900; MXN/BRL/PEN/UYU en ,90. */
export function charmPrice(price: number, currency: string): number {
  if (["COP", "CLP", "ARS"].includes(currency)) {
    // ≥ 10.000 → termina en …900 ; menor → termina en …90
    if (price >= 10_000) return Math.ceil((price + 100) / 1000) * 1000 - 100;
    return Math.ceil((price + 10) / 100) * 100 - 10;
  }
  return Math.round((Math.ceil(price + 0.1) - 0.1) * 100) / 100;
}

export type Strategy = "penetration" | "competitive" | "premium";

export interface Recommendation {
  strategy: Strategy;
  recommendedPrice: number;
  breakdown: Breakdown;
  floorPrice: number | null;
  targetPrice: number | null;
  marketTarget: number | null;
  positionVsMedian: number | null;
  verdict: "ok" | "margin_below_target" | "not_competitive" | "impossible";
  notes: string[];
}

/**
 * Combina el piso de rentabilidad con la posición en el mercado.
 * - penetration: apunta al p25 menos 1 % (ganar Buy Box/volumen)
 * - competitive: apunta a la mediana
 * - premium:     apunta al p75 (marca, mejor ficha, Full, cuotas)
 * Nunca recomienda por debajo del piso de margen mínimo.
 */
export function recommendPrice(params: {
  costs: CostInputs;
  market: PriceStats | null;
  strategy: Strategy;
  minMargin: number;
  targetMargin: number;
  currency: string;
}): Recommendation {
  const { costs, market, strategy, minMargin, targetMargin, currency } = params;
  const notes: string[] = [];
  const floor = priceForMargin(minMargin, costs);
  const target = priceForMargin(targetMargin, costs);

  if (floor === null) {
    const b = breakdown(costs.unitCost * 2, costs);
    return {
      strategy, recommendedPrice: NaN, breakdown: b, floorPrice: null, targetPrice: null,
      marketTarget: null, positionVsMedian: null, verdict: "impossible",
      notes: ["Las tasas (comisión+impuestos+ads+devoluciones+margen) suman ≥ 100 %: revisa la estructura de costos."],
    };
  }

  let marketTarget: number | null = null;
  if (market && market.count >= 3) {
    marketTarget =
      strategy === "penetration" ? market.p25 * 0.99 : strategy === "premium" ? market.p75 : market.median;
  } else {
    notes.push("Pocos competidores comparables: se usa el precio de margen objetivo.");
  }

  let price = marketTarget ?? target ?? floor;
  let verdict: Recommendation["verdict"] = "ok";
  if (price < floor) {
    notes.push(
      `El precio de mercado (${Math.round(price)}) no cubre el margen mínimo de ${(minMargin * 100).toFixed(0)} %; se sube al piso.`,
    );
    price = floor;
    verdict = market && floor > market.p75 ? "not_competitive" : "margin_below_target";
  } else if (target !== null && price < target) {
    verdict = "margin_below_target";
    notes.push("Rentable, pero por debajo del margen objetivo: compensa con volumen, Full o mejor costo.");
  }

  price = charmPrice(price, currency);
  if (breakdown(price, costs).margin < minMargin) price = charmPrice(floor * 1.001, currency);
  const lower = cheaperEqualOrBetter(price, costs, minMargin, currency);
  if (lower !== null) {
    notes.push(
      `Zona muerta: a ${lower} (más barato) se gana igual o más que a ${price}, porque se evita el envío gratis/cargos del tramo superior.`,
    );
    price = lower;
  }
  const b = breakdown(price, costs);
  if (verdict === "not_competitive") {
    notes.push("Tu costo es alto frente al mercado: negocia con proveedor, cambia a Clásica, o arma kits/combos.");
  }
  return {
    strategy,
    recommendedPrice: price,
    breakdown: b,
    floorPrice: floor,
    targetPrice: target,
    marketTarget,
    positionVsMedian: market ? price / market.median - 1 : null,
    verdict,
    notes,
  };
}

/**
 * Plan de meta mensual: cuántas unidades y publicaciones se necesitan para una utilidad neta.
 * `salesPerListingPerMonth` es la venta media por publicación (mídelo con monthly_orders).
 */
export function planGoal(params: {
  monthlyNetGoal: number;
  avgNetProfitPerUnit: number;
  salesPerListingPerMonth: number;
  activeListings: number;
  dailyNewListings: number;
}) {
  const { monthlyNetGoal, avgNetProfitPerUnit, salesPerListingPerMonth, activeListings, dailyNewListings } = params;
  const unitsNeeded = avgNetProfitPerUnit > 0 ? Math.ceil(monthlyNetGoal / avgNetProfitPerUnit) : Infinity;
  const listingsNeeded = salesPerListingPerMonth > 0 ? Math.ceil(unitsNeeded / salesPerListingPerMonth) : Infinity;
  const missing = Math.max(0, listingsNeeded - activeListings);
  return {
    unitsNeeded,
    ordersPerDay: Math.ceil(unitsNeeded / 30),
    listingsNeeded,
    missingListings: missing,
    daysToReachAtCurrentPace: dailyNewListings > 0 ? Math.ceil(missing / dailyNewListings) : Infinity,
  };
}

/**
 * Costo unitario MÁXIMO que permite vender a `price` dejando `margin` neto.
 * Sirve para negociar con el proveedor: "a este precio de compra sí soy competitivo".
 */
export function maxUnitCostFor(price: number, margin: number, c: CostInputs): number {
  let lo = 0;
  let hi = price;
  if (breakdown(price, { ...c, unitCost: 0 }).margin < margin) return 0;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (breakdown(price, { ...c, unitCost: mid }).margin >= margin) lo = mid;
    else hi = mid;
  }
  return lo;
}

/**
 * Busca el precio "charm" MÁS BAJO, dentro del 35 % por debajo de `price`, que deje una utilidad
 * neta igual o mayor y no baje del margen mínimo. Detecta la zona muerta justo encima del umbral
 * de envío gratis: vender a 59.900 suele dejar más que a 64.900. Null si no hay nada mejor.
 */
export function cheaperEqualOrBetter(price: number, c: CostInputs, minMargin: number, currency: string): number | null {
  const ref = breakdown(price, c).netProfit;
  const step = ["COP", "CLP", "ARS"].includes(currency) ? (price >= 10_000 ? 1000 : 100) : 1;
  let best: number | null = null;
  for (let p = charmPrice(price * 0.65, currency); p < price; p += step) {
    const b = breakdown(p, c);
    if (b.margin >= minMargin - 1e-9 && b.netProfit >= ref - 1e-6) {
      best = p;
      break;
    }
  }
  return best;
}
