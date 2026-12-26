# Anye Design Skill (`anye-design`)

**一套从第一性原理出发的 UI / UX / Motion 设计规范与零依赖自检验收 Skill。**  
*A first-principles UI, UX, and Motion design specification and zero-dependency Chrome CDP verification skill for AI coding agents.*

> **通用第一性原理底座 · Apple Precision 默认预设（不写死） · 18 大元级负面病理词典（`BC-01`~`BC-18`） · 三层验证金字塔 · Know-How 持续进化飞轮**

---

## 为什么做 Anye Design Skill？

市面上的 AI UI 提示词往往陷入两个极端：要么是泛泛的“高级感/呼吸感”口号（AI 写完代码还是间距奇怪、深色糊字、圆角打架），要么把某套具体皮肤写死、无法泛化。

**Anye Design Skill** 从视觉光学、人类认知心理学与物理运动学的**第一性原理**出发，把整套设计工程拆解为**可推导的正向解剖学**与**可举一反三的负向病理学**，并内置一个**零 npm 依赖的 Chrome/Edge CDP 实机自检引擎**，用真实渲染数据守住交付底线。

---

## 核心架构

```text
anye-design-skill/
├── SKILL.md                                 # 轻量渐进式入口（跨 Agent 通用）
├── references/
│   ├── core/                                # 【共性底座】跨一切平台与风格恒成立的第一性原理
│   │   ├── 01-ui-space-geometry.md          #   Base-4/8 模数、外≥内、2:1 亲密性、光学净空、同心圆公式、用面不用框
│   │   ├── 02-ui-color-materials.md         #   OKLCH、W3C DTCG 三层 Token、Radix 12 阶、APCA 极性、悬浮材质纪律
│   │   ├── 03-ui-typography-optics.md       #   反比行高、暗底光晕补偿、等宽数字、中英混排、图标光学对齐
│   │   ├── 04-ux-cognition-states.md        #   Surface Modes、终点倒推、Cowan 4±1 认知负荷、六态完整度、人体工学
│   │   └── 05-motion-physics-energy.md      #   Fluid Interfaces 弹簧、Origin-Aware、可打断、热区稳定、Zero-Idle 能效
│   ├── presets/                             # 【美学预设】默认 Apple Precision，允许项目 DESIGN.md 无缝覆盖
│   │   ├── apple-precision.md               #   Apple HIG & Liquid Glass 克制语调指南
│   │   └── apple-precision.tokens.json      #   W3C DTCG 2025.10 语义 Token（Light + Dark）
│   ├── profiles/                            # 【多端个性】按载体与场景覆盖密度、字阶与交互参数
│   │   ├── web-workspace.md                 #   Operate 模式：后台、工作台、高密度工具
│   │   ├── web-landing.md                   #   Persuade 模式：官网、发布页、Utopia 流体比例
│   │   ├── mobile-app.md                    #   移动端：44pt 热区、16px 输入防缩放、拇指区、胶囊原语
│   │   └── docs-reading.md                  #   Read 模式：55–75ch 行宽、阅读流与零干扰
│   └── audit/                               # 【验收体系】
│       ├── bad-case-taxonomy.md             #   18 大第一性原理元级负面失效词典（BC-01 ~ BC-18）
│       └── verification-protocol.md         #   三层验证金字塔（Gate 1 脚本 / Gate 2 UX 协议 / Gate 3 真图盲审）
├── know-how/                                # 【自动进化飞轮】反馈自动拆解第一性原理 → 沉淀 KH-xxx → 速读 DIGEST.md
├── scripts/                                 # 【零依赖引擎】Node 22+ 原生 CDP 自检 + 自动沉淀 CLI
│   ├── anye-audit.mjs                       #   Gate 1 全量体检并生成报告 + 真机证据包
│   ├── anye-learn.mjs                       #   自动查重、写入 KH-xxx、更新 DIGEST.md、复现升级与双端同步
│   └── lib/                                 #   纯 JS APCA-W3 算法、CDP 客户端、DOM/交互/动效探针、报告器
├── fixtures/                                # 好 / 坏对照基准页（bad-ai-slop.html vs good-apple-precision.html）
└── tests/                                   # 单元测试 + 端到端真机回归测试（node --test）
```

---

## 三层验收金字塔（3-Gate Verification）

