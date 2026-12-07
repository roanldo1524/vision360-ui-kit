import { config } from "../config.ts";
import { MeliClient, MeliError } from "../meli/client.ts";
import { priceStats, type PriceStats } from "../pricing/engine.ts";

export interface CategoryAttribute {
  id: string;
  name: string;
  value_type?: string;
  values?: { id: string; name: string }[];
  allowed_units?: { id: string; name: string }[];
  tags?: Record<string, boolean>;
  required: boolean;
  important: boolean;
}

export interface CategoryPrediction {
  domain_id: string;
  domain_name: string;
  category_id: string;
  category_name: string;
  attributes: { id: string; name: string; value_id?: string; value_name?: string }[];
}

export interface Competitor {
  id: string;
  source: "best_seller" | "catalog" | "search";
  title: string;
  price: number;
  soldQuantity?: number;
  freeShipping?: boolean;
  listingType?: string;
  permalink?: string;
  position?: number;
}

export interface MarketReport {
  query: string;
  siteId: string;
  category: CategoryPrediction | null;
  competitors: Competitor[];
  stats: PriceStats | null;
  trendKeywords: string[];
  bestSellerCount: number;
  warnings: string[];
  generatedAt: string;
}

const safe = async <T>(p: Promise<T>, warnings: string[], label: string): Promise<T | null> => {
  try {
    return await p;
  } catch (e) {
    const status = e instanceof MeliError ? e.status : "?";
    warnings.push(`${label}: no disponible (${status})`);
    return null;
  }
};

export class MarketResearch {
  constructor(private readonly meli: MeliClient, private readonly siteId = config.siteId) {}

  /** Predictor de categoría oficial: /sites/{site}/domain_discovery/search */
  async predictCategory(q: string): Promise<CategoryPrediction | null> {
    const res = await this.meli.get<CategoryPrediction[]>(`/sites/${this.siteId}/domain_discovery/search`, { q, limit: 1 });
    return res[0] ?? null;
  }

  async categoryAttributes(categoryId: string): Promise<CategoryAttribute[]> {
    const raw = await this.meli.get<Omit<CategoryAttribute, "required" | "important">[]>(`/categories/${categoryId}/attributes`);
    return raw
      .filter((a) => !a.tags?.hidden && !a.tags?.read_only)
      .map((a) => ({
        ...a,
        required: Boolean(a.tags?.required || a.tags?.catalog_required),
        important: Boolean(a.tags?.required || a.tags?.catalog_required || (a as { relevance?: number }).relevance === 1),
      }));
  }

  async trends(categoryId?: string): Promise<string[]> {
    const p = categoryId ? `/trends/${this.siteId}/${categoryId}` : `/trends/${this.siteId}`;
    const res = await this.meli.get<{ keyword: string }[]>(p);
    return res.map((t) => t.keyword);
  }

  /** Top 20 más vendidos de la categoría (hoja) con precio de cada uno. */
  async bestSellers(categoryId: string, warnings: string[]): Promise<Competitor[]> {
    const hl = await this.meli.get<{ content: { id: string; position: number; type: string }[] }>(
      `/highlights/${this.siteId}/category/${categoryId}`,
    );
    const out: Competitor[] = [];
    const items = hl.content.filter((c) => c.type === "ITEM");
    const products = hl.content.filter((c) => c.type === "PRODUCT");

    for (let i = 0; i < items.length; i += 20) {
      const chunk = items.slice(i, i + 20);
      const bulk = await safe(
        this.meli.get<{ status_code?: number; code?: number; body: Record<string, any> }[]>(`/items/bulk`, {
          ids: chunk.map((c) => c.id).join(","),
        }),
        warnings,
        "items/bulk",
      );
      for (const r of bulk ?? []) {
        const b = r.body;
        if (!b?.id || typeof b.price !== "number") continue;
        out.push({
          id: b.id, source: "best_seller", title: b.title, price: b.price, soldQuantity: b.sold_quantity,
          freeShipping: b.shipping?.free_shipping, listingType: b.listing_type_id, permalink: b.permalink,
          position: chunk.find((c) => c.id === b.id)?.position,
        });
      }
    }
    await Promise.all(
      products.map(async (pr) => {
        const p = await safe(this.meli.get<Record<string, any>>(`/products/${pr.id}`), warnings, `products/${pr.id}`);
        const price = p?.buy_box_winner?.price;
        if (p && typeof price === "number") {
          out.push({
            id: pr.id, source: "best_seller", title: p.name, price, position: pr.position,
            freeShipping: p.buy_box_winner?.shipping?.free_shipping, listingType: p.buy_box_winner?.listing_type_id,
            permalink: p.permalink,
          });
        }
      }),
    );
    return out.sort((a, b) => (a.position ?? 99) - (b.position ?? 99));
  }

