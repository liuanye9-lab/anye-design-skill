import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { runAudit } from "../scripts/anye-audit.mjs";
import { buildComparisonHtml } from "../scripts/anye-compare.mjs";

const ROOT = resolve(import.meta.dirname, "..");

describe("End-to-End CDP Audit, Stress Test, Kit & Pairwise Compare Benchmarks", () => {
  it("catches multi-domain bad cases on fixtures/bad-ai-slop.html and generates pairwise comparison HTML", async () => {
    const outBad = mkdtempSync(join(tmpdir(), "anye-e2e-bad-"));
    const outKit = mkdtempSync(join(tmpdir(), "anye-e2e-kit-"));
    try {
      const { report: bad } = await runAudit({
        target: join(ROOT, "fixtures", "bad-ai-slop.html"),
        viewports: ["desktop", "mobile"],
        scopes: ["geometry", "optics", "ux", "motion"],
        stress: false,
        outDir: outBad,
        screenshots: false,
      });

      assert.equal(bad.summary.passed, false);
      assert.equal(bad.summary.exitCode, 1);
      assert.ok(bad.summary.healthScore < 30, `Expected bad page health < 30, got ${bad.summary.healthScore}`);

      const triggered = new Set(bad.summary.triggeredBadCases.map((b) => b.bc));
      for (const expected of ["BC-01", "BC-03", "BC-05", "BC-06", "BC-12", "BC-14", "BC-15", "BC-17", "BC-18"]) {
        assert.ok(triggered.has(expected), `Expected bad fixture to trigger ${expected}, got: ${[...triggered].join(", ")}`);
      }

      // Verify Apple Precision Kit Showcase passes Gate 1 + 4-scenario stress test + Design Entropy!
      const { report: kit } = await runAudit({
        target: join(ROOT, "kits", "apple-precision", "showcase.html"),
        viewports: ["desktop", "mobile"],
        scopes: ["geometry", "optics", "ux", "motion"],
        stress: true,
        outDir: outKit,
        screenshots: false,
      });

      assert.equal(
        kit.summary.errorCount,
        0,
        `Expected 0 ERRORs on Apple Kit showcase, got:\n${kit.findings.map((f) => `- [${f.priority}/${f.severity}][${f.bc}] ${f.message}`).join("\n")}`
      );
      assert.ok(kit.summary.healthScore >= 95, `Expected Kit showcase health >= 95, got ${kit.summary.healthScore}`);
      assert.ok(kit.entropy?.desktop?.distinctFontSizes <= 7, `Expected low font size entropy, got ${kit.entropy?.desktop?.distinctFontSizes}`);
      assert.equal(kit.stressSummary?.length, 4, "Expected 4 automated stress scenarios");
      assert.ok(kit.stressSummary.every(s => s.passed), "All kit stress scenarios must pass");

      // Verify pairwise comparison HTML generator works end-to-end
      const compareHtml = buildComparisonHtml([outBad, outKit], { labels: ["Bad AI Slop", "Anye Apple Kit"] });
      assert.match(compareHtml, /Bad AI Slop/);
      assert.match(compareHtml, /Anye Apple Kit/);
      assert.ok(existsSync(join(outKit, "report.json")));
    } finally {
      rmSync(outBad, { recursive: true, force: true });
      rmSync(outKit, { recursive: true, force: true });
    }
  });

  it("passes fixtures/good-apple-precision.html cleanly with 0 ERRORs and low design entropy", async () => {
    const outDir = mkdtempSync(join(tmpdir(), "anye-e2e-good-"));
    try {
      const { report } = await runAudit({
        target: join(ROOT, "fixtures", "good-apple-precision.html"),
        viewports: ["desktop", "mobile"],
        scopes: ["geometry", "optics", "ux", "motion"],
        stress: true,
        outDir,
        screenshots: false,
      });

      assert.equal(
        report.summary.errorCount,
        0,
        `Expected 0 ERRORs on good fixture, got:\n${report.findings.map((f) => `- [${f.priority}/${f.severity}][${f.bc}] ${f.message}`).join("\n")}`
      );
      assert.equal(report.summary.passed, true);
      assert.equal(report.summary.scoreCap, 10);
      assert.ok(report.summary.healthScore >= 95);
      assert.ok(report.stressSummary.every(s => s.passed), "All good fixture stress scenarios must pass");
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });
  it("blocks newly introduced stress overflow and captures a true desktop squint", async () => {
    const outDir = mkdtempSync(join(tmpdir(), "anye-e2e-stress-"));
    try {
      const { report } = await runAudit({
        target: join(ROOT, "fixtures", "stress-regression.html"),
        viewports: ["desktop", "mobile"], scopes: ["geometry", "optics", "ux"], stress: true,
        outDir, screenshots: true,
      });
      assert.equal(report.summary.passed, false);
      const zoom = report.stressSummary.find(s => s.id === "text-zoom-200");
      assert.equal(zoom?.baselineOverflow, false);
      assert.equal(zoom?.overflow, true);
      assert.equal(zoom?.regression, true);
      assert.ok(report.findings.some(f => f.rule === "stress-overflow-text-zoom-200" && f.severity === "ERROR"));
      const squint = readFileSync(report.screenshots["squint-480"]);
      assert.equal(squint.readUInt32BE(16), 480);
      assert.equal(squint.readUInt32BE(20), 300);
      assert.match(report.coverage.squint, /same desktop viewport/);
      assert.ok(!report.findings.some(f => f.rule === "non-semantic-clickable" && f.selector?.includes("native-label")), "Native summary content must not be flagged");
      assert.ok(report.findings.some(f => f.rule === "non-semantic-clickable" && f.selector === "#bad-click"), "Still catch actual nonsemantic pointer target");
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });
});
