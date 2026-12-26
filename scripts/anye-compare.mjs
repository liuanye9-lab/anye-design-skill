#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
/**
 * Anye Pairwise Side-by-Side Comparison Hub Generator (Zero Dependencies).
 * Generates a self-contained offline HTML page comparing 2–3 audit directories
 * (e.g. A/B before vs after, or 3 divergent design directions) with screenshots,
 * Weighted Health Score, Design Entropy, and BC-xx diffs.
 *
 * Usage:
 *   node scripts/anye-compare.mjs <dirA> <dirB> [dirC] --labels "Baseline,Anye v1.4" --out compare.html
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function imgDataUri(filePath) {
  if (!filePath || !existsSync(filePath)) return null;
  const b64 = readFileSync(filePath).toString("base64");
  return `data:image/png;base64,${b64}`;
}

export function buildComparisonHtml(dirs, { labels = [], title = "Anye Pairwise Visual & Telemetry Comparison" } = {}) {
  const candidates = dirs.map((d, idx) => {
    const abs = resolve(d);
    const reportPath = join(abs, "report.json");
    if (!existsSync(reportPath)) throw new Error(`Missing report.json in ${abs}`);
    const report = JSON.parse(readFileSync(reportPath, "utf8"));
    return {
      label: labels[idx] || `Option ${String.fromCharCode(65 + idx)}`,
      report,
      shots: {
        desktopLight: imgDataUri(report.screenshots?.["desktop-light"]),
        desktopDark: imgDataUri(report.screenshots?.["desktop-dark"]),
        mobileLight: imgDataUri(report.screenshots?.["mobile-light"]),
        squint480: imgDataUri(report.screenshots?.["squint-480"]),
      },
    };
  });

  const cols = candidates
    .map((c) => {
      const s = c.report.summary;
      const ent = c.report.entropy?.desktop || {};
      const badgeCls = s.passed ? "pill-ok" : "pill-fail";
      const topFindings = (c.report.findings || [])
        .slice(0, 6)
        .map((f) => `<li><strong>[${escapeHtml(f.priority)}][${escapeHtml(f.bc)}]</strong> ${escapeHtml(f.message)}</li>`)
        .join("");

      return `<article class="col">
        <header class="col-head">
          <h2>${escapeHtml(c.label)}</h2>
          <span class="pill ${badgeCls}">Health ${s.healthScore}/100 · E:${s.errorCount} W:${s.warnCount}</span>
        </header>
        <div class="meta">
          <span>Font Sizes: <b>${ent.distinctFontSizes ?? "-"}</b></span>
          <span>Colors: <b>${ent.distinctColors ?? "-"}</b></span>
          <span>Radii: <b>${ent.distinctRadii ?? "-"}</b></span>
          <span>Shadows: <b>${ent.distinctShadows ?? "-"}</b></span>
          <span>Axes: <b>${ent.textLeftAxes ?? "-"}</b></span>
        </div>
        <div class="shots">
          ${c.shots.desktopLight ? `<figure><figcaption>Desktop Light (1440)</figcaption><img src="${c.shots.desktopLight}" alt="${escapeHtml(c.label)} Desktop Light" /></figure>` : ""}
          ${c.shots.desktopDark ? `<figure><figcaption>Desktop Dark</figcaption><img src="${c.shots.desktopDark}" alt="${escapeHtml(c.label)} Desktop Dark" /></figure>` : ""}
          <div class="mini-row">
            ${c.shots.mobileLight ? `<figure><figcaption>Mobile (390)</figcaption><img src="${c.shots.mobileLight}" alt="${escapeHtml(c.label)} Mobile" /></figure>` : ""}
            ${c.shots.squint480 ? `<figure><figcaption>Squint Test (480)</figcaption><img src="${c.shots.squint480}" alt="${escapeHtml(c.label)} Squint" /></figure>` : ""}
          </div>
        </div>
        <div class="findings">
          <h3>Top Findings</h3>
          ${topFindings ? `<ul>${topFindings}</ul>` : `<p class="clean">Zero Gate 1 violations.</p>`}
        </div>
      </article>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Inter", "PingFang SC", system-ui, sans-serif; background: #f5f5f7; color: #1d1d1f; padding: 24px; }
    h1 { margin: 0 0 20px; font-size: 24px; }
    .grid { display: grid; grid-template-columns: repeat(${candidates.length}, minmax(0, 1fr)); gap: 20px; align-items: start; }
    .col { background: #fff; border-radius: 20px; padding: 20px; box-shadow: 0 2px 14px rgba(0,0,0,0.06); display: flex; flex-direction: column; gap: 16px; }
    .col-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .col-head h2 { margin: 0; font-size: 18px; }
    .pill { padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; }
    .pill-ok { background: rgba(21,128,61,0.12); color: #146c35; }
    .pill-fail { background: rgba(201,42,42,0.12); color: #b91c1c; }
    .meta { display: flex; flex-wrap: wrap; gap: 12px; font-size: 13px; color: #515154; background: #f5f5f7; padding: 10px 14px; border-radius: 12px; }
    .shots { display: flex; flex-direction: column; gap: 12px; }
    .mini-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    figure { margin: 0; display: flex; flex-direction: column; gap: 6px; }
    figcaption { font-size: 12px; color: #5c5c61; font-weight: 500; }
    img { width: 100%; border-radius: 12px; border: 1px solid rgba(0,0,0,0.08); display: block; }
    .findings h3 { margin: 0 0 8px; font-size: 14px; }
    .findings ul { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #515154; }
    .clean { margin: 0; font-size: 13px; color: #146c35; font-weight: 500; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <div class="grid">${cols}</div>
</body>
</html>`;
}

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  try {
    const argv = process.argv.slice(2);
    const dirs = [];
    let labels = [];
    let out = ".anye-audit/compare.html";
    let title = "Anye Pairwise Visual & Telemetry Comparison";

    for (let i = 0; i < argv.length; i++) {
      if (argv[i] === "--labels" && argv[i + 1]) labels = argv[++i].split(",").map((s) => s.trim());
      else if (argv[i] === "--out" && argv[i + 1]) out = argv[++i];
      else if (argv[i] === "--title" && argv[i + 1]) title = argv[++i];
      else if (!argv[i].startsWith("-")) dirs.push(argv[i]);
    }
    if (dirs.length < 2) {
      console.error("Usage: node scripts/anye-compare.mjs <dirA> <dirB> [dirC] --labels \"A,B\" --out compare.html");
      process.exit(2);
    }
    const html = buildComparisonHtml(dirs, { labels, title });
    const absOut = resolve(out);
    mkdirSync(dirname(absOut), { recursive: true });
    writeFileSync(absOut, html, "utf8");
    console.log(`Generated pairwise comparison page: ${absOut}`);
  } catch (err) {
    console.error(`[anye-compare] Error: ${err.message}`);
    process.exit(1);
  }
}
