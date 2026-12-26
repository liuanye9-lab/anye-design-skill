---
name: anye-design
description: >-
  First-principles UI, UX, and Motion design specification and self-checking verification skill
  (Anye Design Skill). Built on universal perceptual, cognitive, and physical laws with an
  Apple-precision default preset, multi-platform profiles, a 18-code Bad-Case pathology taxonomy
  (BC-01..BC-18), and a zero-dependency Chrome CDP audit engine (scripts/anye-audit.mjs).
  Use when designing, building, refactoring, polishing, or auditing web apps, landing pages,
  dashboards, mobile UIs, components, or interaction animations. Not for backend-only work or
  trivial copy/logic tweaks that do not affect UI, UX, or motion.
license: MIT
metadata:
  version: "1.1.0"
  author: "Anye"
  compatibility: >-
    Host-neutral Markdown skill for Antigravity, Claude Code, Cursor, Codex, Windsurf, and Cline.
    Automated Gate 1 audit engine requires Node.js 22+ and a local Chrome, Chromium, or Edge browser
    (zero npm dependencies).
---

# Anye Design Skill (`anye-design`)

> **第一性原理为底座 · Apple 精密克制为默认预设 · 三层门禁自检为底线 · Know-How 持续进化。**

界面本质上是通过屏幕上的**光、几何与时间**，在人类感官/认知与计算系统之间建立的低熵通道。本 Skill 不提供廉价套壳模板，而是把 **UI 光学与几何、UX 认知与状态机、Motion 物理与能效** 拆解为可推导、可验证的底层规律，并用**零依赖自动化自检脚本（`scripts/anye-audit.mjs`）** 守住交付底线。

---

## 一、核心原则（开工前先定神）

1. **共性恒定，风格不写死**：`references/core/` 中的光学、认知与物理第一性原理在一切平台与风格下恒成立；默认加载 `references/presets/apple-precision.md` 作为美学基准，若用户指定其他风格或项目已有权威 `DESIGN.md`，以项目既定风格优先，绝不强行篡改品牌身份。
2. **先定场景与终点，再画像素**：动手前先确认 **Surface Mode**（`Operate` / `Read` / `Persuade`）与**任务终点那一幕**，再决定密度、字阶与动效预算。
3. **减法优先于加法**：留白、微弱明度差与清晰层级永远优先于边框、阴影堆砌和装饰徽章。
4. **先测真图，再言完成**：代码写完 ≠ 设计完成。所有可运行页面交付前必须过 **三层验收金字塔（Gate 1 脚本硬红线 → Gate 2 UX 认知协议 → Gate 3 真图盲审与减法）**。

---

## 二、渐进式加载路由（按任务只读需要的模块）

不要一口气通读所有文档；根据当前任务按需加载（路径相对于本 `SKILL.md` 所在目录）：

| 任务类型 | 必读模块 | 按需叠加模块 |
| --- | --- | --- |
| **从 0 到 1 设计 / 构建页面或组件** | 1. 扫读 `know-how/DIGEST.md`（已沉淀的实战避坑速读）<br/>2. 选定场景 Profile（`references/profiles/*.md`）<br/>3. 美学预设（默认 `references/presets/apple-precision.md`，已有 `DESIGN.md` 则读项目文件）<br/>4. `references/core/01`–`04` 中与改动最相关的章 | 有交互动画/转场 → 读 `references/core/05-motion-physics-energy.md` |
| **重构 / 抛光已有界面** | `references/audit/bad-case-taxonomy.md` + `references/audit/verification-protocol.md` | 命中对应 `BC-xx` 病根后，回读对应 `references/core/*.md` 修正 |
| **独立验收 / 审计（Audit）** | `references/audit/verification-protocol.md` + `references/audit/bad-case-taxonomy.md` | 运行 `scripts/anye-audit.mjs` 产出证据包与报告 |
| **只做流程 / 信息架构设计** | `references/core/04-ux-cognition-states.md` | — |
| **沉淀新教训 / 用户指出不好看或不好用** | `references/audit/know-how-evolution.md` | 调用 `scripts/anye-learn.mjs` 查重、写入 `KH-xxx` 并更新 `DIGEST.md` |
| **专攻动效与微交互** | `references/core/05-motion-physics-energy.md` | 运行 `scripts/anye-audit.mjs --only motion` 核验事故 |

---

## 三、标准执行工作流

### Step 1：定锚（1 分钟心智校准）
动手写代码前，先在脑中（或简短设计说明里）锁定 4 件事：
- **Surface Mode & Profile**：`web-workspace`（Operate）/ `web-landing`（Persuade）/ `mobile-app` / `docs-reading`（Read）。
- **任务终点（End-State）**：用户在屏幕上看到什么才算办成？最少必须做哪几个决定？
- **视觉北极星与预设**：沿用 `apple-precision`（通透、同心圆、克制留白、悬浮材质）还是项目现有 `DESIGN.md`？
- **动效预算**：全页哪 1 处值得精心编排？高频操作是否已明确去动画或压到 `< 150ms`？

