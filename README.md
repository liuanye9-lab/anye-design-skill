# Anye Design Skill (`anye-design` · v1.4)

> **最新共创预览（Design Intelligence System）**：本页及默认分支为历史 v1.4。新版本增加第一性原理最小知识集、六套成熟设计体系的按需路由、Design Coach × 双钻模型及实证验证。请查看 [最新预览 README](https://github.com/liuanye9-lab/anye-design-skill/blob/design-harness-v2-preview/README.md)。
>
> 试用最新预览：`npx skills@1.13.0 add "liuanye9-lab/anye-design-skill#design-harness-v2-preview" --skill anye-design`。不指定分支会安装旧版。新版本尚未通过独立视觉增益验收，因此未合并到 main，不承诺稳定提升效果。下面历史 v1.4 的能力描述不代表已证实的稳定审美优势。

**从第一性原理到可复制高质感零件、设计熵量化、自动压力测试与外部校准的完整 UI / UX / Motion AI Design Skill。**  
*A first-principles UI, UX, and Motion design system & zero-dependency Chrome CDP verification skill — featuring copy-ready Apple Precision primitives, self-hosted fonts, Design Entropy telemetry, 4-scenario stress testing, external site calibration, independent pairwise review, and governed Know-How self-evolution.*

---

## v1.4 的视觉与工程保障设计（历史）

| 痛点 | Anye v1.4 的工程解法 |
| --- | --- |
| AI 读文字规则每次重新推导都会走样 | **`kits/apple-precision/` 可复制零件库**：`anye.css`（8 大参考原语 + 双模暗色）、`tailwind.preset.js`、`shadcn-theme.css`，让 AI 用现成精密零件拼装 |
| Windows 下 `SF Pro / PingFang` 回退成微软雅黑毁质感 | **`kits/fonts/` 跨平台字体方案**：内置自托管开源 `InterVariable.woff2` + 无 CLS 度量回退 + CJK 开源字体配对 |
| “和谐统一”停留在玄学形容词 | **Design Entropy（设计熵）6 维量化**：自动统计真实 DOM 中的字号、颜色、圆角、阴影、间距与左对齐主轴数 |
| 静态好看、真实数据一上就崩 | **4 场景自动压力测试（`--stress`）**：自动注入 1.4× 伪本地化、50 字超长名、200% 文本缩放、字体回退并重测溢出裁切 |
| 自测自夸循环验证 | **外部标杆站校准集（`anye-calibrate.mjs`）** 实测 Apple / Linear / Stripe / Vercel 调校误报率 + **独立盲审两两对比（`anye-compare.mjs`）** |
| 长上下文遗忘规则 & 知识库越用越脏 | **1 页 20 条决策卡（`DECISION-CARD.md`）** + **原理与个人品味解耦（`taste-profile.md`）** + 冲突检测 + 180 天过期降权 |

---

## 目录结构

```text
anye-design-skill/
├── SKILL.md                                 # 极速渐进式路由入口（跨 Agent 通用）
├── kits/                                    # 【直接复制拼装的代码零件与字体】
│   ├── apple-precision/
│   │   ├── anye.css                         #   双模 Token（media + .dark/[data-theme]）+ 8 大参考原语
│   │   ├── tailwind.preset.js               #   Tailwind CSS 主题预设
│   │   ├── shadcn-theme.css                 #   shadcn/ui 语义变量桥接
│   │   └── showcase.html                    #   8 大原语交互展示与自检基准页
│   └── fonts/
│       ├── InterVariable.woff2              #   自托管开源可变西文字体（SIL OFL, 344KB）
│       └── fonts.css                        #   无 CLS 度量回退 + CJK 跨平台字体栈
├── references/
│   ├── DECISION-CARD.md                     # 【1 页 20 条核心决策卡】开工 30 秒必读
│   ├── core/01–06                           # 空间几何 / 色彩材质 / 排版光学 / UX 状态机 / 动效能效 / 图片与图标
│   ├── compositions/layout-archetypes.md    # 4 大场景带精确栅格参数的构图原型库
│   ├── presets/apple-precision.*            # Apple Precision 规范与 W3C DTCG 2025.10 Token JSON
│   ├── profiles/*.md                        # Workspace / Landing / Mobile / Docs 载体个性覆盖
│   └── audit/                               # 18 大负面病理词典（BC-01..BC-18）/ 三层验收 / 独立两两盲审 / 沉淀治理
├── know-how/                                # 【自进化知识库】DIGEST.md + index.json + entries/ + taste-profile.md
├── calibration/sites.json                   # 【外部标杆校准集】Apple / Linear / Stripe / Vercel + 本地对照页
├── scripts/                                 # 【零 npm 依赖 Node 22+ 工具链】
│   ├── anye-audit.mjs                       #   Gate 1 体检 + 设计熵 + CLS/动效遥测 + --stress 压测 + 证据截图
│   ├── anye-compare.mjs                     #   零依赖离线两两/三方向同屏对比页生成器
│   ├── anye-calibrate.mjs                   #   外部标杆网站误报率与召回率回归校准
│   ├── anye-learn.mjs                       #   第一性原理自动沉淀、查重、冲突检测、180 天降权与双端同步
│   └── fetch-fonts.mjs                      #   更新自托管 Inter Variable WOFF2
├── fixtures/                                # bad-ai-slop.html vs good-apple-precision.html
└── tests/                                   # 单元测试 + 真机浏览器端到端测试（node --test）
```

---

## 快速开始

### 1. 安装 Skill
- **Antigravity**：放入 `~/.gemini/config/skills/anye-design-skill`（全局）或项目 `.agents/skills/anye-design-skill`。
- **Claude Code / Cursor / Codex**：
  ```bash
  npx skills add liuanye9-lab/anye-design-skill --skill anye-design
  ```

### 2. 零依赖命令行工具（仅需 Node.js 22+ 与本机 Chrome/Edge）
```bash
# 完整体检 + 4 场景压力测试 + 生成真机证据截图包
node scripts/anye-audit.mjs http://localhost:3000 --viewports desktop,mobile --stress --out .anye-audit

# 生成两两 / 多方向离线同屏对比页
node scripts/anye-compare.mjs .anye-audit/v1 .anye-audit/v2 --labels "改前,改后" --out .anye-audit/compare.html

# 跑外部标杆网站误报率校准（或加 --local-only 仅跑本地基准）
node scripts/anye-calibrate.mjs

# 查看已沉淀的 Know-How 速读摘要 / 查重 / 自动沉淀
node scripts/anye-learn.mjs digest
node scripts/anye-learn.mjs search "深色 对比"

# 运行全部测试
node --test tests/*.test.mjs
```

## License

[MIT](./LICENSE)
