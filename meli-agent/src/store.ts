import fs from "node:fs";
import path from "node:path";
import { config } from "./config.ts";

/** Persistencia mínima en archivos JSON (borradores, investigaciones, historial). */
export function saveRecord(kind: string, id: string, data: unknown): string {
  const dir = path.join(config.dataDir, kind);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${id.replace(/[^\w.-]+/g, "_")}.json`);
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
  return file;
}

export function loadRecord<T>(kind: string, id: string): T | null {
  const file = path.join(config.dataDir, kind, `${id.replace(/[^\w.-]+/g, "_")}.json`);
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as T) : null;
}