| 门禁 | 职责边界 | 机制 | 放行规则 |
| --- | --- | --- | --- |
| **Gate 1：自动化硬红线** | 只抓物理、光学与工程硬伤，绝不当“审美警察” | `scripts/anye-audit.mjs` 真机 CDP 检测：横向溢出、文本裁切、APCA 感知对比度（明+暗）、间距模数/双层叠距/标题亲密倒挂、同心圆偏差、44px 热区、16px 移动输入、键盘焦点环、重排动画、悬停热区逃逸、60ms 连点滚锁泄漏、滚动闪灭、零空转 rAF | 退出码 `0` 放行；任一 `ERROR` 退出码 `1`，总分硬锁 `≤ 4/10` |
| **Gate 2：UX 认知协议** | 审核任务闭环与软件状态机完整度 | 终点走查 + 认知负荷 8 项计分（Cowan 4±1）+ 六态矩阵 + 真实文案/诚实度 | 认知负荷失败 `≤ 1` 项，虚假反馈一票否决 |
| **Gate 3：真图视觉盲审** | 审核空间呼吸感、反 AI 味与美学统一 | 基于自动生成的 Desktop Light/Dark + Mobile + 480px 缩略图执行 **Refuse 清单核查 + 强制视觉减法 + Preserve 亮点锁定 + 锚点 10 分制** | 达到 **`≥ 8/10`** 准予发布 |

---

## 快速开始

### 1. 在 AI Coding Agent 中安装使用

本仓库为宿主中立标准 `SKILL.md` 格式，兼容 **Antigravity、Claude Code、Cursor、Codex、Windsurf、Cline**：

- **Antigravity**：将本仓库放入 `~/.gemini/config/skills/anye-design-skill`（全局）或项目 `.agents/skills/anye-design-skill`。
- **Claude Code / Cursor / Codex（同步到你的 GitHub 后）**：
  ```bash
  npx skills add liuanye9-lab/anye-design-skill --skill anye-design
  ```

### 2. 直接运行 Gate 1 零依赖自检脚本

前置要求仅需 **Node.js 22+** 与本机已安装的 **Chrome / Chromium / Edge**，**无需 `npm install`**：

```bash
# 体检任意本地开发地址或静态 HTML，同时生成报告与真机证据截图包
node scripts/anye-audit.mjs http://localhost:3000 --viewports desktop,mobile --out .anye-audit

# 仅跑指定模块（geometry / optics / ux / motion）
node scripts/anye-audit.mjs http://localhost:3000 --only optics,motion

# 跑内置好/坏页面对照基准
npm run benchmark:bad
npm run benchmark:good

# 运行全部单元测试与端到端浏览器验收测试
node --test tests/*.test.mjs
# 或 npm test

# 自动沉淀与管理第一性原理 Know-How
node scripts/anye-learn.mjs digest
node scripts/anye-learn.mjs search "间距"
node scripts/anye-learn.mjs add --file insight.json --sync --push
```

### 3. 自动沉淀飞轮（边用边进化）

当你在使用任何支持 `SKILL.md` 的 AI Agent 并指出某处视觉、交互或动效“不好看/别扭/生硬”时，Agent 会先修好当前问题，再自动按 [`references/audit/know-how-evolution.md`](./references/audit/know-how-evolution.md) 做 5-Why 第一性原理溯源，调用 `anye-learn.mjs` 查重并写入 `know-how/entries/KH-xxx.md`，同时刷新 1 行速读的 `know-how/DIGEST.md`（下一次设计开工自动生效）；当同一病根在不同项目复现 ≥ 2 次时，自动标记 `ready-for-promotion`，提议固化进 `Core` 或 `Gate 1` 自动拦截脚本。

---

## 知识溯源（致敬开源与行业经典）

本体系在原创架构下吸收并重构了以下开源项目与权威规范的第一性原理精华：  
`Apple HIG (Liquid Glass & Fluid Interfaces)` · `W3C DTCG 2025.10` · `APCA (WCAG 3.0)` · `Radix Colors` · `Utopia Fluid Scales` · `GitHub Primer` · `Vercel Geist & Web Interface Guidelines` · `Laws of UX & NN/g Heuristics` · `Refactoring UI` · `Rauno Freiberg (Invisible Details)` · `Emil Kowalski Skills` · `pbakaus/impeccable` · `oil-oil/oil-ui (oil-ux / oil-motion-effect)`。

## License

[MIT](./LICENSE)
