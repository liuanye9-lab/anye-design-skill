---
name: anye-design
description: >-
  First-principles UI, UX, and Motion design specification, copy-ready Apple Precision CSS/Tailwind
  component kit, layout archetype library, 18-code Bad-Case pathology taxonomy (BC-01..BC-18),
  self-evolving Know-How engine, and zero-dependency Chrome CDP audit/stress/pairwise-compare suite
  (Anye Design Skill v1.4). Use when designing, building, refactoring, polishing, or auditing web
  apps, landing pages, dashboards, mobile UIs, components, or interaction animations. Not for
  backend-only work or trivial copy/logic tweaks that do not affect UI, UX, or motion.
license: MIT
metadata:
  version: "1.5.0"
  author: "Anye"
  compatibility: >-
    Host-neutral Markdown skill for Antigravity, Claude Code, Cursor, Codex, Windsurf, and Cline.
    Zero-dependency Gate 1 audit, stress-test, compare, calibration, and Know-How CLIs require
    Node.js 22+ and a local Chrome, Chromium, or Edge browser.
---

# Anye Design Skill (`anye-design` · v1.5)

> **可复制零件打底 · 第一性原理与 9 维判断逻辑为骨 · Human Director × Agent Coach 双向共创 · 客观设计熵 + 压测 + 盲审为门禁 · Know-How 自动治理进化。**

---

## 一、开工极速加载路由（低上下文损耗 · 防止长对话遗忘）

不要一口气通读所有厚重手册。常规任务只需按以下顺序读取极少文件：

| 任务类型 | 必读（轻量极速） | 按需深入 |
| --- | --- | --- |
| **模糊意图 / 跨入新子领域（Coach 模式）** | 1. [Coach 最小知识集与 Prompt 迭代协议](references/core/00-coach-minimal-knowledge.md) | 先提炼 3–5 个专业词 + 轻/重技术权衡 + 输出升级版 Prompt 确认后再开工 |
| **0→1 设计 / 实现新界面** | 1. [20 条决策卡](references/DECISION-CARD.md)<br/>2. [Know-How 速读](know-how/DIGEST.md)<br/>3. [可复制零件库](kits/apple-precision/anye.css)（或项目本地 `DESIGN.md`）<br/>4. 从 [构图原型库](references/compositions/layout-archetypes.md) 选 1 个骨架 | 需特定平台参数 → `references/profiles/*.md`<br/>需个人风格微调 → `know-how/taste-profile.md`<br/>需图片/图标细则 → `references/core/06-imagery-and-icon-system.md`<br/>需深挖原理 → `references/core/01–05` |
| **体检 / 重构已有界面** | 1. 运行 `scripts/anye-audit.mjs --stress`<br/>2. [18 大负面病理词典](references/audit/bad-case-taxonomy.md)<br/>3. [三层验收协议](references/audit/verification-protocol.md) | 独立两两对比 → [独立盲审协议](references/audit/pairwise-review.md) + `scripts/anye-compare.mjs` |
| **沉淀新教训 / 用户指出不好** | [自动沉淀与治理协议](references/audit/know-how-evolution.md) | `scripts/anye-learn.mjs`（查重 / 写档 / 冲突检测 / 180 天降权 / 双端同步） |

---

## 二、标准执行工作流（0 + 4 步人机共创高质感）

### Step 0（按需）：Coach 共创 —— 最小知识集 + 技术权衡 + Prompt 反向迭代
当用户需求偏感性模糊（如“想做有空间感的 3D 场景但不知道怎么说”）或涉及关键技术选型（如 Three.js 轻量实时 vs Blender 重型烘焙）时，先按 `references/core/00-coach-minimal-knowledge.md` 极简输出：
1. **最小知识集**：3–5 个关键专业词（让人拿到指挥权与词表反哺）；
2. **轻/重权衡对比**：2–3 条主流路径优劣与适用场景；
3. **升级版 Prompt 反馈**：把模糊意图翻译为精准可执行规格，用户确认后再进入 Step 1。

