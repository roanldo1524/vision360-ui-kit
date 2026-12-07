import fs from "node:fs";
import { z } from "zod";

/** Producto del catálogo propio (lo que compras/fabricas). */
export const ProductSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(3),
  brand: z.string().optional(),
  model: z.string().optional(),
  gtin: z.string().optional(),
  unitCost: z.coerce.number().positive(),
  stock: z.coerce.number().int().nonnegative().default(0),
  condition: z.enum(["new", "used", "refurbished"]).default("new"),
  categoryId: z.string().optional(),
  pictures: z.array(z.string().url()).default([]),
  notes: z.string().optional(),
  weightGrams: z.coerce.number().positive().optional(),
  dimensionsCm: z.string().optional(), // "largo x ancho x alto"
  /** Riesgos propios del SKU (frágil, electrónico, talla…). Sobrescriben los generales. */
  returnRate: z.coerce.number().min(0).max(1).optional(),
  claimRate: z.coerce.number().min(0).max(1).optional(),
  damageRate: z.coerce.number().min(0).max(1).optional(),
  packagingCost: z.coerce.number().nonnegative().optional(),
  supplier: z.string().optional(),
  /** Unidades por publicación (2 = se vende el par). El costo y el stock se ajustan solos. */
  packSize: z.coerce.number().int().min(1).optional(),
  /** Precio de venta fijado por ti (por publicación). El agente lo respeta y solo calcula la utilidad. */
  fixedPrice: z.coerce.number().positive().optional(),
  /** Para quién / en qué se usa (ej. "camiones y furgones"): va al título y la descripción. */
  useFor: z.string().optional(),
});
export type Product = z.infer<typeof ProductSchema>;

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === "," || ch === ";") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

/**
 * Carga productos desde CSV o JSON.
 * CSV: encabezados = campos de ProductSchema; `pictures` separadas por "|".
 */
export function loadProducts(file: string): Product[] {
  const raw = fs.readFileSync(file, "utf8");
  if (file.endsWith(".json")) return z.array(ProductSchema).parse(JSON.parse(raw));
  const lines = raw.split(/\r?\n/).filter((l) => l.trim() !== "");
  const header = parseCsvLine(lines[0] ?? "");
  return lines.slice(1).map((line, i) => {
    const cells = parseCsvLine(line);
    const row: Record<string, unknown> = {};
    header.forEach((h, j) => {
      const v = cells[j];
      if (v === undefined || v === "") return;
      row[h] = h === "pictures" ? v.split("|").map((s) => s.trim()).filter(Boolean) : v;
    });
    const parsed = ProductSchema.safeParse(row);
    if (!parsed.success) throw new Error(`Fila ${i + 2} inválida: ${parsed.error.message}`);
    return parsed.data;
  });
}
