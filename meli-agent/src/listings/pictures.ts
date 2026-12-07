import { config } from "../config.ts";
import { MeliClient } from "../meli/client.ts";
import type { Product } from "../catalog/products.ts";

export interface PictureCheck {
  url: string;
  ok: boolean;
  width?: number;
  height?: number;
  problem?: string;
}

export interface PictureSourcing {
  pictures: string[];
  source: "catalog_csv" | "meli_catalog" | "none";
  catalogProductId?: string;
  checks: PictureCheck[];
  warnings: string[];
}

/** Lee ancho/alto de JPEG, PNG o WEBP sin dependencias. */
export function imageSize(buf: Uint8Array): { width: number; height: number } | null {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) return { width: dv.getUint32(16), height: dv.getUint32(20) };
  if (buf.length > 30 && buf[0] === 0x52 && buf[8] === 0x57) {
    const fmt = String.fromCharCode(buf[12]!, buf[13]!, buf[14]!, buf[15]!);
    if (fmt === "VP8X") return { width: 1 + (dv.getUint32(24, true) & 0xffffff), height: 1 + (dv.getUint32(27, true) & 0xffffff) };
    if (fmt === "VP8 ") return { width: dv.getUint16(26, true) & 0x3fff, height: dv.getUint16(28, true) & 0x3fff };
    if (fmt === "VP8L") {
      const b = dv.getUint32(21, true);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1]!;
      const len = dv.getUint16(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return { height: dv.getUint16(i + 5), width: dv.getUint16(i + 7) };
      i += 2 + len;
    }
  }
  return null;
}

/** Verifica que la foto exista y cumpla el mínimo de MercadoLibre (500 px; recomendado ≥ 1200 px). */
export async function checkPicture(url: string): Promise<PictureCheck> {
  try {
    const res = await fetch(url, { headers: { range: "bytes=0-65535" } });
    if (!res.ok && res.status !== 206) return { url, ok: false, problem: `HTTP ${res.status}` };
    const type = res.headers.get("content-type") ?? "";
    if (type && !type.startsWith("image/")) return { url, ok: false, problem: `No es imagen (${type})` };
    const size = imageSize(new Uint8Array(await res.arrayBuffer()));
    if (!size) return { url, ok: true, problem: "No se pudo leer el tamaño (se intentará igual)" };
    const min = Math.min(size.width, size.height);
    if (min < 500) return { url, ok: false, ...size, problem: `Muy pequeña (${size.width}x${size.height}); mínimo 500 px` };
    return { url, ok: true, ...size, problem: min < 1200 ? "Bajo 1200 px: no tendrá zoom" : undefined };
  } catch (e) {
    return { url, ok: false, problem: (e as Error).message };
  }
}

/**
 * Consigue las fotos del producto desde fuentes LEGÍTIMAS, en este orden:
 *  1. Las URLs de tu catálogo (tus fotos o las que entrega tu proveedor/dropshipper).
 *  2. Las fotos oficiales del producto de catálogo de MercadoLibre, solo si el GTIN coincide
 *     (es exactamente el mismo producto) y la publicación se asocia a ese catalog_product_id.
 * No se copian fotos de publicaciones de otros vendedores: MercadoLibre lo detecta y lo sanciona.
 */
export async function sourcePictures(meli: MeliClient, product: Product): Promise<PictureSourcing> {
  const warnings: string[] = [];
  let pictures = product.pictures;
  let source: PictureSourcing["source"] = pictures.length ? "catalog_csv" : "none";
  let catalogProductId: string | undefined;

  if (pictures.length === 0 && product.gtin) {
    try {
      const res = await meli.get<{ results: { id: string }[] }>(`/products/search`, {
        status: "active", site_id: config.siteId, product_identifier: product.gtin,
      });
      const id = res.results[0]?.id;
      if (id) {
        const p = await meli.get<{ pictures?: { url: string }[] }>(`/products/${id}`);
        pictures = (p.pictures ?? []).map((x) => x.url).filter(Boolean);
        if (pictures.length) {
          source = "meli_catalog";
          catalogProductId = id;
        }
      }
    } catch (e) {
      warnings.push(`Catálogo de MercadoLibre sin respuesta: ${(e as Error).message}`);
    }
  }
  if (pictures.length === 0)
    warnings.push("Sin fotos: agrega URLs en la columna `pictures` (tus fotos o las de tu proveedor) o el GTIN del producto.");

  const checks = await Promise.all(pictures.slice(0, 12).map(checkPicture));
  const good = checks.filter((c) => c.ok).map((c) => c.url);
  for (const c of checks) if (c.problem) warnings.push(`Foto ${c.url}: ${c.problem}`);
  if (good.length > 0 && good.length < 4) warnings.push(`Solo ${good.length} fotos válidas: lo recomendable son 6 o más (principal fondo blanco, detalle, uso, medidas, empaque).`);
  return { pictures: good, source, catalogProductId, checks, warnings };
}
