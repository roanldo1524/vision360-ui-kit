import { z } from "zod";
import type Anthropic from "@anthropic-ai/sdk";
import { config } from "../config.ts";
import { MeliClient } from "../meli/client.ts";
import type { Product } from "../catalog/products.ts";
import { MarketResearch } from "../research/market.ts";
import { PriceQuoter } from "../pricing/quote.ts";
import { generateListing } from "../listings/generator.ts";
import { publishProduct } from "../pipeline/publishProduct.ts";
import { runDaily } from "../pipeline/daily.ts";
import { auditItem, listMyItems, monthlyOrders } from "../pipeline/optimize.ts";
import { loadRecord } from "../store.ts";
import { planGoal } from "../pricing/engine.ts";
import { measureRisk, loadMeasuredRisk } from "../research/risk.ts";

export interface ToolContext {
  meli: MeliClient;
  catalog: Product[];
  /** Pide confirmación humana antes de acciones que cambian MercadoLibre. */
  confirm: (question: string) => Promise<boolean>;
  log: (s: string) => void;
}

interface ToolDef<S extends z.ZodType> {
  name: string;
  description: string;
  schema: S;
  /** Cambia algo en MercadoLibre → requiere confirmación humana. */
  writes?: boolean;
  run: (input: z.infer<S>, ctx: ToolContext) => Promise<unknown>;
}
const tool = <S extends z.ZodType>(d: ToolDef<S>) => d;
const Strategy = z.enum(["penetration", "competitive", "premium"]);

const findProduct = (ctx: ToolContext, sku: string) => {
  const p = ctx.catalog.find((x) => x.sku === sku);
  if (!p) throw new Error(`SKU ${sku} no está en el catálogo cargado.`);
  return p;
};