  /** Productos de catálogo que coinciden con la búsqueda + precio ganador del Buy Box. */
  async catalogCompetitors(q: string, warnings: string[], limit = 15): Promise<Competitor[]> {
    const res = await safe(
      this.meli.get<{ results: { id: string; name: string }[] }>(`/products/search`, { status: "active", site_id: this.siteId, q, limit }),
      warnings,
      "products/search",
    );
    const out: Competitor[] = [];
    await Promise.all(
      (res?.results ?? []).map(async (r) => {
        const p = await safe(this.meli.get<Record<string, any>>(`/products/${r.id}`), warnings, `products/${r.id}`);
        const price = p?.buy_box_winner?.price;
        if (typeof price === "number") {
          out.push({ id: r.id, source: "catalog", title: r.name, price, permalink: p?.permalink,
            freeShipping: p?.buy_box_winner?.shipping?.free_shipping, listingType: p?.buy_box_winner?.listing_type_id });
        }
      }),
    );
    return out;
  }

  /** Búsqueda libre: MercadoLibre la ha restringido; se intenta y si falla se omite. */
  async searchCompetitors(q: string, categoryId: string | undefined, warnings: string[]): Promise<Competitor[]> {
    const res = await safe(
      this.meli.get<{ results: Record<string, any>[] }>(`/sites/${this.siteId}/search`, { q, category: categoryId, limit: 50 }),
      warnings,
      "búsqueda libre /sites/search",
    );
    return (res?.results ?? [])
      .filter((r) => typeof r.price === "number" && r.condition !== "used")
      .map((r) => ({
        id: r.id, source: "search" as const, title: r.title, price: r.price, soldQuantity: r.sold_quantity,
        freeShipping: r.shipping?.free_shipping, listingType: r.listing_type_id, permalink: r.permalink,
      }));
  }

  /** Investigación completa para un producto. Tolera fallos parciales y los reporta. */
  async research(q: string, categoryId?: string): Promise<MarketReport> {
    const warnings: string[] = [];
    let category: CategoryPrediction | null = null;
    if (categoryId) {
      const c = await safe(this.meli.get<{ id: string; name: string }>(`/categories/${categoryId}`), warnings, "categoría");
      category = c ? { domain_id: "", domain_name: "", category_id: c.id, category_name: c.name, attributes: [] } : null;
    } else {
      category = await safe(this.predictCategory(q), warnings, "predictor de categoría");
    }
    const catId = category?.category_id;

    const [best, catalog, search, trend] = await Promise.all([
      catId ? safe(this.bestSellers(catId, warnings), warnings, "más vendidos") : null,
      this.catalogCompetitors(q, warnings),
      this.searchCompetitors(q, catId, warnings),
      safe(this.trends(catId), warnings, "tendencias"),
    ]);

    const seen = new Set<string>();
    const competitors = [...(best ?? []), ...catalog, ...search].filter((c) => !seen.has(c.id) && seen.add(c.id));
    // Precios: priorizar lo que realmente compite con el producto (catálogo/búsqueda); los más vendidos de
    // la categoría pueden ser otros productos, se usan solo si no hay nada más.
    const direct = competitors.filter((c) => c.source !== "best_seller");
    const stats = priceStats((direct.length >= 3 ? direct : competitors).map((c) => c.price));
    if (!stats) warnings.push("Sin precios de competencia: el precio se calculará solo por margen.");

    return {
      query: q, siteId: this.siteId, category, competitors, stats,
      trendKeywords: trend ?? [], bestSellerCount: best?.length ?? 0, warnings,
      generatedAt: new Date().toISOString(),
    };
  }
}
