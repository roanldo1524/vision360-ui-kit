#!/usr/bin/env -S npx tsx
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { parseArgs } from "node:util";
import { config } from "./config.ts";
import { researchProduct, mergePictures } from "./research/productIntel.ts";
import { MeliClient } from "./meli/client.ts";
import { loadProducts, type Product } from "./catalog/products.ts";
import { MarketResearch } from "./research/market.ts";
import { PriceQuoter } from "./pricing/quote.ts";
import type { Strategy } from "./pricing/engine.ts";
import { runDaily } from "./pipeline/daily.ts";
import { runOptimize, monthlyOrders } from "./pipeline/optimize.ts";
import { SalesAgent, type AgentRole } from "./agent/agent.ts";
import { measureRisk } from "./research/risk.ts";
import { importDropiFiles, applyPackRules, applyUseRules } from "./catalog/dropi.ts";
import { screenCatalog } from "./pipeline/screen.ts";
import fs from "node:fs";

const HELP = `meli-agent — máquina de ventas para MercadoLibre

Uso: npm run cli -- <comando> [opciones]

  auth [CODE]                 Sin CODE muestra la URL de autorización; con CODE guarda el token.
  import-dropi <archivo...>   Convierte el catálogo del proveedor de Dropi (JSON o CSV) al formato del agente.
                              --out data/catalogo.json  --supplier "<nombre>" (filtra un proveedor)
                              --pack "pepino=2@99900" (en par y a precio fijo; sin @ el precio lo calcula)
                              --use "pepino=camiones y furgones" (para quién es; separa reglas con ;)
  screen                      Evalúa TODO el catálogo (sin publicar): utilidad, competitividad y
                              costo máximo negociable con el proveedor. El Publicador usa este ranking.
  research "<búsqueda>"       Investigación de mercado (categoría, más vendidos, precios, tendencias).
  intel <SKU>                 Investiga el producto real en internet: fotos reales verificadas del
                              mismo producto y ficha técnica (--refresh para no usar la caché).
  quote <SKU>                 Precio recomendado con costos e impuestos reales.
  daily                       Jornada del PUBLICADOR: publica hasta la meta diaria (--target).
  optimize                    Jornada del OPTIMIZADOR: audita publicaciones; --apply aplica precios.
  machine                     daily + optimize en secuencia (para programar una vez al día).
  orders                      Órdenes del mes actual.
  risk [días]                 Mide tus tasas reales de devoluciones y reclamos (por defecto 90 días)
                              y las usa desde ese momento para costear los precios.
  agent <publicador|optimizador>  Conversación con el agente (o -m "tarea" para una sola tarea).

Opciones:
  --catalog <archivo>   CSV/JSON del catálogo (por defecto examples/productos.csv)
  --strategy <s>        penetration | competitive | premium (por defecto competitive)
  --target <n>          meta de publicaciones (por defecto DAILY_TARGET=${config.business.dailyTarget})
  --category <id>       forzar categoría en research
  --limit <n>           máximo de publicaciones a auditar
  --apply               optimize: aplica los cambios de precio seguros (requiere DRY_RUN=false)
  -m, --message <txt>   agent: tarea única, no interactiva
  -y, --yes             agent: aprobar automáticamente las acciones (usar con cuidado)
`;

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      catalog: { type: "string", default: "examples/productos.csv" },
      out: { type: "string", default: "data/catalogo.json" },
      supplier: { type: "string" },
      pack: { type: "string" },
      use: { type: "string" },
      refresh: { type: "boolean" },
      strategy: { type: "string", default: "competitive" },
      target: { type: "string" },
      category: { type: "string" },
      limit: { type: "string" },
      apply: { type: "boolean", default: false },
      message: { type: "string", short: "m" },
      yes: { type: "boolean", short: "y", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  const [cmd, arg] = positionals;
  if (!cmd || values.help) return void console.log(HELP);

  const meli = new MeliClient();
  const catalog = (): Product[] => loadProducts(values.catalog!);
  const strategy = values.strategy as Strategy;
  const requireAuth = () => {
    if (!meli.isAuthenticated) throw new Error("Primero autoriza la cuenta: npm run cli -- auth");
  };
  console.log(`[${config.siteId} · ${config.currency} · ${config.dryRun ? "DRY_RUN (simulación)" : "MODO REAL"}]`);

  switch (cmd) {
    case "auth": {
      if (!config.meli.clientId || !config.meli.clientSecret) throw new Error("Configura MELI_CLIENT_ID y MELI_CLIENT_SECRET en .env");
      if (!arg) {
        console.log("1) Abre esta URL con la cuenta ADMINISTRADORA del vendedor y autoriza:\n");
        console.log(MeliClient.authorizationUrl());
        console.log("\n2) Copia el parámetro ?code=... de la URL a la que te redirige y ejecuta:\n   npm run cli -- auth <CODE>");
        return;
      }
      const t = await meli.exchangeCode(arg);
      console.log(`✔ Autorizado. user_id=${t.user_id}. Token guardado en ${config.meli.tokenFile}`);
      return;
    }
    case "import-dropi": {
      if (!arg) throw new Error("Uso: import-dropi <archivo.json|csv> [--out data/catalogo.json] [--supplier nombre]");
      const r = importDropiFiles(positionals.slice(1), { supplierFilter: values.supplier });
      r.products = applyUseRules(applyPackRules(r.products, values.pack), values.use);
      fs.mkdirSync("data", { recursive: true });
      fs.writeFileSync(values.out!, JSON.stringify(r.products, null, 2));
      console.log(`✔ ${r.products.length} productos listos en ${values.out} · ${r.skipped.length} omitidos`);
      for (const s of r.skipped.slice(0, 30)) console.log(`  · ${s.id} ${s.name ?? ""}: ${s.reason}`);
      console.log(`Siguiente: npm run cli -- screen --catalog ${values.out}`);
      return;
    }
    case "screen": {
      requireAuth();
      const { rows, reportFile } = await screenCatalog(meli, catalog(), { strategy });
      console.log(`\n${rows.filter((r) => r.publishable).length}/${rows.length} publicables. Reporte: ${reportFile}`);
      return;
    }
    case "research": {
      requireAuth();
      if (!arg) throw new Error('Uso: research "<búsqueda>"');
      const r = await new MarketResearch(meli).research(arg, values.category);
      console.log(`Categoría: ${r.category?.category_id} ${r.category?.category_name ?? ""}`);
      if (r.stats) console.log(`Precios (${r.stats.count}): p25 ${Math.round(r.stats.p25)} · mediana ${Math.round(r.stats.median)} · p75 ${Math.round(r.stats.p75)}`);
      console.table(r.competitors.slice(0, 15).map((c) => ({ fuente: c.source, pos: c.position ?? "", precio: c.price, titulo: c.title?.slice(0, 60) })));
      console.log("Tendencias:", r.trendKeywords.slice(0, 15).join(", "));
      for (const w of r.warnings) console.log("⚠", w);
      return;
    }
    case "intel": {
      const product = catalog().find((p) => p.sku === arg);
      if (!product) throw new Error(`SKU ${arg} no está en ${values.catalog}`);
      const intel = await researchProduct(product, { refresh: values.refresh });
      console.log(`Mismo producto encontrado: ${intel.sameProductFound ? "sí" : "no"} · ${intel.productName}`);
      console.log(`Búsquedas: ${intel.searchTerms.join(", ")}`);
      for (const s of intel.specs) console.log(`  - ${s.name}: ${s.value}  (${s.source})`);
      console.log(`Fotos reales verificadas: ${intel.pictures.length}`);
      for (const p of intel.pictures) console.log(`  [${p.kind}${p.whiteBackground ? ", fondo blanco" : ""}] ${p.url}`);
      for (const c of intel.conflicts) console.log(`  ⚠ ${c}`);
      console.log("Fotos que se usarán:", mergePictures(product.pictures, intel));
      return;
    }
    case "quote": {
      requireAuth();
      const product = catalog().find((p) => p.sku === arg);
      if (!product) throw new Error(`SKU ${arg} no está en ${values.catalog}`);
      const r = await new MarketResearch(meli).research([product.name, product.brand].filter(Boolean).join(" "), product.categoryId);
      const cat = product.categoryId ?? r.category?.category_id;
      if (!cat) throw new Error("No se pudo predecir la categoría; define categoryId.");
      const q = await new PriceQuoter(meli).quote({ product, categoryId: cat, market: r.stats, strategy });
      console.log(`Precio recomendado: ${q.recommendedPrice} ${config.currency} (${q.verdict})`);
      console.log(`Piso (margen ${config.business.minMargin * 100} %): ${Math.round(q.floorPrice ?? NaN)} · objetivo: ${Math.round(q.targetPrice ?? NaN)} · mercado: ${Math.round(q.marketTarget ?? NaN)}`);
      console.table(q.breakdown);
      console.log(`Riesgos usados: devolución ${(q.risk.returnRate * 100).toFixed(1)} % · reclamo ${(q.risk.claimRate * 100).toFixed(1)} % · daño ${(q.risk.damageRate * 100).toFixed(1)} % · garantía ${(q.risk.warrantyRate * 100).toFixed(1)} % · guía devolución ${q.risk.returnShippingCost} · empaque ${q.risk.packagingCost}`);
      for (const n of q.notes) console.log("•", n);
      return;
    }
    case "daily": {
      requireAuth();
      const s = await runDaily(meli, catalog(), { target: values.target ? Number(values.target) : undefined, strategy });
      console.log(`\nReporte: ${s.reportFile}`);
      return;
    }
    case "optimize": {
      requireAuth();
      const { reportFile, audits } = await runOptimize(meli, catalog(), { apply: values.apply, limit: values.limit ? Number(values.limit) : undefined });
      console.log(`${audits.length} auditadas, ${audits.filter((a) => a.actions.length).length} con acciones. Reporte: ${reportFile}`);
      return;
    }
    case "machine": {
      requireAuth();
      const s = await runDaily(meli, catalog(), { target: values.target ? Number(values.target) : undefined, strategy });
      const o = await runOptimize(meli, catalog(), { apply: values.apply });
      const m = await monthlyOrders(meli);
      await measureRisk(meli).catch((e) => console.log("⚠ No se pudieron medir reclamos:", (e as Error).message));
      console.log(`\nPublicador: ${s.published + s.validatedDryRun}/${s.target} · Optimizador: ${o.audits.length} revisadas · Órdenes del mes: ${m.total}`);
      console.log(`Reportes: ${s.reportFile} · ${o.reportFile}`);
      return;
    }
    case "risk": {
      requireAuth();
      const m = await measureRisk(meli, arg ? Number(arg) : 90);
      console.log(`Últimos ${m.days} días: ${m.orders} órdenes`);
      console.log(`Devoluciones: ${m.returns} (${(m.returnRate * 100).toFixed(2)} %) · Reclamos perdidos: ${m.claimsLost} (${(m.claimRate * 100).toFixed(2)} %) · Ganados/cubiertos: ${m.claimsWon}`);
      console.log(`No recibidos (PNR): ${m.notReceived} · Defectuoso/diferente (PDD): ${m.defectiveOrDifferent}`);
      console.log("Guardado en data/risk-rates.json: los próximos precios ya incluyen estas tasas.");
      return;
    }
    case "orders": {
      requireAuth();
      const m = await monthlyOrders(meli);
      console.log(`Órdenes desde ${m.from}: ${m.total}`);
      return;
    }
    case "agent": {
      requireAuth();
      const role = (arg ?? "publicador") as AgentRole;
      if (!["publicador", "optimizador"].includes(role)) throw new Error("Rol: publicador | optimizador");
      const rl = readline.createInterface({ input: stdin, output: stdout });
      const agent = new SalesAgent(role, {
        meli,
        catalog: catalog(),
        log: (s) => console.log(s),
        confirm: async (q) => {
          if (values.yes) return true;
          const a = await rl.question(`\n⚠ ${q} [s/N] `);
          return /^s(i|í)?$/i.test(a.trim());
        },
      });
      try {
        if (values.message) {
          console.log(await agent.send(values.message));
          return;
        }
        console.log(`Agente ${role} listo. Escribe tu instrucción (o "salir").`);
        for (;;) {
          const q = (await rl.question("\n> ")).trim();
          if (!q || q === "salir") break;
          console.log("\n" + (await agent.send(q)));
        }
      } finally {
        rl.close();
      }
      return;
    }
    default:
      console.log(HELP);
  }
}

main().catch((e) => {
  console.error("✘", e instanceof Error ? e.message : e);
  process.exit(1);
});
