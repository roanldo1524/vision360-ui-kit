import { config } from "../config.ts";
import { MeliClient, MeliError } from "../meli/client.ts";
import type { Product } from "../catalog/products.ts";
import type { ListingDraft } from "./generator.ts";
import { saveRecord, loadRecord } from "../store.ts";

export interface ValidationCause {
  code?: string;
  message?: string;
  type?: string;
  cause_id?: number;
  references?: string[];
}

export interface PublishResult {
  sku: string;
  status: "published" | "validated_dry_run" | "invalid" | "duplicate" | "skipped_not_competitive" | "error";
  itemId?: string;
  permalink?: string;
  causes?: ValidationCause[];
  error?: string;
  body?: Record<string, unknown>;
}

let upSellerCache: boolean | null = null;

/** Vendedores migrados a User Products no envían `title`: envían `family_name`. */
export async function isUserProductSeller(meli: MeliClient): Promise<boolean> {
  if (upSellerCache !== null) return upSellerCache;
  if (!meli.userId) return false;
  const me = await meli.get<{ tags?: string[] }>(`/users/${meli.userId}`);
  upSellerCache = Boolean(me.tags?.includes("user_product_seller"));
  return upSellerCache;
}

export function buildItemBody(params: {
  product: Product;
  draft: ListingDraft;
  categoryId: string;
  price: number;
  listingType: string;
  userProductSeller: boolean;
}): Record<string, unknown> {
  const { product, draft, categoryId, price, listingType, userProductSeller } = params;
  const attrs = new Map<string, { id: string; value_name: string }>();
  for (const a of draft.attributes) if (a.value_name?.trim()) attrs.set(a.id, { id: a.id, value_name: a.value_name.trim() });
  if (product.brand && !attrs.has("BRAND")) attrs.set("BRAND", { id: "BRAND", value_name: product.brand });
  if (product.model && !attrs.has("MODEL")) attrs.set("MODEL", { id: "MODEL", value_name: product.model });
  if (product.gtin) attrs.set("GTIN", { id: "GTIN", value_name: product.gtin });
  attrs.set("SELLER_SKU", { id: "SELLER_SKU", value_name: product.sku });
  attrs.set("ITEM_CONDITION", { id: "ITEM_CONDITION", value_name: { new: "Nuevo", used: "Usado", refurbished: "Reacondicionado" }[product.condition] });

  const body: Record<string, unknown> = {
    category_id: categoryId,
    price: Math.round(price * 100) / 100,
    currency_id: config.currency,
    available_quantity: Math.floor(product.stock / (product.packSize ?? 1)),
    buying_mode: "buy_it_now",
    listing_type_id: listingType,
    condition: product.condition,
    pictures: product.pictures.map((source) => ({ source })),
    attributes: [...attrs.values()],
    sale_terms: [
      { id: "WARRANTY_TYPE", value_name: config.business.warrantyType },
      { id: "WARRANTY_TIME", value_name: config.business.warrantyTime },
    ],
  };
  if (userProductSeller) body.family_name = draft.title;
  else body.title = draft.title;
  return body;
}

export class Publisher {
  constructor(private readonly meli: MeliClient) {}

  /** ¿Ya existe una publicación activa/pausada con este SKU? Evita duplicados. */
  async findBySku(sku: string): Promise<string | null> {
    const ledger = loadRecord<PublishResult>("published", sku);
    if (ledger?.itemId) return ledger.itemId;
    if (!this.meli.userId) return null;
    try {
      const res = await this.meli.get<{ results: string[] }>(`/users/${this.meli.userId}/items/search`, { seller_sku: sku });
      return res.results[0] ?? null;
    } catch {
      return null;
    }
  }

  /** POST /items/validate → 204 si es válido; 400 con `cause[]` si no. */
  async validate(body: Record<string, unknown>): Promise<ValidationCause[]> {
    try {
      await this.meli.post(`/items/validate`, body);
      return [];
    } catch (e) {
      if (e instanceof MeliError && e.status === 400) {
        const b = e.body as { cause?: ValidationCause[]; message?: string };
        const causes = b?.cause?.length ? b.cause : [{ message: b?.message ?? e.message }];
        // Las advertencias (type=warning) no bloquean la publicación.
        return causes.filter((c) => c.type !== "warning");
      }
      throw e;
    }
  }

  async publish(params: {
    product: Product;
    body: Record<string, unknown>;
    description: string;
    dryRun?: boolean;
  }): Promise<PublishResult> {
    const { product, body, description } = params;
    const dryRun = params.dryRun ?? config.dryRun;
    const existing = await this.findBySku(product.sku);
    if (existing) return { sku: product.sku, status: "duplicate", itemId: existing };

    if (product.pictures.length === 0)
      return { sku: product.sku, status: "invalid", causes: [{ message: "El producto no tiene fotos (pictures)." }], body };
    if (product.stock <= 0)
      return { sku: product.sku, status: "invalid", causes: [{ message: "Stock en 0." }], body };

    const causes = await this.validate(body);
    if (causes.length) return { sku: product.sku, status: "invalid", causes, body };
    if (dryRun) return { sku: product.sku, status: "validated_dry_run", body };

    try {
      const item = await this.meli.post<{ id: string; permalink: string; status: string }>(`/items`, body);
      try {
        await this.meli.post(`/items/${item.id}/description`, { plain_text: description });
      } catch (e) {
        // La publicación ya existe: no se revierte, se reporta para reintentar la descripción.
        const r: PublishResult = { sku: product.sku, status: "published", itemId: item.id, permalink: item.permalink,
          error: `Publicado sin descripción: ${(e as Error).message}` };
        saveRecord("published", product.sku, { ...r, at: new Date().toISOString() });
        return r;
      }
      const r: PublishResult = { sku: product.sku, status: "published", itemId: item.id, permalink: item.permalink };
      saveRecord("published", product.sku, { ...r, at: new Date().toISOString() });
      return r;
    } catch (e) {
      const causes = e instanceof MeliError ? ((e.body as { cause?: ValidationCause[] })?.cause ?? undefined) : undefined;
      return { sku: product.sku, status: "error", error: (e as Error).message, causes, body };
    }
  }
}
