import fs from "node:fs";
import path from "node:path";

/** Carga simple de .env (sin dependencias). Las variables ya definidas en el entorno ganan. */
function loadDotEnv(file = path.resolve(process.cwd(), ".env")): void {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    const [, key, raw] = m;
    if (key && process.env[key] === undefined) {
      process.env[key] = (raw ?? "").replace(/^["']|["']$/g, "");
    }
  }
}
loadDotEnv();

const num = (name: string, def: number): number => {
  const v = process.env[name];
  if (v === undefined || v === "") return def;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`Variable ${name} inválida: ${v}`);
  return n;
};

export type SiteId = "MCO" | "MLM" | "MLA" | "MLC" | "MLB" | "MPE" | "MLU" | (string & {});

export const SITE_CURRENCY: Record<string, string> = {
  MCO: "COP", MLM: "MXN", MLA: "ARS", MLC: "CLP", MLB: "BRL", MPE: "PEN", MLU: "UYU",
};

/** Dominio de autorización OAuth por país. */
export const SITE_AUTH_DOMAIN: Record<string, string> = {
  MCO: "auth.mercadolibre.com.co",
  MLM: "auth.mercadolibre.com.mx",
  MLA: "auth.mercadolibre.com.ar",
  MLC: "auth.mercadolibre.cl",
  MLB: "auth.mercadolivre.com.br",
  MPE: "auth.mercadolibre.com.pe",
  MLU: "auth.mercadolibre.com.uy",
};

/**
 * Umbral desde el cual el envío gratis es obligatorio (lo paga el vendedor).
 * VERIFICA el valor vigente en tu país y ajústalo con FREE_SHIPPING_THRESHOLD.
 */
const DEFAULT_FREE_SHIPPING: Record<string, number> = {
  MCO: 60_000, MLM: 299, MLA: 33_000, MLC: 19_990, MLB: 79, MPE: 99, MLU: 1_500,
};