export const TOOLS = [
  tool({
    name: "list_catalog",
    description: "Lista los productos del catálogo propio (SKU, nombre, costo, stock, fotos) y si ya están publicados. Úsala primero para saber qué se puede publicar.",
    schema: z.object({ only_unpublished: z.boolean().default(false) }),
    run: async ({ only_unpublished }, ctx) =>
      ctx.catalog
        .map((p) => ({ sku: p.sku, name: p.name, brand: p.brand, unitCost: p.unitCost, stock: p.stock, pictures: p.pictures.length,
          published: loadRecord<{ itemId?: string }>("published", p.sku)?.itemId ?? null }))
        .filter((p) => !only_unpublished || !p.published),
  }),
  tool({
    name: "research_market",
    description: "Investigación de mercado en MercadoLibre para una búsqueda: categoría predicha, más vendidos de la categoría, competidores de catálogo con precio ganador, estadísticas de precio (p10–p90) y búsquedas en tendencia.",
    schema: z.object({ query: z.string().min(2), category_id: z.string().optional() }),
    run: async ({ query, category_id }, ctx) => {
      const r = await new MarketResearch(ctx.meli).research(query, category_id);
      return { ...r, competitors: r.competitors.slice(0, 25) };
    },
  }),
  tool({
    name: "quote_price",
    description: "Calcula el precio recomendado de un SKU con comisiones y envío reales de MercadoLibre, impuestos, ads y devoluciones; devuelve piso de margen, precio objetivo, desglose y veredicto.",
    schema: z.object({
      sku: z.string(),
      strategy: Strategy.default("competitive"),
      listing_type: z.enum(["gold_special", "gold_pro"]).optional(),
      category_id: z.string().optional(),
    }),
    run: async ({ sku, strategy, listing_type, category_id }, ctx) => {
      const product = findProduct(ctx, sku);
      const research = new MarketResearch(ctx.meli);
      const market = await research.research([product.name, product.brand].filter(Boolean).join(" "), category_id ?? product.categoryId);
      const cat = category_id ?? product.categoryId ?? market.category?.category_id;
      if (!cat) throw new Error("Sin categoría");
      return new PriceQuoter(ctx.meli).quote({ product, categoryId: cat, market: market.stats, strategy, listingType: listing_type });
    },
  }),
  tool({
    name: "draft_listing",
    description: "Genera (sin publicar) el borrador de publicación de un SKU: título SEO, descripción, ficha técnica, keywords y alertas de políticas.",
    schema: z.object({ sku: z.string(), category_id: z.string().optional() }),
    run: async ({ sku, category_id }, ctx) => {
      const product = findProduct(ctx, sku);
      const research = new MarketResearch(ctx.meli);
      const market = await research.research([product.name, product.brand].filter(Boolean).join(" "), category_id ?? product.categoryId);
      const cat = category_id ?? product.categoryId ?? market.category?.category_id;
      if (!cat) throw new Error("Sin categoría");
      return generateListing({
        product, siteId: config.siteId, categoryId: cat, categoryName: market.category?.category_name,
        attributes: await research.categoryAttributes(cat),
        competitorTitles: market.competitors.map((c) => c.title), trendKeywords: market.trendKeywords,
      });
    },
  }),
  tool({
    name: "publish_product",
    description: "Ejecuta el flujo completo para un SKU (investigación → precio → copy → validación → autocorrección → publicación). Respeta DRY_RUN. Requiere confirmación humana.",
    schema: z.object({ sku: z.string(), strategy: Strategy.default("competitive") }),
    writes: true,
    run: async ({ sku, strategy }, ctx) => {
      const run = await publishProduct(ctx.meli, findProduct(ctx, sku), { strategy });
      return { result: run.result, title: run.draft?.title, price: run.quote?.recommendedPrice, margin: run.quote?.breakdown.margin,
        verdict: run.quote?.verdict, notes: run.quote?.notes, repairs: run.repairs, warnings: run.market?.warnings };
    },
  }),
  tool({
    name: "run_daily_batch",
    description: "Publica en lote los productos no publicados del catálogo hasta alcanzar la meta diaria. Respeta DRY_RUN. Requiere confirmación humana.",
    schema: z.object({ target: z.number().int().min(1).max(200).default(config.business.dailyTarget), strategy: Strategy.default("competitive") }),
    writes: true,
    run: async ({ target, strategy }, ctx) => {
      const s = await runDaily(ctx.meli, ctx.catalog, { target, strategy, log: ctx.log });
      return { ...s, runs: s.runs.map((r) => ({ sku: r.sku, status: r.result.status, itemId: r.result.itemId, error: r.result.error,
        causes: r.result.causes, price: r.quote?.recommendedPrice, margin: r.quote?.breakdown.margin })) };
    },
  }),
  tool({
    name: "audit_listings",
    description: "Audita las publicaciones activas del vendedor: calidad (0-100) y oportunidades, visitas 30 días, ventas, precio para ganar en catálogo, referencias de precio y acciones recomendadas.",
    schema: z.object({ limit: z.number().int().min(1).max(100).default(20), item_ids: z.array(z.string()).optional() }),
    run: async ({ limit, item_ids }, ctx) => {
      const ids = item_ids ?? (await listMyItems(ctx.meli)).slice(0, limit);
      const bySku = new Map(ctx.catalog.map((p) => [p.sku, p]));
      const out = [];
      for (const id of ids) out.push(await auditItem(ctx.meli, id, bySku).catch((e) => ({ itemId: id, error: (e as Error).message })));
      return out;
    },
  }),
  tool({
    name: "update_price",
    description: "Cambia el precio de una publicación. Bloquea precios bajo el piso de margen del SKU y precios automatizados por MercadoLibre. Requiere confirmación humana.",
    schema: z.object({ item_id: z.string(), new_price: z.number().positive(), reason: z.string() }),
    writes: true,
    run: async ({ item_id, new_price }, ctx) => {
      const item = await ctx.meli.get<Record<string, any>>(`/items/${item_id}`);
      if ((item.tags ?? []).includes("dynamic_standard_price"))
        throw new Error("Precio automatizado por MercadoLibre: ajusta la automatización, no el precio.");
      const bySku = new Map(ctx.catalog.map((p) => [p.sku, p]));
      const audit = await auditItem(ctx.meli, item_id, bySku);
      if (audit.floorPrice === null) throw new Error("No hay costo del SKU en el catálogo: no se puede verificar el margen.");
      if (new_price < audit.floorPrice) throw new Error(`Precio ${new_price} bajo el piso de margen ${Math.round(audit.floorPrice)}.`);
      if (config.dryRun) return { dryRun: true, wouldChange: { from: item.price, to: new_price } };
      await ctx.meli.put(`/items/${item_id}`, { price: new_price });
      return { changed: { from: item.price, to: new_price } };
    },
  }),
  tool({
    name: "monthly_orders",
    description: "Cuenta las órdenes del mes actual (month_offset=0) o de meses anteriores, para medir el avance a la meta mensual.",
    schema: z.object({ month_offset: z.number().int().min(0).max(11).default(0) }),
    run: async ({ month_offset }, ctx) => monthlyOrders(ctx.meli, month_offset),
  }),
  tool({
    name: "measure_risk",
    description: "Mide las tasas reales de devoluciones y reclamos perdidos del vendedor (órdenes y reclamos de MercadoLibre de los últimos N días). Desde ese momento los precios las incluyen. Úsala si los riesgos parecen subestimados o al revisar rentabilidad.",
    schema: z.object({ days: z.number().int().min(7).max(365).default(90), use_cached: z.boolean().default(false) }),
    run: async ({ days, use_cached }, ctx) => (use_cached && loadMeasuredRisk()) || measureRisk(ctx.meli, days),
  }),
  tool({
    name: "goal_plan",
    description: "Calcula cuántas unidades, órdenes diarias y publicaciones activas se necesitan para la meta de utilidad neta mensual, y en cuántos días se llega al ritmo actual de publicación.",
    schema: z.object({
      avg_net_profit_per_unit: z.number().positive().describe("Utilidad neta promedio por unidad (de quote_price)."),
      sales_per_listing_per_month: z.number().positive().describe("Ventas promedio por publicación al mes (órdenes del mes / publicaciones activas)."),
      active_listings: z.number().int().nonnegative(),
      monthly_net_goal: z.number().positive().optional(),
    }),
    run: async (i) =>
      planGoal({
        monthlyNetGoal: i.monthly_net_goal ?? config.business.monthlyNetGoal,
        avgNetProfitPerUnit: i.avg_net_profit_per_unit,
        salesPerListingPerMonth: i.sales_per_listing_per_month,
        activeListings: i.active_listings,
        dailyNewListings: config.business.dailyTarget,
      }),
  }),
];

