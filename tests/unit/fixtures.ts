import { readFileSync } from "node:fs";
import path from "node:path";

export function fixture(name: string): { success: boolean; data: unknown; meta: Record<string, unknown> } {
  return JSON.parse(readFileSync(path.resolve(import.meta.dirname, "../fixtures", `${name}.json`), "utf8"));
}
