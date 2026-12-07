import fs from "node:fs";
import path from "node:path";
import { config } from "../config.ts";
import { MeliClient } from "../meli/client.ts";
import type { Product } from "../catalog/products.ts";
import type { RiskInputs } from "../pricing/engine.ts";

export interface MeasuredRisk {
  measuredAt: string;
  days: number;
  orders: number;
  returns: number;
  claimsLost: number;
  claimsWon: number;
  notReceived: number;
  defectiveOrDifferent: number;
  affectsReputationSample?: number;
  returnRate: number;
  claimRate: number;
}

const FILE = () => path.join(config.dataDir, "risk-rates.json");

/** Formato que exige la búsqueda de reclamos: con milisegundos y zona. */
const claimsDate = (d: Date) => d.toISOString().replace("Z", "+00:00");
const ordersDate = (d: Date) => d.toISOString().replace("Z", "-00:00");

/**
 * Mide tus tasas REALES de devoluciones y reclamos en los últimos `days` días:
 *  - órdenes: /orders/search (paging.total)
 *  - reclamos: /post-purchase/v1/claims/search como vendedor (respondent)
 * Un reclamo cuenta como "perdido" si se resolvió a favor del comprador sin devolución del producto.
 */
export async function measureRisk(meli: MeliClient, days = 90): Promise<MeasuredRisk> {
  if (!meli.userId) throw new Error("Requiere autenticación.");
  const to = new Date();
  const from = new Date(to.getTime() - days * 86_400_000);

  const orders = await meli.get<{ paging: { total: number } }>(`/orders/search`, {
    seller: meli.userId, "order.date_created.from": ordersDate(from), "order.date_created.to": ordersDate(to), limit: 1,
  });

  type Claim = {
    type: string; reason_id?: string; status: string;
    resolution?: { reason?: string; benefited?: string[] } | null;
    related_entities?: unknown[];
  };
  const claims: Claim[] = [];
  for (let offset = 0; offset < 5000; offset += 100) {
    const page = await meli.get<{ paging: { total: number }; data: Claim[] }>(`/post-purchase/v1/claims/search`, {
      "players.user_id": meli.userId,
      "players.role": "respondent",
      range: `date_created:after:${claimsDate(from)},before:${claimsDate(to)}`,
      limit: 100,
      offset,
    });
    claims.push(...page.data);
    if (offset + 100 >= page.paging.total) break;
  }

  let returns = 0, claimsLost = 0, claimsWon = 0, notReceived = 0, defective = 0;
  for (const c of claims) {
    if (c.reason_id?.startsWith("PNR")) notReceived++;
    if (c.reason_id?.startsWith("PDD")) defective++;
    if (/^cancel_/.test(c.type)) continue; // cancelaciones: no hubo envío
    const isReturn = /^return/.test(c.type) || c.resolution?.reason === "item_returned" || (c.related_entities?.length ?? 0) > 0;
    if (isReturn) {
      returns++;
      continue;
    }
    if (c.status === "closed") {
      const buyerWon = c.resolution?.benefited?.includes("complainant");
      const covered = c.resolution?.reason === "coverage_decision";
      if (buyerWon && !covered) claimsLost++;
      else claimsWon++;
    }
  }
  const n = Math.max(1, orders.paging.total);
  const m: MeasuredRisk = {
    measuredAt: new Date().toISOString(), days, orders: orders.paging.total,
    returns, claimsLost, claimsWon, notReceived, defectiveOrDifferent: defective,
    returnRate: returns / n, claimRate: claimsLost / n,
  };
  fs.mkdirSync(config.dataDir, { recursive: true });
  fs.writeFileSync(FILE(), JSON.stringify(m, null, 2));
  return m;
}

export function loadMeasuredRisk(): MeasuredRisk | null {
  return fs.existsSync(FILE()) ? (JSON.parse(fs.readFileSync(FILE(), "utf8")) as MeasuredRisk) : null;
}

/**
 * Combina el valor por defecto (prior) con lo medido, ponderado por el número de órdenes
 * (estimación bayesiana con peso 200 órdenes al prior). Con pocas ventas manda el prior;
 * con miles de ventas manda tu realidad. Nunca baja de la mitad del prior (prudencia).
 */
export function blendRate(prior: number, measured: number | undefined, orders: number, weight = 200): number {
  if (measured === undefined || orders <= 0) return prior;
  const blended = (prior * weight + measured * orders) / (weight + orders);
  return Math.max(blended, prior * 0.5);
}

/** Riesgos efectivos para un SKU: override del producto > medido+prior > prior. */
export function riskFor(product: Product, outboundShipping: number): RiskInputs {
  const d = config.business.risk;
  const m = loadMeasuredRisk();
  return {
    returnRate: product.returnRate ?? blendRate(d.returnRate, m?.returnRate, m?.orders ?? 0),
    claimRate: product.claimRate ?? blendRate(d.claimRate, m?.claimRate, m?.orders ?? 0),
    damageRate: product.damageRate ?? d.damageRate,
    warrantyRate: d.warrantyRate,
    unsellableShare: d.unsellableShare,
    returnShippingCost: d.returnShippingCost ?? outboundShipping,
    incidentHandlingCost: d.incidentHandlingCost,
    packagingCost: product.packagingCost ?? d.packagingCost,
  };
}
