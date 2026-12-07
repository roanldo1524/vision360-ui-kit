import fs from "node:fs";
import path from "node:path";
import { config } from "../config.ts";
import { MeliClient } from "../meli/client.ts";
import type { Product } from "../catalog/products.ts";
import { PriceQuoter } from "../pricing/quote.ts";
import { charmPrice } from "../pricing/engine.ts";

export interface ItemAudit {
  itemId: string;
  sku?: string;
  title: string;
  price: number;
  soldQuantity: number;
  visits30d: number | null;
  conversion30d: number | null;
  qualityScore: number | null;
  qualityLevel: string | null;
  qualityOpportunities: string[];
  automated: boolean;
  catalog: { status: string; priceToWin: number | null } | null;
  suggestion: { status: string; suggested: number | null; lowest: number | null } | null;
  floorPrice: number | null;
  actions: Action[];
}

export type Action =
  | { type: "reprice"; newPrice: number; reason: string }
  | { type: "improve_listing"; reason: string }
  | { type: "promote"; reason: string }
  | { type: "restock"; reason: string };

/** Pagina todos los ítems activos del vendedor. */
export async function listMyItems(meli: MeliClient, status = "active"): Promise<string[]> {
  if (!meli.userId) throw new Error("Requiere autenticación de MercadoLibre.");
  const ids: string[] = [];
  for (let offset = 0; offset < 1000; offset += 100) {
    const res = await meli.get<{ results: string[]; paging: { total: number } }>(`/users/${meli.userId}/items/search`, {
      status, limit: 100, offset,
    });
    ids.push(...res.results);
    if (offset + 100 >= res.paging.total) break;
  }
  return ids;
}

const opt = async <T>(p: Promise<T>): Promise<T | null> => p.catch(() => null);

export async function auditItem(meli: MeliClient, itemId: string, catalogBySku: Map<string, Product>): Promise<ItemAudit> {
  const item = await meli.get<Record<string, any>>(`/items/${itemId}`);
  const sku: string | undefined =
    item.seller_custom_field ?? item.attributes?.find((a: any) => a.id === "SELLER_SKU")?.value_name ?? undefined;
  const today = new Date().toISOString().slice(0, 10);

  const [perf, visits, ptw, sug] = await Promise.all([
    opt(meli.get<Record<string, any>>(`/item/${itemId}/performance`)),
    opt(meli.get<{ results: { total: number }[] }>(`/items/${itemId}/visits/time_window`, { last: 30, unit: "day", ending: today })),
    item.catalog_listing ? opt(meli.get<Record<string, any>>(`/items/${itemId}/price_to_win`, { version: "v2" })) : null,
    opt(meli.get<Record<string, any>>(`/suggestions/items/${itemId}/details`)),
  ]);

  const visits30d = visits ? visits.results.reduce((s, r) => s + r.total, 0) : null;
  const opportunities: string[] = [];
  for (const b of perf?.buckets ?? [])
    for (const v of b.variables ?? [])
      for (const r of v.rules ?? []) if (r.status !== "COMPLETED" && r.wordings?.title) opportunities.push(r.wordings.title);

  const product = sku ? catalogBySku.get(sku) : undefined;
  let floor: number | null = null;
  if (product) {
    const q = await opt(new PriceQuoter(meli).quote({ product, categoryId: item.category_id, market: null, listingType: item.listing_type_id }));
    floor = q?.floorPrice ?? null;
  }

  const audit: ItemAudit = {
    itemId, sku, title: item.title, price: item.price, soldQuantity: item.sold_quantity ?? 0,
    visits30d, conversion30d: null,
    qualityScore: perf?.score ?? null, qualityLevel: perf?.level_wording ?? null,
    qualityOpportunities: [...new Set(opportunities)].slice(0, 8),
    automated: (item.tags ?? []).includes("dynamic_standard_price"),
    catalog: ptw ? { status: ptw.status, priceToWin: ptw.price_to_win ?? null } : null,
    suggestion: sug ? { status: sug.status, suggested: sug.suggested_price?.amount ?? null, lowest: sug.lowest_price?.amount ?? null } : null,
    floorPrice: floor,
    actions: [],
  };

  // ── Reglas de optimización ──
  if (audit.qualityScore !== null && audit.qualityScore < 80)
    audit.actions.push({ type: "improve_listing", reason: `Calidad ${audit.qualityScore}/100 (${audit.qualityLevel}). ${audit.qualityOpportunities.slice(0, 3).join("; ")}` });

  const candidates: { price: number; reason: string }[] = [];
  if (audit.catalog && audit.catalog.status !== "winning" && audit.catalog.priceToWin)
    candidates.push({ price: audit.catalog.priceToWin, reason: `Catálogo: ${audit.catalog.status}; precio para ganar ${audit.catalog.priceToWin}` });
  if (audit.suggestion?.suggested && /high/.test(audit.suggestion.status) && audit.suggestion.suggested < item.price)
    candidates.push({ price: audit.suggestion.suggested, reason: `Referencia de precios: ${audit.suggestion.status}, sugerido ${audit.suggestion.suggested}` });
  for (const c of candidates) {
    if (audit.automated) {
      audit.actions.push({ type: "improve_listing", reason: `${c.reason}, pero el precio está automatizado por MercadoLibre: ajusta min/max de la automatización.` });
      break;
    }
    if (floor === null) {
      audit.actions.push({ type: "improve_listing", reason: `${c.reason}. Sin costo en el catálogo (SKU ${sku ?? "?"}): no se puede validar margen.` });
      break;
    }
    const newPrice = charmPrice(Math.max(c.price, floor), config.currency);
    if (newPrice < item.price) {
      audit.actions.push({ type: "reprice", newPrice, reason: `${c.reason}. Piso de margen ${Math.round(floor)}.` });
      break;
    }
  }

  if (visits30d !== null && visits30d < 50)
    audit.actions.push({ type: "promote", reason: config.business.adsRate > 0
      ? `Solo ${visits30d} visitas en 30 días: activa Product Ads, mejora título/foto principal.`
      : `Solo ${visits30d} visitas en 30 días (venta orgánica): reescribe el título con las búsquedas reales, cambia la foto principal a fondo blanco, completa TODOS los atributos de la ficha, responde preguntas rápido y revisa el precio frente a la competencia.` });
  if (visits30d !== null && visits30d > 300 && audit.soldQuantity === 0)
    audit.actions.push({ type: "improve_listing", reason: "Muchas visitas sin ventas: revisa precio, fotos, envío y preguntas." });
  if ((item.available_quantity ?? 0) < 5 && item.status === "active")
    audit.actions.push({ type: "restock", reason: `Stock bajo (${item.available_quantity}).` });

  return audit;
}

