import fs from "node:fs";
import type { Product } from "./products.ts";
import { ProductSchema } from "./products.ts";

/**
 * Importador del catálogo de un proveedor de Dropi.
 * Acepta:
 *  - JSON de la API/exportación de Dropi (arreglo de productos, o { objects | data | products: [...] })
 *  - CSV exportado (encabezados en español o inglés; se reconocen alias comunes)
 * Los productos VARIABLES se convierten en un producto por variante (modelo User Products de MercadoLibre).
 * El precio del proveedor (sale_price / precio proveedor) es el COSTO del producto.
 */

type Raw = Record<string, any>;

const pick = (o: Raw, keys: string[]): any => {
  for (const k of keys) {
    const v = k.split(".").reduce<any>((acc, part) => (acc == null ? undefined : acc[part]), o);
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
};

const toNum = (v: unknown): number | undefined => {
  if (v === undefined || v === null || v === "") return undefined;
  if (typeof v === "number") return v;
  // "$ 38.500" / "38,500.00" / "38500"
  const s = String(v).replace(/[^\d.,-]/g, "");
  const normalized = /,\d{1,2}$/.test(s) ? s.replace(/\./g, "").replace(",", ".") : s.replace(/[.,](?=\d{3}\b)/g, "").replace(",", ".");
  const n = Number(normalized);
  return Number.isFinite(n) ? n : undefined;
};

const KEYS = {
  id: ["id", "product_id", "ID", "id_producto", "codigo"],
  name: ["name", "nombre", "title", "titulo", "product_name", "nombre_producto"],
  cost: ["sale_price", "precio_proveedor", "supplier_price", "precio", "price", "costo", "precio_dropshipping"],
  suggested: ["suggested_price", "precio_sugerido"],
  stock: ["stock", "cantidad", "inventory", "quantity", "existencias"],
  description: ["description", "descripcion", "html_description"],
  weight: ["weight", "peso"],
  length: ["long", "length", "largo"],
  width: ["width", "ancho"],
  height: ["height", "alto"],
  brand: ["brand", "marca"],
  gtin: ["gtin", "ean", "barcode", "codigo_barras", "upc"],
  supplier: ["user.name", "supplier.name", "supplier_name", "proveedor", "store_name"],
  category: ["categories.0.name", "category.name", "categoria", "category"],
  images: ["gallery", "photos", "images", "imagenes", "fotos", "pictures"],
};

function imageUrls(raw: unknown, base: string): string[] {
  const list: unknown[] = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(/[|,;\s]+/) : [];
  const urls = list
    .map((x) => (typeof x === "string" ? x : pick(x as Raw, ["urlS3", "url_s3", "url", "src", "image"])))
    .filter((x): x is string => typeof x === "string" && x.trim() !== "")
    .map((u) => u.trim())
    .map((u) => (/^https?:\/\//.test(u) ? u : base ? base.replace(/\/$/, "") + "/" + u.replace(/^\//, "") : ""))
    .filter((u) => /^https?:\/\//.test(u));
  return [...new Set(urls)];
}

/** Peso en gramos: si viene < 50 se asume kilogramos (Dropi suele usar kg). */
const grams = (v: unknown) => {
  const n = toNum(v);
  if (!n || n <= 0) return undefined;
  return n < 50 ? Math.round(n * 1000) : Math.round(n);
};

function stockOf(o: Raw): number {
  const direct = toNum(pick(o, KEYS.stock));
  if (direct !== undefined) return Math.max(0, Math.floor(direct));
  const wh = pick(o, ["warehouse_product", "warehouse_product_variation", "warehouses"]);
  if (Array.isArray(wh)) return wh.reduce((s: number, w: Raw) => s + (toNum(w.stock) ?? 0), 0);
  return 0;
}

const stripHtml = (s?: string) => (s ? s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim() : undefined);

export interface DropiImportResult {
  products: Product[];
  skipped: { id: string; name?: string; reason: string }[];
}

export function mapDropiProducts(items: Raw[], opts: { imageBase?: string; supplierFilter?: string } = {}): DropiImportResult {
  const base = opts.imageBase ?? process.env.DROPI_IMAGE_BASE ?? "";
  const products: Product[] = [];
  const skipped: DropiImportResult["skipped"] = [];

  for (const it of items) {
    const id = String(pick(it, KEYS.id) ?? "");
    const name = pick(it, KEYS.name) as string | undefined;
    const supplier = pick(it, KEYS.supplier) as string | undefined;
    if (opts.supplierFilter && supplier && !supplier.toLowerCase().includes(opts.supplierFilter.toLowerCase())) continue;

    const common = {
      brand: pick(it, KEYS.brand),
      gtin: pick(it, KEYS.gtin) ? String(pick(it, KEYS.gtin)) : undefined,
      weightGrams: grams(pick(it, KEYS.weight)),
      dimensionsCm: [KEYS.length, KEYS.width, KEYS.height].map((k) => toNum(pick(it, k))).every((n) => n && n > 0)
        ? [KEYS.length, KEYS.width, KEYS.height].map((k) => Math.ceil(toNum(pick(it, k))!)).join("x")
        : undefined,
      notes: [stripHtml(pick(it, KEYS.description))?.slice(0, 2500), pick(it, KEYS.suggested) ? `Precio sugerido del proveedor: ${toNum(pick(it, KEYS.suggested))}` : undefined]
        .filter(Boolean).join("\n") || undefined,
      supplier,
      condition: "new" as const,
    };
    const pictures = imageUrls(pick(it, KEYS.images), base);

    const variations: Raw[] = Array.isArray(it.variations) ? it.variations : [];
    const rows: { sku: string; name: string; cost?: number; stock: number; pictures: string[] }[] = [];
    if (variations.length) {
      for (const v of variations) {
        const attrs = (Array.isArray(v.attribute_values) ? v.attribute_values : [])
          .map((a: Raw) => a.value ?? a.name)
          .filter(Boolean);
        rows.push({
          sku: `DROPI-${id}-${v.id ?? rows.length + 1}`,
          name: [name, ...attrs].filter(Boolean).join(" "),
          cost: toNum(pick(v, KEYS.cost)) ?? toNum(pick(it, KEYS.cost)),
          stock: stockOf(v),
          pictures: imageUrls(pick(v, KEYS.images), base).concat(pictures),
        });
      }
    } else {
      rows.push({ sku: `DROPI-${id}`, name: name ?? "", cost: toNum(pick(it, KEYS.cost)), stock: stockOf(it), pictures });
    }

    for (const r of rows) {
      const parsed = ProductSchema.safeParse({ ...common, sku: r.sku, name: r.name, unitCost: r.cost, stock: r.stock, pictures: r.pictures });
      if (!parsed.success) {
        skipped.push({ id: r.sku, name: r.name, reason: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") });
        continue;
      }
      if (parsed.data.stock <= 0) skipped.push({ id: r.sku, name: r.name, reason: "Sin stock" });
      else if (parsed.data.pictures.length === 0) skipped.push({ id: r.sku, name: r.name, reason: "Sin fotos (revisa DROPI_IMAGE_BASE si vienen como ruta relativa)" });
      else products.push(parsed.data);
    }
  }
  return { products, skipped };
}

function parseCsv(text: string): Raw[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let q = false;
  const delim = (text.split("\n")[0] ?? "").split(";").length > (text.split("\n")[0] ?? "").split(",").length ? ";" : ",";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cur); cur = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else cur += ch;
  }
  row.push(cur);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  const header = (rows.shift() ?? []).map((h) =>
    h.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "_"),
  );
  return rows.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]?.trim() ?? ""])));
}

export function importDropiFile(file: string, opts: { imageBase?: string; supplierFilter?: string } = {}): DropiImportResult {
  const text = fs.readFileSync(file, "utf8");
  let items: Raw[];
  if (file.toLowerCase().endsWith(".json")) {
    const data = JSON.parse(text);
    items = Array.isArray(data) ? data : data.objects ?? data.data ?? data.products ?? data.results ?? [];
  } else {
    items = parseCsv(text);
  }
  return mapDropiProducts(items, opts);
}
