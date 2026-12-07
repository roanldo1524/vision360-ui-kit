import fs from "node:fs";
import path from "node:path";
import { config } from "../config.ts";
import { MeliClient } from "../meli/client.ts";
import type { Product } from "../catalog/products.ts";
import { publishProduct, type ProductRun } from "./publishProduct.ts";
import type { Strategy } from "../pricing/engine.ts";
import { loadRecord } from "../store.ts";
import { rankByScreening } from "./screen.ts";

export interface DailySummary {
  date: string;
  target: number;
  dryRun: boolean;
  published: number;
  validatedDryRun: number;
  invalid: number;
  duplicates: number;
  skippedNotCompetitive: number;
  errors: number;
  runs: ProductRun[];
  reportFile: string;
}

/**
 * Jornada diaria: toma productos del catálogo que aún no están publicados y los procesa
 * en paralelo (3 a la vez) hasta lograr `target` publicaciones exitosas o agotar la cola.
 */
export async function runDaily(
  meli: MeliClient,
  catalog: Product[],
  opts: { target?: number; strategy?: Strategy; dryRun?: boolean; concurrency?: number; log?: (s: string) => void } = {},
): Promise<DailySummary> {
  const target = opts.target ?? config.business.dailyTarget;
  const dryRun = opts.dryRun ?? config.dryRun;
  const log = opts.log ?? console.log;
  const queue = rankByScreening(catalog).filter((p) => !loadRecord("published", p.sku) && p.stock > 0);
  log(`Cola: ${queue.length} productos sin publicar · meta: ${target} · ${dryRun ? "SIMULACIÓN (DRY_RUN)" : "PUBLICACIÓN REAL"}`);

  const runs: ProductRun[] = [];
  let successes = 0;
  let idx = 0;
  const worker = async () => {
    while (successes < target && idx < queue.length) {
      const product = queue[idx++]!;
      const run = await publishProduct(meli, product, { strategy: opts.strategy, dryRun });
      runs.push(run);
      const ok = run.result.status === "published" || run.result.status === "validated_dry_run";
      if (ok) successes++;
      const price = run.quote ? `${Math.round(run.quote.recommendedPrice)} ${config.currency} (margen ${(run.quote.breakdown.margin * 100).toFixed(1)} %)` : "";
      log(`${ok ? "✔" : "✘"} ${product.sku} → ${run.result.status} ${run.result.itemId ?? ""} ${price} ${run.result.error ?? ""}`.trim());
      if (run.result.causes?.length) for (const c of run.result.causes) log(`    · ${c.code ?? ""} ${c.message ?? ""}`);
    }
  };
  await Promise.all(Array.from({ length: opts.concurrency ?? 3 }, worker));

  const count = (s: string) => runs.filter((r) => r.result.status === s).length;
  const date = new Date().toISOString().slice(0, 10);
  const summary: DailySummary = {
    date, target, dryRun,
    published: count("published"), validatedDryRun: count("validated_dry_run"),
    invalid: count("invalid"), duplicates: count("duplicate"), errors: count("error"),
    skippedNotCompetitive: count("skipped_not_competitive"),
    runs, reportFile: path.join(config.dataDir, "reports", `daily-${date}.md`),
  };
  fs.mkdirSync(path.dirname(summary.reportFile), { recursive: true });
  fs.writeFileSync(summary.reportFile, renderDailyReport(summary));
  if (successes < target) log(`⚠ Meta no alcanzada: ${successes}/${target}. Agrega más productos con fotos y stock al catálogo.`);
  return summary;
}

function renderDailyReport(s: DailySummary): string {
  const lines = [
    `# Jornada ${s.date} — ${s.dryRun ? "simulación" : "publicación real"}`,
    "",
    `Meta: **${s.target}** · Publicados: **${s.published}** · Validados (simulación): ${s.validatedDryRun} · Rechazados: ${s.invalid} · Duplicados: ${s.duplicates} · No competitivos (descartados): ${s.skippedNotCompetitive} · Errores: ${s.errors}`,
    "",
    "| SKU | Estado | Precio | Utilidad neta/u | Margen | Riesgo posventa/u | Impuestos/u | Mediana mercado | Veredicto | Título | Item |",
    "|---|---|---:|---:|---:|---:|---:|---:|---|---|---|",
  ];
  for (const r of s.runs) {
    const q = r.quote;
    lines.push(
      `| ${r.sku} | ${r.result.status} | ${q ? Math.round(q.recommendedPrice) : ""} | ${q ? Math.round(q.breakdown.netProfit) : ""} | ${q ? (q.breakdown.margin * 100).toFixed(1) + " %" : ""} | ${q ? Math.round(q.breakdown.returnsCost + q.breakdown.claimsCost + q.breakdown.damageCost + q.breakdown.warrantyCost + q.breakdown.packaging) : ""} | ${q ? Math.round(q.breakdown.vat + q.breakdown.taxes + q.breakdown.incomeTax) : ""} | ${r.market?.stats ? Math.round(r.market.stats.median) : ""} | ${q?.verdict ?? ""} | ${r.draft?.title ?? ""} | ${r.result.permalink ?? r.result.itemId ?? ""} |`,
    );
  }
  const problems = s.runs.filter((r) => r.result.causes?.length || r.result.error || r.quote?.notes.length);
  if (problems.length) {
    lines.push("", "## Observaciones");
    for (const r of problems) {
      lines.push(`### ${r.sku}`);
      for (const n of r.quote?.notes ?? []) lines.push(`- ${n}`);
      for (const c of r.result.causes ?? []) lines.push(`- ${c.code ?? ""} ${c.message ?? ""}`);
      if (r.result.error) lines.push(`- ${r.result.error}`);
      for (const m of r.draft?.missingRequiredAttributes ?? []) lines.push(`- Falta dato: ${m}`);
      for (const f of r.draft?.riskFlags ?? []) lines.push(`- Riesgo: ${f}`);
    }
  }
  return lines.join("\n") + "\n";
}
