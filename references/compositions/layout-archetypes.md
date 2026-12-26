# 构图原型库（Layout Archetypes — v1.4）

> **核心目的**：AI 布局平庸的根本原因是“缺乏具象的空间构图词汇”，导致万事皆套“居中标题 + 三栏等大图标卡片”。动笔前按场景从下列带精确栅格参数的原型中选定 1 个骨架（禁止自创混乱多轴线）。

---

## 一、Workspace（Operate 模式 — 工具、工作台、SaaS）

### 原型 W1：侧栏导航 + 对象列表 + 详情抽屉（Master-Detail）
- **栅格**：`grid-template-columns: 240px minmax(0, 1fr)`（详情展开时 `240px minmax(360px, 1fr) 420px`）
- **窄屏重排（`< 960px`）**：左侧栏收进顶部抽屉，详情以全屏滑入页呈现，返回保留原滚动位置。
- **适用**：任务/工单/笔记/资产管理、CRM、AI 对话与历史工作台。

### 原型 W2：悬浮顶栏 + 概览条 + 表格/看板主区（Focus Canvas）
- **栅格**：`max-width: 1200px`，顶部 1 行精简操作栏（左标题+状态，右主 CTA 最多 1 个），下方 3–4 枚紧凑关键指标（`grid-template-columns: repeat(auto-fit, minmax(200px, 1fr))`），主体为单列等宽数据表或看板。
- **纪律**：去掉外围窗口假装饰；指标卡不用大花哨圆环图占位。

### 原型 W3：分栏实时编辑 / 预览工作台（Split Studio）
- **栅格**：`grid-template-columns: minmax(320px, 44%) 1fr`（带可拖拽分隔线或窄屏 Tab 切换“编辑 / 预览”）。
- **适用**：配置器、Prompt/文档编辑器、设计工具、代码与结果双屏视图。

---

## 二、Landing（Persuade 模式 — 官网、发布页、产品展示）

### 原型 L1：7:5 非对称首屏（Asymmetric Split Hero）
- **栅格**：`grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 40px; align-items: center;`
- **要点**：左侧放强字阶主标题 + 1 句具体价值 + 1 主 CTA（+ 最多 1 弱次链接），右侧放**真实产品界面主视觉**（不塞抽象几何球或假仪表盘）。

### 原型 L2：主次不等比 Bento 网格（Weighted Bento）
- **栅格**：12 栏网格（`grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 20px;`），主特性占 `7` 栏、次特性占 `5` 栏，下一行交错为 `5` + `7`（或 `4 + 4 + 4` 仅限三项严格等价的能力）。
- **要点**：严守同心圆公式（外卡片 `20px`、内边距 `8px` → 内视觉舞台 `12px`），每张卡只讲 1 件事。

### 原型 L3：硬边明暗交替叙事流（Editorial Contrast Rhythm）
- **结构**：浅色画布章节（`#FFFFFF` / `#F5F5F7`）与深色聚焦章节（`#09090B`）之间以**干净硬边直接切换**（绝不用模糊渐变过渡），每章纵向留白 `padding-block: clamp(64px, 8vw, 120px)`。

### 原型 L4：图文交替能力展开（Alternating Showcase）
- **栅格**：`grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 48px;` 奇偶行互换文字与真实产品图位置；窄屏（`< 760px`）统一恢复“先图后文”或“先标题后图”的单一顺序。

---

## 三、Mobile App（移动端 / 390px 窄屏）

### 原型 M1：顶部大标题 + 分组卡片流 + 底部胶囊悬浮导航（iOS Native Ethos）
- **安全区**：顶部大标题随滚动收起为毛玻璃紧凑顶栏；底部悬浮胶囊导航（`≤ 4` 项，高度 `≥ 52px`，预留 `env(safe-area-inset-bottom)`）。
- **页边距**：固定 `16px` 或 `20px`，单栏垂直流，杜绝窄屏硬塞双列挤压。

### 原型 M2：沉浸头图 + 圆角上滑内容卡（Sheet Detail）
- **结构**：顶部 `16:10` 或 `4:3` 真实媒体画幅，下方圆角内容区自然承接，底部吸底单主操作条（触控高度 `≥ 44px`）。

---

## 四、Docs & Reading（Read 模式 — 文档、知识库）

### 原型 D1：三栏经典阅读架构（Tree + 68ch Prose + Sticky TOC）
- **栅格**：`grid-template-columns: 256px minmax(0, 68ch) 200px; justify-content: center; gap: 40px;`
- **断点**：`< 1200px` 隐藏右侧 TOC 转为文首折叠目录；`< 860px` 左侧树收进顶部菜单按钮，正文保持 `16–20px` 舒适页边距。
