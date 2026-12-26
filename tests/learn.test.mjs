import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  addEntry,
  detectConflicts,
  loadAllEntries,
  rebuildArtifacts,
  reinforceEntry,
  searchEntries,
  syncKnowHow,
} from "../scripts/anye-learn.mjs";

describe("Anye Know-How Auto-Capture & v1.4 Governance CLI", () => {
  it("adds entries with screenshot evidence, detects conflicts, reinforces, decays stale entries, and dual-syncs", () => {
    const work = mkdtempSync(join(tmpdir(), "anye-learn-src-"));
    const mirror = mkdtempSync(join(tmpdir(), "anye-learn-mirror-"));
    try {
      mkdirSync(join(work, "know-how", "entries"), { recursive: true });
      mkdirSync(join(work, "references"), { recursive: true });
      writeFileSync(
        join(work, "references", "DECISION-CARD.md"),
        "严禁 transition: all；中文展示标题严禁硬套英文负字距。\n",
        "utf8"
      );
      writeFileSync(
        join(work, "know-how", "README.md"),
        "# Know-How\n\n<!-- AUTO-GENERATED-INDEX:START -->\n<!-- AUTO-GENERATED-INDEX:END -->\n",
        "utf8"
      );
      writeFileSync(join(work, ".anye-sync.json"), JSON.stringify({ mirrors: [mirror] }), "utf8");

      // 1. Add KH-001 with before/after image evidence
      const added = addEntry(work, {
        title: "深色模式浮层靠 1px 顶高光替代暗阴影",
        slug: "dark-mode-specular-top-highlight",
        bc: ["BC-06", "BC-08"],
        axiom: "optics",
        scope: "全端深色模式",
        symptom: "深色背景下黑色投影几乎看不见，弹窗与底层背景融成一团。",
        before: "box-shadow: 0 12px 32px rgba(0,0,0,0.4)",
        after: "box-shadow: inset 0 1px 0 rgba(255,255,255,0.10), 0 24px 56px rgba(0,0,0,0.55)",
        beforeImage: "evidence/before.png",
        afterImage: "evidence/after.png",
        rootCause: "深色环境光下暗影缺乏亮度差，需模拟顶光微弱镜面高光确立物理分离。",
        generalizationRule: "深色模式浮层必须用 1px 顶部微高光 + 更亮表面阶梯确立空间分离。",
        createdAt: "2026-01-01",
      });

      assert.equal(added.id, "KH-001");
      assert.equal(added.conflictWarnings.length, 0);
      const rawMd = readFileSync(added.fullPath, "utf8");
      assert.match(rawMd, /evidence\/before\.png/);
      assert.match(rawMd, /evidence\/after\.png/);

      // 2. Decay check: 200 days later without reinforcement -> auto-demotes to stale
      const future = new Date("2026-09-01");
      const decayed = rebuildArtifacts(work, future);
      assert.equal(decayed[0].status, "stale");
      const staleDigest = readFileSync(join(work, "know-how", "DIGEST.md"), "utf8");
      assert.match(staleDigest, /已降权/);

      // 3. Conflict detection catches opposite advice against DECISION-CARD
      const conflicts = detectConflicts(work, {
        title: "快速原型可以全局写 transition: all",
        after: "transition: all 0.2s",
        generalizationRule: "使用 transition: all 简化样式",
      });
      assert.ok(conflicts.length >= 1, "Expected conflict warning for transition: all");

      // 4. Search & reinforce upgrades status to ready-for-promotion
      assert.equal(searchEntries(work, "BC-06 顶高光").length, 1);
      const reinforced = reinforceEntry(work, "KH-001", { note: "移动端抽屉再次复现", context: "mobile" });
      assert.equal(reinforced.occurrences, 2);
      assert.equal(reinforced.status, "ready-for-promotion");

      // 5. Dual-sync mirrors know-how/ to twin directory
      const syncResult = syncKnowHow(work);
      assert.equal(syncResult.synced.length, 1);
      assert.equal(loadAllEntries(mirror)[0].occurrences, 2);
    } finally {
      rmSync(work, { recursive: true, force: true });
      rmSync(mirror, { recursive: true, force: true });
    }
  });

  it("rejects incomplete entries missing first-principles fields or invalid axiom", () => {
    const work = mkdtempSync(join(tmpdir(), "anye-learn-val-"));
    try {
      assert.throws(() => addEntry(work, { title: "Missing fields" }), /Missing required/);
      assert.throws(
        () =>
          addEntry(work, {
            title: "Bad axiom",
            bc: ["BC-01"],
            axiom: "vibes",
            symptom: "bad",
            rootCause: "bad",
            generalizationRule: "bad",
          }),
        /Invalid axiom/
      );
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  });
});