### Step 1：选零件 + 定骨架（不从零发明像素）
1. **复用代码零件**：优先直接引入或复制 `kits/apple-precision/anye.css`（含 8 大参考原语与双模暗色）、`kits/fonts/fonts.css`（自托管 `InterVariable.woff2` + 无 CLS 度量回退，彻底解决 Windows 微软雅黑回退问题），Tailwind/shadcn 项目复用 `tailwind.preset.js` / `shadcn-theme.css`。
2. **锁定场景模式与构图原型**：判定 `Operate / Read / Persuade`，从 `references/compositions/layout-archetypes.md` 挑定明确栅格原型（拒绝万事套三栏等大图标卡）。
3. **重磅页面先发散择优**：0→1 重要页面可先做 2 个差异化方向，用 `scripts/anye-compare.mjs` 同屏两两对比选优后再深挖。

### Step 2：严守 20 条决策卡落地
严格对照 `references/DECISION-CARD.md` 执行：Base-4 模数与单一 `gap` 归属、同心圆 $R_{\text{inner}} = \max(0, R_{\text{outer}} - \text{Padding})$、双模 APCA（兼容 `prefers-color-scheme` 与 `.dark / [data-theme="dark"]`）、收束设计熵（字号 ≤ 7、非胶囊圆角 ≤ 4、阴影 ≤ 3）、44px 触控与 16px 输入下限、静止外热区 + 内部子层微浮、合成层零空转动效、单一图标库与固定图片比例。

### Step 3：客观体检 + 压力测试 + 独立两两盲审
可运行页面交付前必须跑通三层验证：

```bash
node <skill-dir>/scripts/anye-audit.mjs <url-or-html> --viewports desktop,mobile --stress --out .anye-audit
```

1. **Gate 1（客观硬红线 + 设计熵 + 4 场景自动压测）**：
   - 自动检测几何/同心圆/叠距、官方校准版 APCA-W3（明+暗双机制）、6 维设计熵、44px/16px/焦点环、CDP 动效/CLS/长帧/悬停逃逸/60ms 连点滚锁、以及 **1.4× 伪本地化 / 50 字长名 / 200% 缩放 / 字体回退** 4 场景压力测试；
   - 按 P0 / P1 / P2 分层加权给出 **Health Score（`0–100`）**，清零所有 P0 与不合理的 P1 后放行。
2. **Gate 2（UX 认知与真实数据核查）**：终点闭环、认知负荷 8 项计分（失败 ≤ 1）、六态完备、零假文案假数据。
3. **Gate 3（独立盲审 + 两两对比）**：
   - 优先按 `references/audit/pairwise-review.md` 派发**无代码上下文的独立评审子 Agent**（或用 `scripts/anye-compare.mjs` 生成 Before/After 或 A/B 同屏对比页），基于真实截图做 5 维两两裁决、强制 2–3 处视觉减法并锁定 Preserve 亮点。

### Step 4：第一性原理自动沉淀与治理（Self-Evolving Loop）
当用户指出界面/体验/动效“不好看/太挤/生硬”或验收暴露出新规律时：
1. **先修当前界面**。
2. **严格分流“原理”与“品味”**：跨人恒成立的光学/认知/物理规律 → 按 `references/audit/know-how-evolution.md` 走 `anye-learn.mjs search` → `add` / `reinforce`（可附 `--before-img` / `--after-img` 截图证据，自动触发冲突检测与 180 天降权治理）；个人审美偏好 → 记入 `know-how/taste-profile.md`，不污染第一性原理底座。
3. 同类 `KH-xxx` 复现 `×2` 自动标记 `ready-for-promotion`，提醒升级进 `Core` 或 `Gate 1` 自动拦截脚本（升级规则前须跑 `scripts/anye-calibrate.mjs` 防误报）。
