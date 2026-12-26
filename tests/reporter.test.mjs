import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildAuditReport, formatMarkdownReport, BC_CATALOG } from "../scripts/lib/reporter.mjs";

describe("Anye Reporter & Bad-Case Pathology Mapper", () => {
  it("contains all 18 first-principles bad-case codes BC-01 through BC-18", () => {
    for (let i = 1; i <= 18; i++) {
      const code = `BC-${String(i).padStart(2, "0")}`;
      assert.ok(BC_CATALOG[code], `Missing ${code}`);
    }
  });

  it("caps Gate 3 score at 4 and returns exitCode 1 when any ERROR exists", () => {
    const report = buildAuditReport({
      target: "demo.html",
      resolvedUrl: "file:///demo.html",
      viewports: ["desktop"],
      scopes: ["geometry", "optics"],
      findings: [
        { rule: "spacing-off-grid", bc: "BC-01", severity: "WARN", viewport: "desktop", message: "off grid" },
        { rule: "apca-contrast-fail", bc: "BC-06", severity: "ERROR", viewport: "desktop", message: "low contrast" },
        { rule: "apca-contrast-fail", bc: "BC-06", severity: "ERROR", viewport: "desktop", message: "low contrast" },
      ],
      screenshots: {},
      durationMs: 1200,
    });

    assert.equal(report.summary.passed, false);
    assert.equal(report.summary.exitCode, 1);
    assert.equal(report.summary.scoreCap, 4);
    assert.equal(report.summary.errorCount, 1); // deduped
    assert.equal(report.summary.warnCount, 1);
    assert.equal(report.findings[0].severity, "ERROR"); // ERROR sorted first

    const md = formatMarkdownReport(report);
    assert.match(md, /BLOCKED/);
    assert.match(md, /BC-06/);
  });

  it("passes cleanly with scoreCap 10 and exitCode 0 when zero ERRORs", () => {
    const report = buildAuditReport({
      target: "clean.html",
      resolvedUrl: "file:///clean.html",
      viewports: ["desktop"],
      scopes: ["geometry"],
      findings: [],
      screenshots: {},
      durationMs: 800,
    });

    assert.equal(report.summary.passed, true);
    assert.equal(report.summary.exitCode, 0);
    assert.equal(report.summary.scoreCap, 10);
  });
});