export const config = {
  siteId: (process.env.MELI_SITE_ID ?? "MCO") as SiteId,
  get currency(): string {
    return SITE_CURRENCY[this.siteId] ?? "USD";
  },
  meli: {
    apiBase: process.env.MELI_API_BASE ?? "https://api.mercadolibre.com",
    clientId: process.env.MELI_CLIENT_ID ?? "",
    clientSecret: process.env.MELI_CLIENT_SECRET ?? "",
    redirectUri: process.env.MELI_REDIRECT_URI ?? "https://localhost/callback",
    tokenFile: path.resolve(process.cwd(), process.env.MELI_TOKEN_FILE ?? "data/meli-token.json"),
  },
  claude: {
    model: process.env.CLAUDE_MODEL ?? "claude-opus-5-5",
    effort: (process.env.CLAUDE_EFFORT ?? "high") as "low" | "medium" | "high" | "xhigh" | "max",
  },
  /** Investigación profunda del producto real en internet (fotos reales + ficha verificada). */
  photoSearch: {
    enabled: (process.env.PHOTO_SEARCH ?? "true") !== "false",
    cacheDays: num("PHOTO_SEARCH_CACHE_DAYS", 30),
  },
  business: {
    /** Márgenes NETOS después de impuestos. */
    minMargin: num("MIN_MARGIN", 0.15),
    targetMargin: num("TARGET_MARGIN", 0.2),
    /** Otros impuestos sobre venta bruta (ICA, GMF…). */
    taxRate: num("TAX_RATE", 0.015),
    /** IVA (0 si no eres responsable de IVA). */
    vatRate: num("VAT_RATE", 0.19),
    /** Provisión de renta sobre la utilidad. */
    incomeTaxRate: num("INCOME_TAX_RATE", 0.35),
    /** Meta de utilidad neta mensual (después de impuestos). */
    monthlyNetGoal: num("MONTHLY_NET_GOAL", 10_000_000),
    adsRate: num("ADS_RATE", 0.08),
    /** Provisión adicional libre (% del precio). Los riesgos posventa van en `risk`. */
    returnsRate: num("OTHER_PROVISION_RATE", 0),
    /**
     * Riesgos posventa por defecto (prior). Se combinan con tus tasas reales medidas en
     * MercadoLibre (`npm run cli -- risk`) a medida que acumulas ventas.
     */
    risk: {
      returnRate: num("RETURN_RATE", 0.05),
      claimRate: num("CLAIM_RATE", 0.02),
      damageRate: num("DAMAGE_RATE", 0.01),
      warrantyRate: num("WARRANTY_RATE", 0.01),
      unsellableShare: num("UNSELLABLE_SHARE", 0.3),
      /** Si está vacío se usa el mismo costo del envío de ida cotizado. */
      returnShippingCost: process.env.RETURN_SHIPPING_COST ? num("RETURN_SHIPPING_COST", 0) : null as number | null,
      incidentHandlingCost: num("INCIDENT_HANDLING_COST", 3000),
      packagingCost: num("PACKAGING_COST", 1500),
    },
    defaultListingType: process.env.DEFAULT_LISTING_TYPE ?? "gold_pro",
    /** logistic_type para cotizar comisiones/envío: drop_off | cross_docking | fulfillment | self_service */
    logisticType: process.env.LOGISTIC_TYPE ?? "drop_off",
    /**
     * Respaldo cuando no se puede cotizar el envío (sin peso/dimensiones o sin cuenta conectada):
     * nunca se costea en 0. Pon el costo típico de tu envío gratis (ida).
     */
    fallbackShippingCost: num("FALLBACK_SHIPPING_COST", 12_000),
    /** Respaldo del cargo fijo por venta bajo el umbral si listing_prices no responde. */
    fallbackFixedFee: num("FALLBACK_FIXED_FEE", 3_000),
    /** Respaldo de la comisión si listing_prices no responde (Premium MCO ≈ 16,5–19 %). */
    fallbackCommission: num("FALLBACK_COMMISSION", 0.18),
    get freeShippingThreshold(): number {
      return num("FREE_SHIPPING_THRESHOLD", DEFAULT_FREE_SHIPPING[config.siteId] ?? Infinity);
    },
    /** Garantía por defecto para sale_terms */
    warrantyType: process.env.WARRANTY_TYPE ?? "Garantía del vendedor",
    warrantyTime: process.env.WARRANTY_TIME ?? "90 días",
    /**
     * Competitividad: no se publica si el precio que deja el margen mínimo queda más de este
     * porcentaje por ENCIMA de la mediana del mercado (no vendería). 0.10 = hasta 10 % sobre la mediana.
     */
    maxAboveMedian: num("MAX_ABOVE_MEDIAN", 0.1),
    /** Costo extra por unidad que cobra el proveedor/Dropi (alistamiento, empaque, despacho a MercadoLibre). */
    supplierHandlingFee: num("SUPPLIER_HANDLING_FEE", 0),
    /**
     * Marcas de terceros que NO se publican (réplicas = suspensión de la cuenta).
     * Agrega las que no puedas demostrar que son originales con factura.
     */
    brandBlocklist: (process.env.BRAND_BLOCKLIST ??
      "akrapovic,rizoma,yoshimura,ironman,marvel,disney,nike,adidas,apple,samsung,sony,philips,osram,bosch,honda,yamaha,suzuki,kawasaki,ktm,bmw,harley,ducati,alpinestars,shoei,agv,ls2,fox,monster,red bull,oakley")
      .split(",").map((b) => b.trim().toLowerCase()).filter(Boolean),
    /** Meta diaria de publicaciones nuevas */
    dailyTarget: num("DAILY_TARGET", 20),
  },
  dryRun: (process.env.DRY_RUN ?? "true").toLowerCase() !== "false",
  dataDir: path.resolve(process.cwd(), "data"),
};
