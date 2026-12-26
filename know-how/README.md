# Anye Design Know-How 沉淀库（自动进化飞轮）

> **为什么需要 `know-how/`？**
> 通用第一性原理（`references/core/`）守住跨端共性下限；而在真实项目中当你指出“这里不好看 / 别扭 / 生硬”时，Agent 会自动通过 **`scripts/anye-learn.mjs`** 做第一性原理深挖、沉淀为 `KH-xxx` 条目并更新极精简的 **`DIGEST.md`**，让下一次设计自动避坑、越用越懂你。

---

## 自动进化飞轮（Zero-Friction Self-Evolution）

```text
用户指出“这里不好” / 验收暴露新坑
       ↓
Agent 先修复当前界面 → 自动运行 5-Why 第一性原理提炼（准入三问防噪音）
       ↓
node scripts/anye-learn.mjs search "<关键词>"（查重）
   ├── 全新根因 → add --file <json> --sync（写 KH-xxx.md + 更新 DIGEST.md / index.json / README + 镜像同步源码仓）
   └── 同类复现 → reinforce KH-xxx --note "..." --sync（复现次数 +1）
       ↓
复现 ≥ 2 次（status 自动标为 ready-for-promotion）？
   ├── 定性规律 → 升级合并进 references/core/ 或 profiles/
   └── 可量化红线 → 固化为 scripts/anye-audit.mjs 新一条 Gate 1 自动拦截规则
```

---

## 常用 CLI 命令

```bash
# 查重已有 Know-How
node scripts/anye-learn.mjs search "深色 阴影 对比"

# 查看开工速读摘要（AI 每次设计前自动加载）
node scripts/anye-learn.mjs digest

# 写入一条新 Know-How 并自动镜像同步到双端（加 --push 可直接推 GitHub）
node scripts/anye-learn.mjs add --file insight.json --sync

# 强化一条已复现的 Know-How（满 ×2 自动提示升级）
node scripts/anye-learn.mjs reinforce KH-002 --note "移动端弹窗再次踩坑" --sync
```

> 完整提炼与准入协议见 [`references/audit/know-how-evolution.md`](../references/audit/know-how-evolution.md)。

---

## 当前索引（由 `anye-learn.mjs` 自动维护）

<!-- AUTO-GENERATED-INDEX:START -->
| ID | 标题 | 关联 `BC` | 元公理 | 复现 | 状态 |
| --- | --- | --- | --- | :---: | --- |
| [KH-001](./entries/KH-001-optical-spacing-and-cjk-rhythm.md) | 真实光学净距、双层叠距陷阱与中英混排节奏 | BC-01, BC-05 | 光学与感知公理 | ×2 | 已升级至 Core/Gate1 |
<!-- AUTO-GENERATED-INDEX:END -->
