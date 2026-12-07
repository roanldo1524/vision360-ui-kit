import { test } from "node:test";
import assert from "node:assert/strict";
import { NO_RISK, type RiskInputs } from "../src/pricing/engine.ts";
import { blendRate } from "../src/research/risk.ts";
import { breakdown, priceForMargin, priceStats, recommendPrice, charmPrice, planGoal, type CostInputs } from "../src/pricing/engine.ts";

const costs: CostInputs = {
  unitCost: 40_000,
  commissionRate: 0.16,
  fixedFee: (p) => (p < 60_000 ? 3_000 : 0),
  shippingCost: (p) => (p >= 60_000 ? 9_000 : 0),
  taxRate: 0.04,
  adsRate: 0.08,
  returnsRate: 0.02,
};

test("breakdown suma correctamente", () => {
  const b = breakdown(100_000, costs);
  assert.equal(b.commission, 16_000);
  assert.equal(b.shipping, 9_000);
  assert.equal(b.netProfit, 100_000 - 40_000 - 16_000 - 9_000 - 4_000 - 8_000 - 2_000);
});

test("priceForMargin logra el margen pedido aun con umbrales", () => {
  for (const m of [0.05, 0.12, 0.22, 0.3]) {
    const p = priceForMargin(m, costs);
    assert.ok(p !== null);
    assert.ok(breakdown(p!, costs).margin >= m - 1e-9, `margen ${m}`);
  }
});

test("priceForMargin devuelve null si es imposible", () => {
  assert.equal(priceForMargin(0.75, costs), null);
});

test("priceStats elimina atípicos", () => {
  const s = priceStats([100, 102, 98, 101, 99, 103, 97, 100, 5000, 1])!;
  assert.ok(s.max < 200 && s.min > 50);
  assert.equal(Math.round(s.median), 100);
});

test("impuestos: IVA neto y renta reducen la utilidad libre", () => {
  const withTax = { ...costs, vatRate: 0.19, incomeTaxRate: 0.35 };
  const b = breakdown(150_000, withTax);
  const base = 150_000 - 40_000 - 24_000 - 9_000 - 12_000;
  assert.ok(Math.abs(b.vat - base * 0.19 / 1.19) < 1);
  assert.ok(Math.abs(b.incomeTax - b.profitBeforeIncomeTax * 0.35) < 1);
  assert.ok(b.netProfit < breakdown(150_000, costs).netProfit);
  const p = priceForMargin(0.1, withTax)!;
  assert.ok(breakdown(p, withTax).margin >= 0.1 - 1e-9);
  assert.ok(breakdown(p * 0.995, withTax).margin < 0.1, "es el precio mínimo");
});

test("planGoal calcula publicaciones necesarias", () => {
  const g = planGoal({ monthlyNetGoal: 10_000_000, avgNetProfitPerUnit: 12_500, salesPerListingPerMonth: 4, activeListings: 50, dailyNewListings: 20 });
  assert.equal(g.unitsNeeded, 800);
  assert.equal(g.listingsNeeded, 200);
  assert.equal(g.daysToReachAtCurrentPace, 8);
});

test("charmPrice termina en 900 en COP", () => {
  assert.equal(charmPrice(84_321, "COP") % 1000, 900);
  assert.ok(charmPrice(84_321, "COP") >= 84_321);
  assert.ok(Math.abs((charmPrice(25.3, "MXN") * 100) % 100 - 90) < 1e-6);
});

test("recommendPrice nunca baja del piso de margen", () => {
  const market = priceStats([60_000, 62_000, 65_000, 64_000, 61_000, 63_000])!;
  const r = recommendPrice({ costs, market, strategy: "penetration", minMargin: 0.12, targetMargin: 0.22, currency: "COP" });
  assert.ok(r.breakdown.margin >= 0.12);
  assert.equal(r.verdict, "not_competitive");
});

test("recommendPrice competitivo con mercado holgado", () => {
  const market = priceStats([150_000, 160_000, 155_000, 170_000, 165_000, 158_000])!;
  const r = recommendPrice({ costs, market, strategy: "competitive", minMargin: 0.12, targetMargin: 0.22, currency: "COP" });
  assert.equal(r.verdict, "ok");
  assert.ok(Math.abs(r.recommendedPrice - market.median) < 1_000);
});

const risk: RiskInputs = {
  returnRate: 0.05, claimRate: 0.02, damageRate: 0.01, warrantyRate: 0.01, unsellableShare: 0.3,
  returnShippingCost: 9_000, incidentHandlingCost: 3_000, packagingCost: 1_500,
};

test("riesgos posventa: devoluciones, reclamos, daños, garantía y empaque se costean", () => {
  const base = breakdown(150_000, { ...costs, risk: NO_RISK });
  const r = breakdown(150_000, { ...costs, risk });
  const lossReturn = 9_000 + 9_000 + 3_000 + 12_000 + 1_500 + 0.3 * 40_000;
  const lossClaim = 40_000 + 9_000 + 3_000 + 12_000 + 1_500;
  assert.ok(Math.abs(r.returnsCost - 0.05 * lossReturn) < 0.01);
  assert.ok(Math.abs(r.claimsCost - 0.02 * lossClaim) < 0.01);
  assert.equal(r.damageCost, 400);
  assert.equal(r.warrantyCost, 400);
  assert.equal(r.packaging, 1_500);
  assert.ok(r.netProfit < base.netProfit - 4_000, "el riesgo reduce la utilidad esperada");
  // El precio mínimo sube para seguir dejando el mismo margen neto con riesgos.
  const pNo = priceForMargin(0.1, { ...costs, risk: NO_RISK })!;
  const pRisk = priceForMargin(0.1, { ...costs, risk })!;
  assert.ok(pRisk > pNo);
  assert.ok(breakdown(pRisk, { ...costs, risk }).margin >= 0.1 - 1e-9);
});

test("blendRate: con pocas órdenes manda el prior, con muchas manda lo medido (con piso prudente)", () => {
  assert.equal(blendRate(0.05, 0.2, 0), 0.05);
  assert.ok(Math.abs(blendRate(0.05, 0.2, 10) - (0.05 * 200 + 0.2 * 10) / 210) < 1e-12);
  assert.ok(Math.abs(blendRate(0.05, 0.12, 20_000) - 0.12) < 0.001);
  assert.equal(blendRate(0.05, 0.0, 50_000), 0.025);
});

test("recommendPrice evita la zona muerta encima del umbral de envío gratis", async () => {
  const { cheaperEqualOrBetter } = await import("../src/pricing/engine.ts");
  const c: CostInputs = { ...costs, unitCost: 30_000, taxRate: 0, returnsRate: 0 };
  // A 64.900 se paga envío (9.000) y queda menos que a 59.900, que solo paga cargo fijo (3.000).
  assert.ok(breakdown(59_900, c).netProfit > breakdown(64_900, c).netProfit);
  const low = cheaperEqualOrBetter(64_900, c, 0.05, "COP")!;
  assert.ok(low < 60_000 && breakdown(low, c).netProfit >= breakdown(64_900, c).netProfit);
  const market = priceStats([64_000, 65_000, 66_000, 64_500, 65_500])!;
  const r = recommendPrice({ costs: c, market, strategy: "competitive", minMargin: 0.05, targetMargin: 0.1, currency: "COP" });
  assert.ok(r.recommendedPrice < 60_000, String(r.recommendedPrice));
  assert.ok(r.notes.some((n) => n.includes("Zona muerta")));
});
