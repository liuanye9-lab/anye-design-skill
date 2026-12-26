import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { runAudit } from "../scripts/anye-audit.mjs";

const ROOT = resolve(import.meta.dirname, "..");

describe("End-to-End CDP Audit Benchmarks", () => {
  it("catches multi-domain UI, UX, and Motion bad cases on fixtures/bad-ai-slop.html", async () => {
    const outDir = mkdtempSync(join(tmpdir(), "anye-e2e-bad-"));
    try {
      const { report } = await runAudit({
        target: join(ROOT, "fixtures", "bad-ai-slop.html"),
        viewports: ["desktop", "mobile"],
        scopes: ["geometry", "optics", "ux", "motion"],
        outDir,
        screenshots: false,
      });

      assert.equal(report.summary.passed, false);
      assert.equal(report.summary.exitCode, 1);
      assert.equal(report.summary.scoreCap, 4);

      const triggered = new Set(report.summary.triggeredBadCases.map((b) => b.bc));
      for (const expected of ["BC-01", "BC-03", "BC-05", "BC-06", "BC-12", "BC-14", "BC-15", "BC-17", "BC-18"]) {
        assert.ok(triggered.has(expected), `Expected bad fixture to trigger ${expected}, got: ${[...triggered].join(", ")}`);
      }
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });

  it("passes fixtures/good-apple-precision.html with 0 ERRORs and 0 WARNs", async () => {
    const outDir = mkdtempSync(join(tmpdir(), "anye-e2e-good-"));
    try {
      const { report } = await runAudit({
        target: join(ROOT, "fixtures", "good-apple-precision.html"),
        viewports: ["desktop", "mobile"],
        scopes: ["geometry", "optics", "ux", "motion"],
        outDir,
        screenshots: false,
      });

      assert.equal(
        report.summary.errorCount,
        0,
        `Expected 0 ERRORs on good fixture, got:\n${report.findings.map((f) => `- [${f.severity}][${f.bc}] ${f.message}`).join("\n")}`
      );
      assert.equal(
        report.summary.warnCount,
        0,
        `Expected 0 WARNs on good fixture, got:\n${report.findings.map((f) => `- [${f.severity}][${f.bc}] ${f.message}`).join("\n")}`
      );
      assert.equal(report.summary.passed, true);
      assert.equal(report.summary.scoreCap, 10);
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });
});
