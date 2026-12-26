import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  addEntry,
  loadAllEntries,
  rebuildArtifacts,
  reinforceEntry,
  searchEntries,
  syncKnowHow,
} from "../scripts/anye-learn.mjs";

describe("Anye Know-How Auto-Capture & Evolution CLI", () => {
  it("adds structured KH entries, builds index/DIGEST/README, searches, reinforces to ready-for-promotion, and dual-syncs", () => {
    const work = mkdtempSync(join(tmpdir(), "anye-learn-src-"));
    const mirror = mkdtempSync(join(tmpdir(), "anye-learn-mirror-"));
    try {
      mkdirSync(join(work, "know-how", "entries"), { recursive: true });
      writeFileSync(
        join(work, "know-how", "README.md"),
        "# Know-How\n\n<!-- AUTO-GENERATED-INDEX:START -->\n<!-- AUTO-GENERATED-INDEX:END -->\n",
        "utf8"
      );
      writeFileSync(
        join(work, ".anye-sync.json"),
        JSON.stringify({ mirrors: [mirror] }),
        "utf8"
      );

      // 1. Add KH-001
      const added = addEntry(work, {
        title: "深色模式浮层靠 1px 顶高光替代暗阴影",
        slug: "dark-mode-specular-top-highlight",
        bc: ["BC-06", "BC-08"],
        axiom: "optics",
        scope: "全端深色模式",
        symptom: "深色背景下黑色投影几乎看不见，弹窗与底层背景融成一团。",
        before: "box-shadow: 0 12px 32px rgba(0,0,0,0.4)",
        after: "box-shadow: inset 0 1px 0 rgba(255,255,255,0.10), 0 24px 56px rgba(0,0,0,0.55)",
        rootCause: "深色环境光下暗影缺乏亮度差，需模拟顶光在边缘的微弱镜面高光确立物理分离。",
        generalizationRule: "深色模式浮层必须用 1px 顶部微高光 + 更亮表面阶梯确立空间分离，不可只靠黑色投影。",
        automatable: false,
      });

      assert.equal(added.id, "KH-001");
      assert.ok(existsSync(added.fullPath));
      assert.ok(existsSync(join(work, "know-how", "index.json")));
      assert.ok(existsSync(join(work, "know-how", "DIGEST.md")));

      const digest1 = readFileSync(join(work, "know-how", "DIGEST.md"), "utf8");
      assert.match(digest1, /KH-001/);
      assert.match(digest1, /BC-06, BC-08/);
      assert.match(digest1, /×1/);

      // 2. Search deduplication finds KH-001 by BC code or keyword
      const hits = searchEntries(work, "BC-06 深色 顶高光");
      assert.equal(hits.length, 1);
      assert.equal(hits[0].id, "KH-001");

      // 3. Reinforce bumps occurrences to 2 and flips status to ready-for-promotion
      const reinforced = reinforceEntry(work, "KH-001", {
        note: "移动端暗色底部抽屉再次出现边缘融合，补顶部高光后立起。",
        context: "mobile-drawer",
      });
      assert.equal(reinforced.occurrences, 2);
      assert.equal(reinforced.status, "ready-for-promotion");
      assert.equal(reinforced.readyForPromotion, true);

      const digest2 = readFileSync(join(work, "know-how", "DIGEST.md"), "utf8");
      assert.match(digest2, /×2/);
      assert.match(digest2, /待升级 Core\/Gate1/);

      const readme = readFileSync(join(work, "know-how", "README.md"), "utf8");
      assert.match(readme, /KH-001/);
      assert.match(readme, /待升级（复现 ≥ 2）/);

      // 4. Dual-sync mirrors know-how/ cleanly to twin directory
      const syncResult = syncKnowHow(work);
      assert.equal(syncResult.synced.length, 1);
      assert.ok(existsSync(join(mirror, "know-how", "DIGEST.md")));
      assert.equal(loadAllEntries(mirror).length, 1);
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
      // Rebuild on empty dir succeeds gracefully
      assert.deepEqual(rebuildArtifacts(work), []);
    } finally {
      rmSync(work, { recursive: true, force: true });
    }
  });
});
