# 研究、实现与证据索引 · Design Intelligence System

**Design Harness：以产品意图驱动 UI / UX / Motion，实现有辨识度的视觉、可用的体验、真实的质量验证。**

v1.4 擅长工程防错；2.0 建立设计工程闭环，但阅读室样例被真实用户明确否定其视觉质量。2.1 不再把增加规则/分数当作设计进步：从产品叙事、视觉认知、光学排版、几何、空间、交互和动效第一性原理反推实现，默认追求 Apple 级精度而非套皮。首次品牌对照中两份作品均被人工拒绝，初次匿名评审相对偏好无 Skill 的 B，后续选择 A 作为讨论对象。这不是有增益的证据。当前预览采用更轻量的按需知识路由，避免把 Skill 变成限制 Agent 创造力的流程；新的对照验证尚未完成。

## Skill 调用逻辑：Design Coach × 双钻模型

从用户的初始意图出发，先解决正确的问题，再把正确的方案做好。双钻结构改编自 [Design Council 的 Double Diamond](https://www.designcouncil.org.uk/resources/the-double-diamond/)。

1. **Discover（发散问题）**：读取现有项目/素材，理解受众、目的、主题、核心诉求、真实内容与期望视觉体验；只追问影响设计结果的未知项。
2. **Define（聚焦问题）**：收敛为可执行 brief：主信息、次信息、第一视觉焦点/关键任务、约束、验收证据。明确事实、假设及已确认选择。
3. **Develop（发散方案）**：根据 brief 按需检索 UI / UX / Motion / Promotion 最小知识集、官方体系和开源实现；有价值时探索结构真正不同的方向，以可视化对照、专业术语、原理、边界与建议帮助人判断。
4. **Deliver（聚焦方案）**：执行选定方向，以真实内容、实屏、行为及人工判断验证；局部问题局部修订，核心问题回到早期阶段。
5. **Learn（复用）**：沉淀已确认的反馈、可复用提示词、证据、适用条件和反例。

并非所有任务都需要四个交互阶段。局部修改或已明确方向直接完成；新项目和重大不确定性启用 Coach 共创；用户授权自主设计时，以可逆探索推进并披露假设。原则是每次只问一个真正能改变结果的问题。可视方案、证据合同和审计均按需启用。

- [Skill 增益研究 / 反束缚](references/research/SKILL-LEVERAGE.md)
- [实际主体与表现精度](references/foundations/visual-evidence.md)
- [品牌实验与负向反馈](evaluation/brand-study/README.md)

## 人与 Agent 共创

- [Design Coach](references/co-creation/COACH.md)：双钻引导、按风险选择共创程度、关键问题逐项收敛、过程反馈再学习。人判断，Agent 研究和执行。[Coach 行为与注意力成本验证计划](evaluation/coach/README.md)（待真实运行）。
- [Prompt refinement](references/co-creation/prompt-refinement.md)：自然表达 → 精确术语 → 可执行提示词 → 真实验证 → 反馈复用，提升人的判断力与 Agent 的设计能力。
- [技术词汇与3D选择](references/co-creation/tech-vocabulary.md)：从想表达的效果反推真实技术（图片/预渲染/Three.js/Blender，而不盲选库）。
- [研究计划](references/research/RESEARCH-PROGRAM.md) 与 [品牌产品叙事案例](references/research/BRAND-NARRATIVE-CASE.md)：真实观察、原理、迁移、反例、实验、人工验收。
- [案例到创作的迁移](references/research/CASE-TO-CRAFT.md)：基于 Vitsœ、Legible London、DEMO 的设计机制，及 [LOW WATER 原创海报与邀请函](evaluation/transfer-studies/low-water/README.md) 的实际渲染与修订，以及 [响应式交互网站](evaluation/transfer-studies/low-water/site/README.md) 的真实 CI 截图和状态验证。它是应用样本，不是 Skill 增益证据。

## 开源能力复用（不重复造轮子）

- [六大官方 Design System 的机制与场景路由](references/research/DESIGN-SYSTEMS.md)：Apple HIG、Google Material 3、Microsoft Fluent 2、IBM Carbon、Adobe Spectrum、Ant Design。优先按用户任务、平台、现有系统选择并迁移可验证的机制，拒绝强制混搭默认样式。
- [真实开源主题令牌与跨模式边界实验](evaluation/knowledge-studies/UI05/design-system-roles/README.md)：五套官方发行包实际安装并运行，16 种配置与 64 组文本关系对比计算，CI 三档屏幕 27 项浏览器断言通过并保留实屏截图；Apple HIG 仅作为指导来源。不将自定义绑定的结果解释为设计系统排名或 Skill 独立增益。

- [开源能力路由与边界](references/research/OPEN-SOURCE-LEVERAGE.md)：优先既有系统、原生能力与成熟开源实现；分别标记真实代码集成、设计模式参考、待验证候选。开源项目不等于默认皮肤。
- [Fieldnotes 原创编辑工作台](evaluation/transfer-studies/edition-desk/README.md)：锁定 TanStack Table + 两套开源字体、原生 HTML 语义和现有 CDP 工具；按真实任务完成三轮渲染，75 项实际浏览器检查通过。[桌面实际截图](evaluation/transfer-studies/edition-desk/evidence/v2-desktop-valid.jpg) · [手机真实选稿状态](evaluation/transfer-studies/edition-desk/evidence/v3-mobile-lineup-viewport.jpg)。第一轮视觉缺陷保留以便复盘，修复后截图复核完成。
- [开源圆角机制边界](evaluation/knowledge-studies/UI04/oss-corners/README.md)：真实安装 figma-squircle 1.1.0，六项边界断言、七条实际输出路径；半高半径限制平滑空间，视觉平滑不能证明严格 G2。保留原有数学实验用于精确曲率连续的任务。
- 这两项是原创应用与机制验证，不是独立 Skill 增益证据；不因组件成熟或技术测试通过而给出审美质量承诺。

## 第一性原理研究入口

- [教材最小知识集 v0.1（候选）](references/knowledge-core/README.md)：UI、UX、Motion、Promotion 的共通根层与 20 个知识簇；从公认教材/公开课程提取、按需检索，附来源、机制、适用条件和验证状态。尚未证明集合最小或提升真实设计结果。

- [Foundations](references/foundations/INDEX.md)：从现象到机制、实现、边界与证据。
- [Apple 公开设计体系拆解](references/foundations/apple-study.md)：排版/光学、布局、几何、材料、Motion、产品叙事。
- [曲率、胶囊与间距互动研究](kits/craft-studies/continuous-corners.html)：原始、可运行的数学及视觉样本；[实际桌面/手机验证证据](evaluation/CRAFT-STUDY.md)，不是苹果私有曲线或质量认证。
- [Studio protocol](references/foundations/studio.md)：把机制变成原创视觉与可追溯评审，人工审美决定独立于工程通过。

- [UI01 深读与任务相关视觉焦点实验](references/knowledge-core/studies/UI01-VISUAL-HIERARCHY.md)：视觉搜索研究、图底、两个任务与三种显著性条件（CI 实际桌面/平板/手机布局及交互测试通过，截图视觉复核发现手机排版问题，第四次 CI 与修复后截图均完成复查；人工验收仍待完成）。
- [UI02 深读与间距关系实验](references/knowledge-core/studies/UI02-SPATIAL-GROUPING.md)：从原始研究、Apple 和其他正式设计资源到可运行控制变量实验（CI 实际桌面/平板/手机布局及交互测试通过，截图视觉复核发现手机排版问题，第四次 CI 与修复后截图均完成复查；人工验收仍待完成）。

- [UI03 深读与光学排版实验](references/knowledge-core/studies/UI03-TYPOGRAPHY-OPTICS.md)：Apple optical sizing、真实 OpenType 度量和中文混排；[真实字体文件几何证据](evaluation/knowledge-studies/UI03/README.md)，桌面及 390px iframe 实际布局/控件验证通过，人工阅读待验。

- [UI04 形态、嵌套和胶囊几何](references/knowledge-core/studies/UI04-FORM-OPTICAL-COHERENCE.md) · [实屏证据](evaluation/knowledge-studies/UI04/README.md)
- [UI05 视觉编码与表现](references/knowledge-core/studies/UI05-VISUAL-ENCODING.md) · [实屏证据](evaluation/knowledge-studies/UI05/README.md)
- [UX01–05 任务、心智模型与反馈闭环](references/knowledge-core/studies/UX01-05-TASK-MODEL-LOOP.md) · [实屏与状态证据](evaluation/knowledge-studies/UX/README.md)。两种信息架构交付等价、异步失败/重试/取消真实本地交互；用户比较与后台验证待验。
- [M01–05 动效语义、连续性、编排与控制](references/knowledge-core/studies/M01-05-TEMPORAL-INTELLIGENCE.md) · [数学与实屏证据](evaluation/knowledge-studies/Motion/README.md)。位置与速度、对象 ID 和两种排序路径；实际浏览器回调时间、播放中画面及打断处行为已复查，54/54 工程测试通过；真实显示帧与人工体验待验。
- [P01–05 受众、创意、证据与触点](references/knowledge-core/studies/P01-05-PROMOTION-MEANING-PROOF.md) · [RILL 叙事实验](evaluation/knowledge-studies/Promotion/README.md)。同一原创概念与图像的两个叙事入口，技术/艺术/事实边界分别检查；真人受众及独立对照待验。

## 文件入口

- [SKILL.md](SKILL.md)：跨 Agent 轻量任务路由。
- [Design Director](references/DESIGN-DIRECTOR.md)：设计决策与视觉方向。
- [Decision Card](references/DECISION-CARD.md)：L1 工程红线、L2 经验规则、L3 风格偏好。
- [Design Languages](references/design-languages.md)、[UI/UX/Motion Practice](references/design-practice.md)。
- [Visual Knowledge](references/visual-knowledge.md) 与 [原创可运行样本图谱](kits/visual-patterns/atlas.html)（[真实全页渲染预览](kits/visual-patterns/atlas-preview.png)）。
- 既有 `references/core/`, `profiles/`, `kits/apple-precision/`, `kits/fonts/`, `know-how/` 均保留。
- [Benchmark](evaluation/BENCHMARK.md) 与六个固定场景 [tasks.json](evaluation/tasks.json)；[一次真实前向试验及证据](evaluation/FORWARD-TEST.md)。

## 工具与实验复现（安装入口见 [README](README.md)）

Antigravity 可放入用户或项目的 skills 目录；Claude Code / Codex 等支持 Agent Skills 的环境可从仓库安装（具体位置按宿主实现）：

```bash
npx skills@1.13.0 add 'liuanye9-lab/anye-design-skill#design-harness-v2-preview' --skill anye-design
```

Node.js 22+，本机 Chrome/Chromium/Edge 可运行零依赖工具。Windows 若默认浏览器启动失败，可设置 CHROME_PATH 指向可用 Edge 或 Chrome。

```bash
# 可选：复杂任务证据合同（在目标项目中运行；替换 <skill-dir> 为实际 Skill 目录）
node <skill-dir>/scripts/anye-session.mjs init --out .anye-design --mode new
# 填写 intent.json，编码前检查
node <skill-dir>/scripts/anye-session.mjs verify --dir .anye-design --phase intent

# 实际页面体检 / 压测 / 证据截图
node <skill-dir>/scripts/anye-audit.mjs http://localhost:3000 --viewports desktop,mobile --stress --out .anye-design/audit
# 填写 review.json 并关联真实证据
node <skill-dir>/scripts/anye-session.mjs verify --dir .anye-design --phase delivery

# 仓库中的其他工具
node scripts/anye-compare.mjs .anye-audit/v1 .anye-audit/v2 --labels A,B --out .anye-audit/compare.html
node scripts/anye-calibrate.mjs --local-only
node scripts/anye-learn.mjs digest

# 规划盲评试验（不自动生成页面或伪造评估）
node scripts/anye-benchmark.mjs init --out .anye-benchmark --runs 2
node scripts/anye-benchmark.mjs report --dir .anye-benchmark
node --test tests/*.test.mjs
```

证据合同验证完整性，不自动评判视觉；Benchmark 偏好汇总按真实评审记录，空试验不会产生胜率。详见 [验收协议](references/audit/verification-protocol.md)。

[MIT License](LICENSE)


## 独立迁移候选验证（2026-12-28）

[冻结的双任务盲测材料、共享资产与验收方式](evaluation/held-out/README.md)。当前 50 项非浏览器测试与 [CI 全套 53 项含浏览器测试](evaluation/knowledge-studies/CI-RENDER-EVIDENCE.md) 通过；12 份已核验独立任务输入（未运行 Agent）；12 个待生成作品/12 组待比较，真实偏好和绝对质量结论尚未测量。两个 Skill 版本已锁定真实提交并验证运行文件哈希。查看 [准备证据](evaluation/held-out/packet-preparation-evidence.json)。实验工具不作为普通设计工作强制流程。

```sh
node scripts/anye-benchmark.mjs init --tasks evaluation/held-out/tasks.json --out .anye-held-out --runs 2 --variants baseline,v2.1,v2.2-dis
node scripts/anye-qualification.mjs --dir .anye-held-out --candidate v2.2-dis --require-packets
```