/** Revisa todas las publicaciones activas; con apply=true aplica cambios de precio seguros. */
export async function runOptimize(
  meli: MeliClient,
  catalog: Product[],
  opts: { apply?: boolean; limit?: number; log?: (s: string) => void } = {},
): Promise<{ audits: ItemAudit[]; reportFile: string }> {
  const log = opts.log ?? console.log;
  const bySku = new Map(catalog.map((p) => [p.sku, p]));
  const ids = (await listMyItems(meli)).slice(0, opts.limit ?? 500);
  log(`Auditando ${ids.length} publicaciones activas…`);
  const audits: ItemAudit[] = [];
  for (let i = 0; i < ids.length; i += 5) {
    const batch = await Promise.all(ids.slice(i, i + 5).map((id) => auditItem(meli, id, bySku).catch((e) => {
      log(`✘ ${id}: ${(e as Error).message}`);
      return null;
    })));
    audits.push(...batch.filter((a): a is ItemAudit => a !== null));
  }

  const apply = (opts.apply ?? false) && !config.dryRun;
  for (const a of audits) {
    for (const act of a.actions) {
      if (act.type !== "reprice") continue;
      if (!apply) continue;
      try {
        await meli.put(`/items/${a.itemId}`, { price: act.newPrice });
        log(`✔ ${a.itemId} precio ${a.price} → ${act.newPrice}`);
      } catch (e) {
        log(`✘ ${a.itemId} no se pudo cambiar precio: ${(e as Error).message}`);
      }
    }
  }

  const date = new Date().toISOString().slice(0, 10);
  const reportFile = path.join(config.dataDir, "reports", `optimize-${date}.md`);
  const lines = [
    `# Optimización ${date} ${apply ? "(cambios de precio aplicados)" : "(solo recomendaciones)"}`,
    "",
    "| Item | SKU | Precio | Visitas 30d | Vendidos | Calidad | Acciones |",
    "|---|---|---:|---:|---:|---:|---|",
    ...audits
      .sort((x, y) => y.actions.length - x.actions.length)
      .map((a) => `| ${a.itemId} | ${a.sku ?? ""} | ${a.price} | ${a.visits30d ?? ""} | ${a.soldQuantity} | ${a.qualityScore ?? ""} | ${a.actions.map((x) => (x.type === "reprice" ? `reprice→${x.newPrice}: ${x.reason}` : `${x.type}: ${x.reason}`)).join("<br>")} |`),
  ];
  fs.mkdirSync(path.dirname(reportFile), { recursive: true });
  fs.writeFileSync(reportFile, lines.join("\n") + "\n");
  return { audits, reportFile };
}

/** Órdenes del mes (para medir el avance hacia la meta mensual). */
export async function monthlyOrders(meli: MeliClient, monthOffset = 0): Promise<{ from: string; to: string; total: number }> {
  if (!meli.userId) throw new Error("Requiere autenticación.");
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthOffset, 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthOffset + 1, 1));
  const iso = (d: Date) => d.toISOString().replace("Z", "-00:00");
  const res = await meli.get<{ paging: { total: number } }>(`/orders/search`, {
    seller: meli.userId, "order.date_created.from": iso(start), "order.date_created.to": iso(end), limit: 1,
  });
  return { from: iso(start), to: iso(end), total: res.paging.total };
}
