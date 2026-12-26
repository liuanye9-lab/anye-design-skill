#!/usr/bin/env node
/**
 * Download & self-host open-source OFL Inter Variable WOFF2 (~340KB) into kits/fonts/
 * so Windows / Linux / macOS render identical crisp Latin typography without relying on SF Pro.
 */

import { writeFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const FONT_URL = "https://cdn.jsdelivr.net/gh/rsms/inter@v4.1/docs/font-files/InterVariable.woff2";
const OUT_PATH = resolve(import.meta.dirname, "..", "kits", "fonts", "InterVariable.woff2");

async function main() {
  mkdirSync(dirname(OUT_PATH), { recursive: true });
  console.log(`Fetching Inter Variable WOFF2 (OFL) from ${FONT_URL}...`);
  const res = await fetch(FONT_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching font`);
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(OUT_PATH, buf);
  const kb = Math.round(statSync(OUT_PATH).size / 1024);
  console.log(`Saved ${OUT_PATH} (${kb} KB).`);
}

main().catch((err) => {
  console.error(`[fetch-fonts] ${err.message}`);
  process.exit(1);
});
