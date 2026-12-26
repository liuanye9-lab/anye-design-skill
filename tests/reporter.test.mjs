import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildAuditReport, formatMarkdownReport, BC_CATALOG } from "../scripts/lib/reporter.mjs";

describe("Anye Reporter, Weighted Health Scorer & Entropy Formatter", () => {
  it("contains all 18 first-principles bad-case codes BC-01 through BC-18", () => {
    for (let i = 1; i <= 18; i++) {
      const code = `BC-${String(i).padStart(2, "0")}`;
      assert.ok(BC_CATALOG[code], `Missing ${code}`);
    }
  });

  it("applies continuous P0/P1/P2 weighted scoring instead of blunt binary penalty", () => {
    // P1 only -> scoreCap 7 (not slammed down to 4)
    const p1Only = buildAuditReport({
      target: "minor-issue.html",
      resolvedUrl: "file:///minor-issue.html",
      viewports: ["mobile"],
      scopes: ["ux"],
      findings: [
        { rule: "touch-target-too-small", bc: "BC-12", severity: "ERROR", viewport: "mobile", message: "42x42px target" },
      ],
      entropy: { mobile: { distinctFontSizes: 5, distinctColors: 8, distinctRadii: 3, distinctShadows: 2, distinctSpacings: 6, textLeftAxes: 3 } },
      durationMs: 900,
    });
    assert.equal(p1Only.summary.p0Count, 0);
    assert.equal(p1Only.summary.p1Count, 1);
    assert.equal(p1Only.summary.scoreCap, 7);
    assert.equal(p1Only.summary.healthScore, 92);

    // P0 critical -> scoreCap 5
    const withP0 = buildAuditReport({
      target: "broken.html",
      resolvedUrl: "file:///broken.html",
      viewports: ["desktop"],
      scopes: ["geometry", "optics"],
      findings: [
        { rule: "spacing-off-grid", bc: "BC-01", severity: "WARN", viewport: "desktop", message: "off grid" },
        { rule: "apca-contrast-fail", bc: "BC-06", severity: "ERROR", viewport: "desktop", message: "APCA |Lc|=22.5 < 60" },
        { rule: "apca-contrast-fail", bc: "BC-06", severity: "ERROR", viewport: "desktop", message: "APCA |Lc|=22.5 < 60" },
      ],
      entropy: { desktop: { distinctFontSizes: 6, distinctColors: 10, distinctRadii: 3, distinctShadows: 2, distinctSpacings: 7, textLeftAxes: 4 } },
      motionTelemetry: { cls: 0, longTasks: 0, capturedAnimations: 2 },
      durationMs: 1200,
    });

    assert.equal(withP0.summary.passed, false);
    assert.equal(withP0.summary.exitCode, 1);
    assert.equal(withP0.summary.p0Count, 1);
    assert.equal(withP0.summary.scoreCap, 5);
    assert.equal(withP0.summary.healthScore, 80); // 100 - 18 (P0) - 2 (P2)

    const md = formatMarkdownReport(withP0);
    assert.match(md, /Design Entropy/);
    assert.match(md, /Runtime Motion & Performance Telemetry/);
    assert.match(md, /BC-06/);
  });

  it("passes cleanly with healthScore 100 and scoreCap 10 when zero violations", () => {
    const report = buildAuditReport({
      target: "clean.html",
      resolvedUrl: "file:///clean.html",
      viewports: ["desktop"],
      scopes: ["geometry"],
      findings: [],
      durationMs: 800,
    });

    assert.equal(report.summary.passed, true);
    assert.equal(report.summary.exitCode, 0);
    assert.equal(report.summary.healthScore, 100);
    assert.equal(report.summary.scoreCap, 10);
  });
});