### Step 2：按第一性原理构建
严格遵守五大核心约束：
- **空间与几何**（`01`）：Base-4 模数刻度、`外 ≥ 内` 递减、`组间 ≥ 2× 组内`、父 `gap` 管间距子不叠 `margin`、嵌套圆角遵循 $R_{\text{inner}} = \max(0, R_{\text{outer}} - \text{Padding})$、用面不用框。
- **色彩与材质**（`02`）：三层语义 Token（W3C DTCG）、OKLCH / Radix 12 阶思维、有色底面次级文字同源派生绝不用纯灰、深色模式“越高越亮”、APCA 感知对比度过线、玻璃材质仅用于悬浮控制层。
- **排版与光学**（`03`）：字族 ≤ 2、行高与字号反比、行宽 `55–75ch`（中文 `28–40` 字）、暗底光晕补偿、数据强制 `tabular-nums`、中文禁负字距与孤字断行、真实业务文案与不整齐真数据、单一图标体系与光学居中。
- **UX 与状态机**（`04`）：单点决策 ≤ 4 项、六态齐备（Default / Hover&Focus / Active / Loading / Empty / Error&Recovery）、报错不清空表单并指明修法、移动端热区 ≥ `44×44px` 且输入框 ≥ `16px`、键盘全链路可达。
- **动效与能效**（`05`）：临界阻尼弹簧或 `ease-out`（禁 `ease-in`、禁 `scale(0)`）、Origin-Aware、日常 `< 300ms`、退场快于入场、全程可打断、仅合成层动画（禁 `transition: all` 与大容器重排）、离屏/后台零空转、完整 `prefers-reduced-motion` 替代方案。

### Step 3：三层门禁验收（Self-Check First）
可运行页面交付前，运行零依赖自检脚本（需 Node 22+ 与本机 Chrome/Edge）：

```bash
node <skill-dir>/scripts/anye-audit.mjs <url-or-html-file> --viewports desktop,mobile --out .anye-audit
```

1. **Gate 1（自动化硬红线）**：脚本退出码必须为 `0`（0 个 `ERROR`）。任何 `ERROR`（横向溢出、内容裁切、APCA 对比度不达标、触控热区/16px 故障、焦点丢失、重排动画、60ms 连点锁死、滚动闪灭）都必须先修复并重跑，绝不带伤交付。
2. **Gate 2（UX 认知与完整度协议）**：按 `references/audit/verification-protocol.md` 核查任务闭环、认知负荷 8 项计分（失败 ≤ 1 项）、六态完整度与真实文案。
3. **Gate 3（真图视觉盲审与减法）**：**必须实际查看**脚本生成的 `.anye-audit/evidence/` 真实截图（Desktop Light/Dark、Mobile、480px 缩略图），对照 `BC-01` ~ `BC-18` 病理词典执行**视觉减法（删掉 2–3 处无增益噪点）**并锁定 **Preserve 亮点**，确保达到 **≥ 8/10** 发布门槛。

### Step 4：自动第一性原理沉淀与进化（Self-Evolving Loop）
**触发条件**：当用户明确批评/纠正某处 UI、UX 或 Motion 表现（如“这里太挤/怪怪的/对比不舒服/关闭太生硬”），或 Gate 1 / Gate 3 验收暴露出可泛化的新规律，或用户要求记住某条经验时：
1. **先修好当前项目问题**，不打断主任务。
2. 按 `references/audit/know-how-evolution.md` 执行**准入三问 + 5-Why 第一性原理溯源**（归因到四大元公理与 `BC-01`~`BC-18`，提炼 1 句跨端“举一反三判据”）。
3. 先用 `node <skill-dir>/scripts/anye-learn.mjs search "<关键词>"` 查重：
   - 全新根因 → 运行 `anye-learn.mjs add --file <payload.json> --sync` 生成新 `KH-xxx.md`；
   - 同类复现 → 运行 `anye-learn.mjs reinforce <KH-xxx> --note "<新案例>" --sync` 递增计数（满 `×2` 自动标记 `ready-for-promotion`，提醒升级进 `Core` 或 `Gate 1` 脚本）。
4. 脚本会自动更新 `know-how/DIGEST.md`（下一次设计开工时自动读入）并镜像同步到本机源码仓；如需顺带推送 GitHub，询问或按用户授权附带 `--push`。在回复末尾用 1–2 句话简要说明已沉淀的 `KH-xxx` 编号即可。

---

## 四、能力边界与诚实声明

- 若当前环境无法启动浏览器或无法看图，必须明确注明「未通过 Gate 1 / Gate 3 真机渲染验收」，不得伪造视觉通过结论。
- 存量项目局部修改遵循「精修保风格、改版才换底」：不擅自推翻用户已有品牌色与业务逻辑。
