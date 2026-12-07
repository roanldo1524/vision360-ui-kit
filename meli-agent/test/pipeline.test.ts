/**
 * Prueba de punta a punta del flujo de publicación con la API de MercadoLibre y la de Claude
 * simuladas (fetch interceptado): investigación → precio → borrador → validación rechazada →
 * autocorrección → publicación → descripción.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "meli-agent-"));
process.chdir(tmp);
process.env.ANTHROPIC_API_KEY = "test-key";
process.env.MELI_SITE_ID = "MCO";
process.env.DRY_RUN = "false";
process.env.FREE_SHIPPING_THRESHOLD = "60000";
process.env.PHOTO_SEARCH = "false";

const calls: string[] = [];
let validateCalls = 0;
let claudeCalls = 0;

const draft = (withColor: boolean) => ({
  title: "Audífonos Inalámbricos Bluetooth 5.3 Genérico TWS-Pro ¡OFERTA!",
  titleAlternatives: ["Audífonos Bluetooth 5.3 TWS-Pro Estuche Carga"],
  description: "Escucha sin cables.\n- 30 h de batería\nEscríbenos a ventas@x.com",
  attributes: [{ id: "BRAND", value_name: "Genérico" }, ...(withColor ? [{ id: "COLOR", value_name: "Negro" }] : [])],
  missingRequiredAttributes: [],
  keywords: ["audifonos bluetooth"],
  pictureGuidelines: [],
  differentiators: [],
  riskFlags: [],
});

const json = (body: unknown, status = 200) =>
  new Response(body === null ? null : JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
  const method = init?.method ?? (input instanceof Request ? input.method : "GET");
  calls.push(`${method} ${url.pathname}`);

  if (url.hostname === "api.anthropic.com") {
    claudeCalls++;
    return json({
      id: `msg_${claudeCalls}`, type: "message", role: "assistant", model: "claude-opus-5-5",
      content: [{ type: "text", text: JSON.stringify(draft(claudeCalls > 1)) }],
      stop_reason: "end_turn", stop_sequence: null,
      usage: { input_tokens: 10, output_tokens: 10 },
    });
  }
  if (url.hostname === "example.com") {
    const b = new Uint8Array(32);
    b.set([0x89, 0x50, 0x4e, 0x47]);
    new DataView(b.buffer).setUint32(16, 1200);
    new DataView(b.buffer).setUint32(20, 1200);
    return new Response(b, { status: 200, headers: { "content-type": "image/png" } });
  }
  const p = url.pathname;
  if (p === "/users/123/items/search") return json({ results: [], paging: { total: 0 } });
  if (p === "/sites/MCO/domain_discovery/search")
    return json([{ domain_id: "MCO-HEADPHONES", domain_name: "Audífonos", category_id: "MCO1676", category_name: "Audífonos", attributes: [] }]);
  if (p === "/highlights/MCO/category/MCO1676") return json({ content: [{ id: "MCO1", position: 1, type: "ITEM" }] });
  if (p === "/items/bulk") return json([{ status_code: 200, body: { id: "MCO1", title: "Audífonos X", price: 99000, sold_quantity: 500 } }]);
  if (p === "/products/search")
    return json({ results: [{ id: "MCOP1", name: "A" }, { id: "MCOP2", name: "B" }, { id: "MCOP3", name: "C" }, { id: "MCOP4", name: "D" }] });
  if (p.startsWith("/products/MCOP")) {
    const n = Number(p.slice(-1));
    return json({ name: `Prod ${n}`, buy_box_winner: { price: 110000 + n * 5000 } });
  }
  if (p === "/sites/MCO/search") return json({ message: "forbidden" }, 403);
  if (p === "/trends/MCO/MCO1676") return json([{ keyword: "audifonos inalambricos" }]);
  if (p === "/categories/MCO1676/attributes")
    return json([{ id: "BRAND", name: "Marca", tags: { required: true } }, { id: "COLOR", name: "Color", tags: { required: true } }]);
  if (p === "/sites/MCO/listing_prices") {
    const price = Number(url.searchParams.get("price"));
    const fixed = price < 60000 ? 3500 : 0;
    return json({ listing_type_id: "gold_pro", sale_fee_amount: price * 0.17 + fixed, sale_fee_details: { percentage_fee: 17, fixed_fee: fixed } });
  }
  if (p === "/users/123/shipping_options/free") return json({ coverage: { all_country: { list_cost: 8500 } } });
  if (p === "/users/123") return json({ id: 123, tags: ["normal"] });
  if (p === "/items/validate") {
    validateCalls++;
    const body = JSON.parse(String(init?.body));
    const hasColor = body.attributes.some((a: { id: string }) => a.id === "COLOR");
    return hasColor ? json(null, 204) : json({ message: "Validation error", cause: [{ code: "item.attribute.missing_required", message: "COLOR is required", type: "error" }] }, 400);
  }
  if (p === "/items" && method === "POST") return json({ id: "MCO999", permalink: "https://articulo.mercadolibre.com.co/MCO-999", status: "active" }, 201);
  if (p === "/items/MCO999/description") return json({ plain_text: "ok" }, 201);
  return json({ message: `no mock for ${method} ${p}` }, 404);
}) as typeof fetch;

test("flujo completo: valida, se autocorrige y publica con margen neto", async () => {
  fs.mkdirSync("data", { recursive: true });
  fs.writeFileSync("data/meli-token.json", JSON.stringify({ access_token: "x", refresh_token: "y", user_id: 123, expires_at: Date.now() + 3600_000 }));
  const { MeliClient } = await import("../src/meli/client.ts");
  const { publishProduct } = await import("../src/pipeline/publishProduct.ts");
  const { config } = await import("../src/config.ts");

  const meli = new MeliClient(path.join(tmp, "data/meli-token.json"));
  const run = await publishProduct(meli, {
    sku: "AUD-001", name: "Audífonos inalámbricos bluetooth 5.3", brand: "Genérico", model: "TWS-Pro",
    unitCost: 38000, stock: 120, condition: "new", pictures: ["https://example.com/a.png"],
    weightGrams: 180, dimensionsCm: "12x8x5",
  });

  assert.equal(run.result.status, "published", JSON.stringify(run.result));
  assert.equal(run.result.itemId, "MCO999");
  assert.equal(run.repairs, 1, "una autocorrección");
  assert.equal(validateCalls, 2);
  assert.ok(run.quote!.breakdown.margin >= config.business.minMargin, "respeta el margen neto mínimo");
  assert.ok(run.quote!.breakdown.vat > 0 && run.quote!.breakdown.incomeTax > 0, "incluye impuestos");
  assert.equal(run.quote!.recommendedPrice % 1000, 900, "precio psicológico");
  assert.ok(!/oferta|¡/i.test(run.draft!.title), "título saneado");
  assert.ok(run.draft!.title.length <= 60);
  assert.ok(!run.draft!.description.includes("@"), "sin datos de contacto");
  assert.ok(calls.includes("POST /items/MCO999/description"));
  assert.ok(run.market!.warnings.some((w) => w.includes("/sites/search")), "tolera la búsqueda restringida");

  // Segunda vez: no duplica
  const again = await publishProduct(meli, {
    sku: "AUD-001", name: "x", unitCost: 1, stock: 1, condition: "new", pictures: ["https://example.com/a.png"],
  });
  assert.equal(again.result.status, "duplicate");
});

test("no publica si para no perder dinero habría que vender muy por encima del mercado", async () => {
  const { MeliClient } = await import("../src/meli/client.ts");
  const { publishProduct } = await import("../src/pipeline/publishProduct.ts");
  const meli = new MeliClient(path.join(tmp, "data/meli-token.json"));
  const before = calls.filter((c) => c === "POST /items").length;
  const run = await publishProduct(meli, {
    sku: "CARO-01", name: "Audífonos inalámbricos bluetooth 5.3", unitCost: 95_000, stock: 10, condition: "new",
    pictures: ["https://example.com/a.png"], weightGrams: 180, dimensionsCm: "12x8x5",
  });
  assert.equal(run.result.status, "skipped_not_competitive", JSON.stringify(run.result));
  assert.match(run.result.causes![0]!.message!, /Negocia un costo de proveedor ≤ \d+/);
  assert.equal(calls.filter((c) => c === "POST /items").length, before, "no se creó ninguna publicación");
  assert.equal(run.draft, undefined, "ni siquiera gasta IA en redactar");
});
