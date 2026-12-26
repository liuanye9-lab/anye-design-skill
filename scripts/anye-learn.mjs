#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
/**
 * Anye Design Skill — Self-Evolving Know-How CLI v2 (Zero Dependencies).
 *
 * Governance upgrades in v1.4:
 * - Separates immutable First Principles (know-how/entries/) from Personal Taste (know-how/taste-profile.md)
 * - Supports before/after screenshot evidence paths (--before-img / --after-img)
 * - Automatic conflict detection against existing KH entries & core directives
 * - 180-day decay: unreinforced active entries older than 180 days auto-demote to "stale" in DIGEST.md
 *
 * Commands:
 *   node scripts/anye-learn.mjs search <keywords>
 *   node scripts/anye-learn.mjs digest
 *   node scripts/anye-learn.mjs add --file <entry.json> [--sync] [--commit] [--push]
 *   node scripts/anye-learn.mjs reinforce <KH-xxx> --note "<case>" [--sync] [--commit] [--push]
 *   node scripts/anye-learn.mjs rebuild
 */

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";

export const VALID_AXIOMS = ["optics", "cognition", "physics", "energy"];

const AXIOM_LABELS = {
  optics: "光学与感知公理",
  cognition: "认知与注意力公理",
  physics: "物理与人体工学公理",
  energy: "能量与系统效率公理",
};

const PROMOTION_THRESHOLD = 2;
const STALE_DAYS = 180;

