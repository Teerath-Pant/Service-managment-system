/**
 * Sorts keys inside the `catalog:` block of pnpm-workspace.yaml alphabetically.
 * Usage: bun sort-catalog.ts [path/to/pnpm-workspace.yaml]
 * Defaults to ./pnpm-workspace.yaml if no path is given.
 */

import { readFileSync, writeFileSync } from "node:fs";

import { parseDocument } from "yaml";
import type { YAMLMap } from "yaml";

const filePath = process.argv[2] ?? "./pnpm-workspace.yaml";
const raw = readFileSync(filePath, "utf-8");

const doc = parseDocument(raw);
// oxlint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
const catalog = doc.get("catalog") as YAMLMap | undefined;

if (!catalog) {
  console.log("No `catalog:` key found — nothing to sort.");
  process.exit(0);
}

// Sort the map items by key ascending (case-insensitive)
catalog.items.sort((a, b) => {
  const ka = String(a.key).toLowerCase();
  const kb = String(b.key).toLowerCase();
  return ka.localeCompare(kb);
});

writeFileSync(filePath, doc.toString(), "utf-8");
console.log(`Sorted catalog keys in ${filePath}`);