export const toolDefinitions: Anthropic.Beta.BetaTool[] = TOOLS.map((t) => {
  const { $schema: _ignored, ...schema } = z.toJSONSchema(t.schema, { io: "input" }) as Record<string, unknown>;
  return { name: t.name, description: t.description, input_schema: schema as Anthropic.Beta.BetaTool["input_schema"] };
});

/** Ejecuta una herramienta: valida la entrada, pide confirmación si escribe y nunca lanza. */
export async function executeTool(name: string, input: unknown, ctx: ToolContext): Promise<{ content: string; isError: boolean }> {
  const t = TOOLS.find((x) => x.name === name);
  if (!t) return { content: `Herramienta desconocida: ${name}`, isError: true };
  const parsed = (t.schema as z.ZodType).safeParse(input);
  if (!parsed.success) return { content: `Entrada inválida: ${parsed.error.message}`, isError: true };
  if (t.writes) {
    const ok = await ctx.confirm(`El agente quiere ejecutar ${name} con ${JSON.stringify(parsed.data)}${config.dryRun ? " (DRY_RUN: no cambiará nada real)" : ""}. ¿Aprobar?`);
    if (!ok) return { content: "El usuario rechazó esta acción.", isError: true };
  }
  try {
    const result = await (t.run as (i: unknown, c: ToolContext) => Promise<unknown>)(parsed.data, ctx);
    let text = JSON.stringify(result);
    if (text.length > 60_000) text = text.slice(0, 60_000) + "…[truncado]";
    return { content: text, isError: false };
  } catch (e) {
    return { content: `Error: ${(e as Error).message}`, isError: true };
  }
}