// Core polarity pairs used to flag potential contradictions with immutable first principles
const CONFLICT_PAIRS = [
  { a: /纯黑|#000000|pure black/i, b: /柔黑|避免.*纯黑|avoid.*pure black/i, topic: "深色模式纯黑基底策略" },
  { a: /transition:\s*all/i, b: /禁.*transition:\s*all|forbid.*transition:\s*all/i, topic: "transition: all 合成层禁令" },
  { a: /ease-in(?!-out)/i, b: /禁.*ease-in|ease-out/i, topic: "入场缓动物理曲线" },
  { a: /负字距|letter-spacing:\s*-0\.0[3-9]/i, b: /中文.*禁.*负字距|严禁.*负字距/i, topic: "中文标题负字距纪律" },
  { a: /卡片套卡片|nested card/i, b: /用面不用框|严禁卡片套卡片/i, topic: "边界与卡片嵌套原则" },
];

export function getSkillRoot(customRoot) {
  if (customRoot) return resolve(customRoot);
  return resolve(import.meta.dirname, "..");
}

function getKnowHowPaths(root) {
  const dir = join(root, "know-how");
  const entriesDir = join(dir, "entries");
  mkdirSync(entriesDir, { recursive: true });
  return {
    dir,
    entriesDir,
    indexJson: join(dir, "index.json"),
    digestMd: join(dir, "DIGEST.md"),
    readmeMd: join(dir, "README.md"),
  };
}

export function slugify(text) {
  const ascii = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return ascii || "insight";
}

function daysBetween(isoDateStr, nowDate = new Date()) {
  const d = new Date(isoDateStr);
  if (Number.isNaN(d.getTime())) return 0;
  return Math.floor((nowDate.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
}

export function parseEntryMarkdown(fileName, content, nowDate = new Date()) {
  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  const meta = {};
  let body = content;

  if (fmMatch) {
    body = fmMatch[2];
    for (const line of fmMatch[1].split(/\r?\n/)) {
      const m = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
      if (!m) continue;
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      } else if (val.startsWith("[") && val.endsWith("]")) {
        val = val
          .slice(1, -1)
          .split(",")
          .map((s) => s.trim().replace(/^["']|["']$/g, ""))
          .filter(Boolean);
      } else if (/^\d+$/.test(val)) {
        val = parseInt(val, 10);
      } else if (val === "true" || val === "false") {
        val = val === "true";
      }
      meta[m[1]] = val;
    }
  }

  const idFromFile = (fileName.match(/^(KH-\d+)/i) || [])[1]?.toUpperCase() || "KH-000";
  const headingMatch = body.match(/^#\s+(.+)$/m);
  const rawTitle = meta.title || (headingMatch ? headingMatch[1].replace(/^KH-\d+[：:]\s*/i, "").trim() : fileName);
  const bcList = Array.isArray(meta.bc)
    ? meta.bc
    : typeof meta.bc === "string"
      ? meta.bc.split(",").map((s) => s.trim()).filter(Boolean)
      : (content.match(/BC-\d{2}/g) || []).filter((v, i, a) => a.indexOf(v) === i);

  const ruleMatch = body.match(/(?:举一反三判据|Generalization Rule)[：:\s]*\r?\n?>?\s*(.+)/i);
  const updatedAt = meta.updatedAt || new Date().toISOString().slice(0, 10);
  const rawStatus = meta.status || "active";
  const ageDays = daysBetween(updatedAt, nowDate);
  // Decay rule: active entries unreinforced for > STALE_DAYS auto-demote to stale
  const effectiveStatus = rawStatus === "active" && ageDays > STALE_DAYS ? "stale" : rawStatus;

  return {
    id: meta.id || idFromFile,
    file: fileName,
    title: rawTitle,
    bc: bcList.length > 0 ? bcList : ["BC-01"],
    axiom: meta.axiom || "optics",
    scope: meta.scope || "全端共性",
    occurrences: Number(meta.occurrences) || 1,
    status: effectiveStatus,
    automatable: Boolean(meta.automatable),
    beforeImage: meta.beforeImage || "",
    afterImage: meta.afterImage || "",
    generalizationRule: meta.generalizationRule || (ruleMatch ? ruleMatch[1].replace(/^\*+|\*+$/g, "").trim() : rawTitle),
    createdAt: meta.createdAt || updatedAt,
    updatedAt,
    ageDays,
  };
}

export function loadAllEntries(root, nowDate = new Date()) {
  const paths = getKnowHowPaths(root);
  const files = readdirSync(paths.entriesDir)
    .filter((f) => /^KH-\d+.*\.md$/i.test(f))
    .sort();
  return files.map((file) => {
    const content = readFileSync(join(paths.entriesDir, file), "utf8");
    return parseEntryMarkdown(file, content, nowDate);
  });
}

/**
 * Detect potential conflicts between a proposed rule and existing Core principles / KH entries.
 */
export function detectConflicts(root, input) {
  const warnings = [];
  const proposedText = `${input.title || ""} ${input.after || ""} ${input.generalizationRule || ""}`;
  const existing = loadAllEntries(root);

  // Check against core decision card if present
  const cardPath = join(root, "references", "DECISION-CARD.md");
  const coreCorpus = existsSync(cardPath) ? readFileSync(cardPath, "utf8") : "";

  for (const pair of CONFLICT_PAIRS) {
    const propHitsA = pair.a.test(proposedText);
    const propHitsB = pair.b.test(proposedText);
    if (propHitsA && !propHitsB && coreCorpus && pair.b.test(coreCorpus)) {
      warnings.push({
        source: "references/DECISION-CARD.md",
        topic: pair.topic,
        message: `新条目关于「${pair.topic}」的建议可能与核心第一性原理冲突，请人工裁决是否属于个人品味（移入 taste-profile.md）或需修订 Core。`,
      });
    }
    for (const e of existing) {
      const eText = `${e.title} ${e.generalizationRule}`;
      if ((propHitsA && pair.b.test(eText)) || (propHitsB && pair.a.test(eText))) {
        warnings.push({
          source: e.id,
          topic: pair.topic,
          message: `新条目与已有 ${e.id}（${e.title}）在「${pair.topic}」上方向相反，请确认是否覆盖或拆分适用场景。`,
        });
      }
    }
  }
  return warnings;
}

export function rebuildArtifacts(root, nowDate = new Date()) {
  const paths = getKnowHowPaths(root);
  const entries = loadAllEntries(root, nowDate);

  const activeEntries = entries.filter((e) => e.status !== "stale");
  const staleEntries = entries.filter((e) => e.status === "stale");

  const indexPayload = {
    version: "1.4.0",
    updatedAt: nowDate.toISOString(),
    promotionThreshold: PROMOTION_THRESHOLD,
    staleAfterDays: STALE_DAYS,
    count: entries.length,
    activeCount: activeEntries.length,
    staleCount: staleEntries.length,
    entries,
  };
  writeFileSync(paths.indexJson, JSON.stringify(indexPayload, null, 2) + "\n", "utf8");

  const digestLines = [
    `# Anye Know-How Digest（开工速读 · 自动生成）`,
    ``,
    `> 当前有效 **${activeEntries.length}** 条（已降权过期 ${staleEntries.length} 条；个人偏好见 \`know-how/taste-profile.md\`，详情见 \`know-how/entries/\`）。`,
    ``,
  ];
  for (const e of activeEntries) {
    const badge = e.status === "ready-for-promotion" ? " [待升级 Core/Gate1]" : e.status === "promoted" ? " [已升级]" : "";
    digestLines.push(
      `- **${e.id}** (${e.bc.join(", ")} · ${e.scope} · ×${e.occurrences}${badge})：${e.generalizationRule}`
    );
  }
  if (staleEntries.length > 0) {
    digestLines.push(``, `### 已降权（> ${STALE_DAYS} 天未复现）`, ``);
    for (const e of staleEntries) {
      digestLines.push(`- ~~${e.id}~~ (${e.bc.join(", ")} · ${e.updatedAt})：${e.generalizationRule}`);
    }
  }
  digestLines.push("");
  writeFileSync(paths.digestMd, digestLines.join("\n"), "utf8");

  const tableLines = [
    `<!-- AUTO-GENERATED-INDEX:START -->`,
    `| ID | 标题 | 关联 \`BC\` | 元公理 | 复现 | 状态 |`,
    `| --- | --- | --- | --- | :---: | --- |`,
  ];
  for (const e of entries) {
    const statusLabel =
      e.status === "promoted"
        ? "已升级至 Core/Gate1"
        : e.status === "ready-for-promotion"
          ? "待升级（复现 ≥ 2）"
          : e.status === "stale"
            ? "已过期降权（>180天）"
            : "实战沉淀中";
    tableLines.push(
      `| [${e.id}](./entries/${e.file}) | ${e.title} | ${e.bc.join(", ")} | ${AXIOM_LABELS[e.axiom] || e.axiom} | ×${e.occurrences} | ${statusLabel} |`
    );
  }
  tableLines.push(`<!-- AUTO-GENERATED-INDEX:END -->`);
  const tableBlock = tableLines.join("\n");

  if (existsSync(paths.readmeMd)) {
    const cur = readFileSync(paths.readmeMd, "utf8");
    const markerRe = /<!-- AUTO-GENERATED-INDEX:START -->[\s\S]*?<!-- AUTO-GENERATED-INDEX:END -->/;
    if (markerRe.test(cur)) {
      writeFileSync(paths.readmeMd, cur.replace(markerRe, tableBlock), "utf8");
    } else {
      writeFileSync(paths.readmeMd, cur.trimEnd() + "\n\n" + tableBlock + "\n", "utf8");
    }
  }

  return entries;
}

export function searchEntries(root, query) {
  const entries = loadAllEntries(root);
  const terms = String(query || "")
    .toLowerCase()
    .split(/[\s,，、/]+/)
    .filter(Boolean);
  if (terms.length === 0) return entries;

  const paths = getKnowHowPaths(root);
  const scored = [];
  for (const e of entries) {
    const raw = readFileSync(join(paths.entriesDir, e.file), "utf8").toLowerCase();
    let score = 0;
    for (const t of terms) {
      if (e.bc.some((b) => b.toLowerCase() === t)) score += 5;
      if (e.title.toLowerCase().includes(t)) score += 4;
      if (e.generalizationRule.toLowerCase().includes(t)) score += 3;
      if (raw.includes(t)) score += 1;
    }
    if (score > 0) scored.push({ ...e, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored;
}

export function addEntry(root, input) {
  const required = ["title", "bc", "axiom", "symptom", "rootCause", "generalizationRule"];
  for (const field of required) {
    if (!input[field] || (Array.isArray(input[field]) && input[field].length === 0)) {
      throw new Error(`Missing required first-principles field: "${field}"`);
    }
  }
  if (!VALID_AXIOMS.includes(input.axiom)) {
    throw new Error(`Invalid axiom "${input.axiom}". Must be one of: ${VALID_AXIOMS.join(", ")}`);
  }

  const conflictWarnings = detectConflicts(root, input);
  const paths = getKnowHowPaths(root);
  const existing = loadAllEntries(root);
  const maxNum = existing.reduce((max, e) => {
    const n = parseInt(e.id.replace(/^KH-/i, ""), 10) || 0;
    return Math.max(max, n);
  }, 0);

  const id = `KH-${String(maxNum + 1).padStart(3, "0")}`;
  const slug = slugify(input.slug || input.title);
  const fileName = `${id}-${slug}.md`;
  const today = input.createdAt || new Date().toISOString().slice(0, 10);
  const bcArr = Array.isArray(input.bc) ? input.bc : [String(input.bc)];
  const scope = input.scope || "全端共性";
  const automatable = Boolean(input.automatable);
  const beforeImage = input.beforeImage || "";
  const afterImage = input.afterImage || "";

  const evidenceSection =
    beforeImage || afterImage
      ? [
          ``,
          `## 视觉证据（改前 vs 改后截图）`,
          ``,
          beforeImage ? `- **改前截图**：\`${beforeImage}\`` : "",
          afterImage ? `- **改后截图**：\`${afterImage}\`` : "",
        ].filter(Boolean)
      : [];

  const md = [
    `---`,
    `id: ${id}`,
    `title: "${String(input.title).replace(/"/g, '\\"')}"`,
    `bc: [${bcArr.join(", ")}]`,
    `axiom: ${input.axiom}`,
    `scope: "${String(scope).replace(/"/g, '\\"')}"`,
    `occurrences: 1`,
    `status: active`,
    `automatable: ${automatable}`,
    `beforeImage: "${String(beforeImage).replace(/"/g, '\\"')}"`,
    `afterImage: "${String(afterImage).replace(/"/g, '\\"')}"`,
    `generalizationRule: "${String(input.generalizationRule).replace(/"/g, '\\"')}"`,
    `createdAt: ${today}`,
    `updatedAt: ${today}`,
    `---`,
    ``,
    `# ${id}：${input.title}`,
    ``,
    `- **关联编码**：${bcArr.map((b) => `\`${b}\``).join("、")}`,
    `- **元公理溯源**：${AXIOM_LABELS[input.axiom]}（\`${input.axiom}\`）`,
    `- **适用范围**：${scope}`,
    `- **可自动化入 Gate 1**：${automatable ? "是（建议升级为脚本规则）" : "否（归口 Gate 2 / Gate 3 盲审）"}`,
    ``,
    `## 1. 原始不满 / 踩坑现象`,
    ``,
    input.symptom,
    ``,
    `## 2. 改前 vs 改后（量化对照）`,
    ``,
    `- **改前（Bad）**：${input.before || "未记录具体代码"}`,
    `- **改后（Good）**：${input.after || "已按第一性原理修正"}`,
    ...evidenceSection,
    ``,
    `## 3. 第一性原理归因（为什么这样才和谐）`,
    ``,
    input.rootCause,
    ``,
    `## 4. 举一反三判据（Generalization Rule）`,
    ``,
    `> ${input.generalizationRule}`,
    ``,
    `## 5. 验收与进化落点`,
    ``,
    input.verification || "纳入 `know-how/DIGEST.md`，后续每次设计前自动加载；同类问题复现 ≥ 2 次时升级进 `references/core/` 或 `scripts/anye-audit.mjs`。",
    ``,
    `## 6. 复现案例日志`,
    ``,
    `- **${today}**（首次沉淀）：${input.context || input.title}`,
    ``,
  ].join("\n");

  const fullPath = join(paths.entriesDir, fileName);
  writeFileSync(fullPath, md, "utf8");
  rebuildArtifacts(root);

  return { id, fileName, fullPath, conflictWarnings };
}

export function reinforceEntry(root, id, { note, context } = {}) {
  const paths = getKnowHowPaths(root);
  const entries = loadAllEntries(root);
  const target = entries.find((e) => e.id.toUpperCase() === String(id).toUpperCase());
  if (!target) {
    throw new Error(`Know-How entry "${id}" not found.`);
  }

  const fullPath = join(paths.entriesDir, target.file);
  let content = readFileSync(fullPath, "utf8");
  const nextCount = target.occurrences + 1;
  const nextStatus =
    target.status === "promoted"
      ? "promoted"
      : nextCount >= PROMOTION_THRESHOLD
        ? "ready-for-promotion"
        : "active";
  const today = new Date().toISOString().slice(0, 10);

  if (/^---\r?\n/.test(content)) {
    content = content
      .replace(/^occurrences:\s*\d+/m, `occurrences: ${nextCount}`)
      .replace(/^status:\s*.+$/m, `status: ${nextStatus}`)
      .replace(/^updatedAt:\s*.+$/m, `updatedAt: ${today}`);
  }

  const logLine = `- **${today}**（复现 ×${nextCount}${context ? ` · ${context}` : ""}）：${note || "同类问题再次复现"}`;
  if (/##\s*6\.\s*复现案例日志/.test(content)) {
    content = content.trimEnd() + "\n" + logLine + "\n";
  } else {
    content = content.trimEnd() + `\n\n## 复现案例日志\n\n${logLine}\n`;
  }

  writeFileSync(fullPath, content, "utf8");
  rebuildArtifacts(root);

  return {
    id: target.id,
    occurrences: nextCount,
    status: nextStatus,
    readyForPromotion: nextStatus === "ready-for-promotion",
    fullPath,
  };
}

export function syncKnowHow(root, { commit = false, push = false, commitMessage } = {}) {
  const targets = new Set();
  const syncConfigPath = join(root, ".anye-sync.json");
  if (existsSync(syncConfigPath)) {
    try {
      const cfg = JSON.parse(readFileSync(syncConfigPath, "utf8"));
      for (const p of cfg.mirrors || []) if (p) targets.add(resolve(p));
      if (cfg.gitRepo) targets.add(resolve(cfg.gitRepo));
    } catch {}
  }
  if (process.env.ANYE_SKILL_REPO) {
    targets.add(resolve(process.env.ANYE_SKILL_REPO));
  }

  const synced = [];
  for (const destRoot of targets) {
    if (destRoot === resolve(root) || !existsSync(destRoot)) continue;
    cpSync(join(root, "know-how"), join(destRoot, "know-how"), { recursive: true, force: true });
    synced.push(destRoot);
  }

  let gitResult = null;
  if (commit || push) {
    const gitCandidates = [resolve(root), ...synced];
    const gitRepo = gitCandidates.find((dir) => existsSync(join(dir, ".git")));
    if (gitRepo) {
      const addRes = spawnSync("git", ["add", "know-how/"], { cwd: gitRepo, encoding: "utf8" });
      const msg = commitMessage || "chore(know-how): auto-capture first-principles design insight";
      const commitRes = spawnSync("git", ["commit", "-m", msg], { cwd: gitRepo, encoding: "utf8" });
      let pushRes = null;
      if (push && commitRes.status === 0) {
        pushRes = spawnSync("git", ["push", "origin", "HEAD"], { cwd: gitRepo, encoding: "utf8" });
      }
      gitResult = {
        repo: gitRepo,
        committed: commitRes.status === 0,
        pushed: pushRes ? pushRes.status === 0 : false,
        output: (commitRes.stdout || commitRes.stderr || addRes.stderr || "").trim(),
      };
    }
  }

  return { synced, gitResult };
}

function parseCli(argv) {
  const [cmd, ...rest] = argv;
  const flags = { sync: false, commit: false, push: false };
  const positional = [];
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === "--sync") flags.sync = true;
    else if (a === "--commit") flags.commit = true;
    else if (a === "--push") { flags.commit = true; flags.push = true; }
    else if (a === "--file" && rest[i + 1]) flags.file = rest[++i];
    else if (a === "--note" && rest[i + 1]) flags.note = rest[++i];
    else if (a === "--context" && rest[i + 1]) flags.context = rest[++i];
    else if (a === "--before-img" && rest[i + 1]) flags.beforeImage = rest[++i];
    else if (a === "--after-img" && rest[i + 1]) flags.afterImage = rest[++i];
    else if (a === "--root" && rest[i + 1]) flags.root = rest[++i];
    else if (a === "--message" && rest[i + 1]) flags.message = rest[++i];
    else positional.push(a);
  }
  return { cmd, positional, flags };
}

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  try {
    const { cmd, positional, flags } = parseCli(process.argv.slice(2));
    const root = getSkillRoot(flags.root);

    if (!cmd || cmd === "--help" || cmd === "-h") {
      console.log(`Anye Know-How Auto-Capture CLI v2

Commands:
  search <keywords>
  digest
  add --file <payload.json> [--before-img <png>] [--after-img <png>] [--sync] [--commit] [--push]
  reinforce <KH-xxx> --note "<case>" [--sync] [--commit] [--push]
  rebuild
`);
      process.exit(0);
    }

    if (cmd === "search") {
      console.log(JSON.stringify(searchEntries(root, positional.join(" ")), null, 2));
    } else if (cmd === "digest") {
      rebuildArtifacts(root);
      console.log(readFileSync(join(root, "know-how", "DIGEST.md"), "utf8"));
    } else if (cmd === "rebuild") {
      const entries = rebuildArtifacts(root);
      console.log(`Rebuilt Know-How index & DIGEST.md (${entries.length} entries).`);
    } else if (cmd === "add") {
      if (!flags.file) throw new Error("Missing --file <payload.json>");
      const payload = JSON.parse(readFileSync(resolve(flags.file), "utf8"));
      if (flags.beforeImage) payload.beforeImage = flags.beforeImage;
      if (flags.afterImage) payload.afterImage = flags.afterImage;
      const created = addEntry(root, payload);
      const syncOut = flags.sync || flags.commit || flags.push
        ? syncKnowHow(root, { commit: flags.commit, push: flags.push, commitMessage: flags.message || `chore(know-how): capture ${created.id} ${payload.title}` })
        : null;
      console.log(JSON.stringify({ action: "added", ...created, sync: syncOut }, null, 2));
    } else if (cmd === "reinforce") {
      const id = positional[0];
      if (!id) throw new Error("Missing entry ID (e.g. KH-001)");
      const updated = reinforceEntry(root, id, { note: flags.note, context: flags.context });
      const syncOut = flags.sync || flags.commit || flags.push
        ? syncKnowHow(root, { commit: flags.commit, push: flags.push, commitMessage: flags.message || `chore(know-how): reinforce ${updated.id} (x${updated.occurrences})` })
        : null;
      console.log(JSON.stringify({ action: "reinforced", ...updated, sync: syncOut }, null, 2));
    } else {
      throw new Error(`Unknown command: ${cmd}`);
    }
  } catch (err) {
    console.error(`[anye-learn] Error: ${err.message}`);
    process.exit(1);
  }
}
