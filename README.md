# Anye Design Skill · 2.0 Preview

**Design Harness：以产品意图驱动 UI / UX / Motion，实现有辨识度的视觉、可用的体验、真实的质量验证。**

v1.4 擅长工程防错；2.0 将设计决策、视觉表达、任务体验、动效语义与评估闭环串联起来。健康分代表自动检测结果，不代表审美质量。2.0 是可测试的候选版，尚未完成跨模型/真实项目的盲评 Benchmark，不宣称已经提升设计胜率。

## 设计工作流

1. **Define**：明确用户、任务结果、品牌内核、内容与约束。
2. **Explore**：新设计对比至少两个实质不同的视觉/交互方向；局部优化保留有效设计。
3. **Implement**：以项目设计系统为先；从 Precision、Editorial、Technical、Industrial 等语言中有理由地选择、组合。Apple Precision 仍可用，不再是默认皮肤。
4. **Verify**：自动工程检查 + 实际任务路径 + 真实截图/独立审美评审。
5. **Learn**：把反馈提炼成有证据、适用条件和反例的知识，品味与不变量分离。

## 文件入口

- [SKILL.md](SKILL.md)：跨 Agent 轻量任务路由。
- [Design Director](references/DESIGN-DIRECTOR.md)：设计决策与视觉方向。
- [Decision Card](references/DECISION-CARD.md)：L1 工程红线、L2 经验规则、L3 风格偏好。
- [Design Languages](references/design-languages.md)、[UI/UX/Motion Practice](references/design-practice.md)。
- [Visual Knowledge](references/visual-knowledge.md) 与 [原创可运行样本图谱](kits/visual-patterns/atlas.html)（[真实全页渲染预览](kits/visual-patterns/atlas-preview.png)）。
- 既有 `references/core/`, `profiles/`, `kits/apple-precision/`, `kits/fonts/`, `know-how/` 均保留。
- [Benchmark](evaluation/BENCHMARK.md) 与六个固定场景 [tasks.json](evaluation/tasks.json)；[一次真实前向试验及证据](evaluation/FORWARD-TEST.md)。

## 使用

Antigravity 可放入用户或项目的 skills 目录；Claude Code / Codex 等支持 Agent Skills 的环境可从仓库安装（具体位置按宿主实现）：

```bash
npx skills add liuanye9-lab/anye-design-skill --skill anye-design
```

Node.js 22+，本机 Chrome/Chromium/Edge 可运行零依赖工具。Windows 若默认浏览器启动失败，可设置 CHROME_PATH 指向可用 Edge 或 Chrome。

```bash
# 任务证据合同（在目标项目中运行；替换 <skill-dir> 为实际 Skill 目录）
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
