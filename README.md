# Anye Design Skill

**Design Intelligence System · Co-creation Preview**

从设计第一性原理出发，帮助人和 Agent 共同定义正确的问题、拓展设计可能性、产出有辨识度且可验证的 UI、UX、Motion 与品牌传播作品。

> 当前为共创预览，尚未通过独立艺术质量与迁移增益验收。它增强设计判断力，而不是提供固定的 Apple 风格、强制设计参数或统一模板。

[安装与试用](#安装与试用) · [工作方式](#工作方式) · [知识底座](#知识底座) · [可运行研究与证据](RESEARCH.md) · [MIT License](LICENSE)

## 安装与试用

本分支包含当前最新 **共创预览**。不指定分支会安装旧默认分支，请使用明确的 Git ref。已安装旧版时，先确认宿主加载的是此版本，不要同时激活多个同名 Skill。

在目标项目目录运行（[Skills CLI](https://github.com/vercel-labs/skills/blob/main/docs/commands.md)，本轮验证固定工具版本）：

```bash
npx skills@1.13.0 add "liuanye9-lab/anye-design-skill#design-harness-v2-preview" --skill anye-design
```

**包装校验：** [GitHub CI 实测安装成功](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52490001902)。使用固定版本 Skills CLI 在干净项目中从实际仓库 checkout 安装到 Codex / Claude Code 目标目录，并逐字节核对 SKILL.md 和八个核心资源；这验证的是包装可安装性，不是 Agent 的模型调用或审美增益。

安装时选择实际使用的 Agent（例如 Codex、Claude Code）。也可以先用同一命令加 `--list` 检查是否识别 `anye-design`，或将完整仓库下载到宿主的 skills 目录下的 `anye-design/`。以宿主的 Agent Skills 兼容机制为准；仅使用知识与 Coach 无需安装项目 npm 依赖。可选浏览器审计工具需要 Node.js 22+ 与可用 Chrome/Chromium/Edge。

若要复现特定实验，固定该实验的**完整提交 SHA**（CLI 来源支持 `owner/repo@full-commit-sha`）；不要把日常滚动预览当成冻结版本。安装命令不会自动给一个正在运行的上下文注入 Skill，重新加载宿主并确认实际读取了 [SKILL.md](SKILL.md) 即可开始。

### 直接对 Agent 说

**共创新项目：**

```text
调用 anye-design，我们一起设计这个项目。
先帮我明确受众、目的、核心信息和视觉表达方向。
只在会显著改变设计结果的关键决策上提问；给出专业术语、
原理、不同方向及理由，必要时让我看真实可视化方案。
确认后执行，展示真实效果并验证，然后把反馈沉淀成可复用经验。
```

**改进现有作品：**

```text
调用 anye-design，审核当前页面。
保留现有品牌与已经通过的设计；找出最影响体验和视觉质量的问题。
先解释原因，再修复并给出可运行的前后对照。
```

**学习某一项设计技巧：**

```text
调用 anye-design，用一个实际可运行的例子，
解释这个设计问题的专业术语、为什么有效、何时失效、
如何迁移到其他场景；不要只推荐固定参数。
```

## 工作方式

```mermaid
flowchart LR
    A[初始意图] --> B[Discover · 发散问题]
    B --> C[Define · 聚焦问题]
    C --> D[Develop · 发散方案]
    D --> E[Deliver · 聚焦方案]
    E --> F[可验证作品]
    E -. 证据改变方向 .-> C
    F -. 反馈与知行沉淀 .-> A
```

源自 [Design Council 双钻模型](https://www.designcouncil.org.uk/resources/the-double-diamond/)，针对人–Agent 共创作适配，并不要求每次都经历四轮对话。

| 调用模式 | 何时使用 | Agent 怎么做 |
|---|---|---|
| Fast | 局部修改、方向清晰 | 直接执行，保留有效部分，验证实际结果 |
| Guided | 新项目、重大方向决策 | Coach 主动澄清问题；一次只问一个值得做的决定 |
| Explore | 目标或审美不确定、创新任务 | 研究和可视化对照，提出真正不同的路径再收敛 |

**Coach** 提升人的认知、术语和判断力；**Director** 在明确命题后选择设计机制；**Engineer** 通过合适的实现路径把意图变成真实体验。它们是职责，不要求三个 Agent 或固定流程。

## 知识底座

| 领域 | 核心能力 |
|---|---|
| [UI](references/knowledge-core/UI.md) | 视觉层级、空间关系、光学排版、连续曲率、视觉编码 |
| [UX](references/knowledge-core/UX.md) | 任务、心智模型、交互负担、反馈与恢复、体验验证 |
| [Motion](references/knowledge-core/MOTION.md) | 动效语义、速度连续性、对象恒常、编排与可打断性 |
| [Promotion](references/knowledge-core/PROMOTION.md) | 受众、定位、价值表达、叙事、品牌一致性与行动 |

[最小知识集](references/knowledge-core/README.md) 是教材与公开课程导出的候选知识地图；理解「是什么、解决什么问题、为什么有效、换条件是否仍适用」。按需检索 [问题到机制的路由](references/knowledge-core/QUICK-ROUTER.md)，不把 20 个知识簇当作每次任务必读清单。

[六套权威设计体系](references/research/DESIGN-SYSTEMS.md)：Apple HIG、Material 3、Fluent 2、Carbon、Spectrum、Ant Design。优先成熟开源实现、项目现有组件与平台能力；迁移语义关系而非混搭视觉皮肤。

## 实证研究与质量边界

- [研究总索引](RESEARCH.md)：经典理论、真实案例、机制实验、可运行样例及局限。
- [Fieldnotes 编辑工作台](evaluation/transfer-studies/edition-desk/README.md) · [实屏截图](evaluation/transfer-studies/edition-desk/evidence/v2-desktop-valid.jpg)：真实任务、开源表格与原生语义、实屏及行为验证。
- [跨设计体系色彩实验](evaluation/knowledge-studies/UI05/design-system-roles/README.md) · [CI 实屏](evaluation/knowledge-studies/UI05/design-system-roles/evidence/ci-desktop.jpg)：五套实际主题实现、64 组颜色关系、27 项浏览器断言。
- [失败与负向反馈](evaluation/brand-study/README.md)：初轮作品均未获人工认可，无 Skill 的 B 在第一次匿名比较中相对更受偏好。
- [第二次负向反馈：共创个人品牌试用](references/research/SKILL-LEVERAGE.md#failure-signal-02--live-co-creation-pilot-2026-12-29)：真实用户认为产出普通、没有惊喜，未通过绝对审美验收；26 项工程检查通过，不能证明创意增益。保留失败版本，下一步以独立同条件对照检验是否值得继续保留该机制。
- [冻结迁移任务](evaluation/held-out/README.md) 与 [独立 Motion 补充场景](evaluation/held-out-motion/README.md)：已准备 18 份独立输入，未完成真实隔离生成及人工盲评。
- [Coach 行为验证计划](evaluation/coach/README.md)：评估明确目的、关键问题、注意力成本与决策质量；尚未真实独立执行。

工程检查通过不等于好设计。真实的审美评价、任务完成、独立无 Skill 对照和人工绝对接受共同决定是否达到发布标准。旧成果保留作为研究记录，不能证明此预览已经稳定提升设计质量。

## 仓库入口

- [SKILL.md](SKILL.md) 轻量的按需激活入口
- [Design Coach](references/co-creation/COACH.md) 双钻共创与关键决策
- [Design Director](references/DESIGN-DIRECTOR.md) 设计方向与实现
- [Prompt refinement](references/co-creation/prompt-refinement.md) 反馈转为可执行指令
- [Visual / task verification](references/audit/verification-protocol.md)，[Benchmark](evaluation/BENCHMARK.md)
- `kits/` 可运行设计机制样例；`scripts/` 可选审计、对照与复现工具；`evaluation/` 实验与证据，不是需要逐个加载的生产规则

[详细研究和工具使用](RESEARCH.md) · [MIT License](LICENSE)
