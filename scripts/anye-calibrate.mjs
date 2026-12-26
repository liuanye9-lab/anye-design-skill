#!/usr/bin/env node
/**
 * Anye Calibration Runner (v2.0):
 * Observational site diagnostics and labeled local assertions; no FPR or aesthetic claim.
 *
 * Usage:
 *   node scripts/anye-calibrate.mjs [--local-only] [--out .anye-audit/calibration]
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { runAudit } from "./anye-audit.mjs";

const ROOT = resolve(import.meta.dirname, "..");

async function main() {
  const argv = process.argv.slice(2);
  const localOnly = argv.includes("--local-only");
  const outIdx = argv.indexOf("--out");
  const outDir = resolve(outIdx >= 0 && argv[outIdx + 1] ? argv[outIdx + 1] : join(ROOT, ".anye-audit", "calibration"));
  mkdirSync(outDir, { recursive: true });

  const cfg = JSON.parse(readFileSync(join(ROOT, "calibration", "sites.json"), "utf8"));
  const targets = cfg.benchmarks.filter((b) => !localOnly || !/^https?:\/\//i.test(b.url));

  const rows = [];
  let assertionFailures = 0, assertionCount = 0;
  for (const item of targets) {
    const target = /^https?:\/\//i.test(item.url) ? item.url : join(ROOT, item.url);
    const siteOut = join(outDir, item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
    console.log(`Calibrating [${item.expectedQuality.toUpperCase()}] ${item.name} (${item.url})...`);
    try {
      const { report } = await runAudit({
        target,
        viewports: item.viewports || ["desktop"],
        scopes: ["geometry", "optics", "ux", "motion"],
        stress: false,
        outDir: siteOut,
        screenshots: false,
      });
      const actualErrors = new Set(report.findings.filter(f => f.severity === "ERROR").map(f => f.rule));
      const assertions = [
        ...(item.assertPresentErrors || []).map(rule => ({ rule, expected: "present", passed: actualErrors.has(rule) })),
        ...(item.assertAbsentErrors || []).map(rule => ({ rule, expected: "absent", passed: !actualErrors.has(rule) })),
      ];
      assertionCount += assertions.length;
      assertionFailures += assertions.filter(a => !a.passed).length;
      const topRules = [...new Set(report.findings.filter((f) => f.severity === "ERROR").map((f) => `${f.rule}(${f.bc})`))].slice(0, 5);
      rows.push({
        name: item.name,
        expected: item.expectedQuality,
        health: report.summary.healthScore,
        p0: report.summary.p0Count,
        p1: report.summary.p1Count,
        warns: report.summary.warnCount,
        entropy: report.entropy?.desktop || {},
        topErrorRules: topRules,
        assertions,
      });
    } catch (err) {
      const unavailable = (item.assertPresentErrors || []).length + (item.assertAbsentErrors || []).length;
      assertionCount += unavailable; assertionFailures += unavailable;
      rows.push({
        name: item.name,
        expected: item.expectedQuality,
        health: "ERR",
        p0: "-",
        p1: "-",
        warns: "-",
        entropy: {},
        topErrorRules: [err.message.slice(0, 80)],
        assertions: [], unavailableAssertions: unavailable,
      });
    }
  }

  const lines = [
    `# Anye Audit Calibration (diagnostic sites + labeled local rule assertions)`,
    `Local rule assertions: ${assertionCount - assertionFailures}/${assertionCount} passed; ${assertionFailures} failed or unavailable. External site results are observations, not ground truth or false-positive-rate measurements.`,
    ``,
    `| Site | Expected | Health | P0 | P1 | Warns | FontSizes | Colors | Radii | Top ERROR Rules |`,
    `| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- |`,
  ];
  for (const r of rows) {
    lines.push(
      `| ${r.name} | ${r.expected} | ${r.health} | ${r.p0} | ${r.p1} | ${r.warns} | ${r.entropy.distinctFontSizes ?? "-"} | ${r.entropy.distinctColors ?? "-"} | ${r.entropy.distinctRadii ?? "-"} | ${r.topErrorRules.join(", ") || "—"} |`
    );
  }
  lines.push("", "## Labeled rule assertions");
  for (const r of rows) {
    for (const a of r.assertions || []) lines.push(`- ${r.name}: ${a.rule} expected ${a.expected} — ${a.passed ? "PASS" : "FAIL"}`);
    if (r.unavailableAssertions) lines.push(`- ${r.name}: ${r.unavailableAssertions} assertions unavailable`);
  }
  lines.push("");

  const md = lines.join("\n");
  writeFileSync(join(outDir, "calibration-report.md"), md, "utf8");
  writeFileSync(join(outDir, "calibration-report.json"), JSON.stringify(rows, null, 2), "utf8");
  console.log("\n" + md);
  if (assertionFailures > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(`[anye-calibrate] ${err.message}`);
  process.exit(1);
});
