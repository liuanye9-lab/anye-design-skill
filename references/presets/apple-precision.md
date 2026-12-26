# Preset: Apple Precision（Anye 默认美学预设）

> **定位**：Anye Design Skill 的默认视觉与交互语调预设。
> **核心理念**：不照抄某一代系统的死板皮肤，而是提炼 **Apple HIG（含 Liquid Glass 空间时代）** 最恒久的四根支柱——**Clarity（清晰）、Deference（谦逊退让）、Depth（空间层次）、Optical Precision（光学与同心圆精密感）**。
>
> **覆盖规则**：当项目没有指定风格时默认启用本预设；若用户明确要求其他风格（如编辑刊物风、赛博终端风）或项目已有权威 `DESIGN.md`，以项目要求为准，仅保留 `references/core/` 中的通用第一性原理底座。

---

## 1. 审美气质速写（Design North Star）

- **通透克制**：大片干净的冷白/柔黑中性画布衬托内容本身，绝不喧宾夺主。
- **精密触感**：严格遵守同心圆公式、胶囊交互原语、物理接触阴影与微弱镜面高光，每一处细节经得起放大审视。
- **悬浮层次**：内容沉在底层自由流动，导航栏/工具岛/分段控条以克制的半透明玻璃材质悬浮其上。
- **丝滑跟手**：临界阻尼弹簧与瞬时按压反馈，一切过渡干脆、柔和、全程可打断。

---

## 2. 色彩与表面预设（配套 W3C DTCG Token 见 `apple-precision.tokens.json`）

### 浅色模式（Light Mode）
- **Canvas（画布底）**：`#F5F5F7`（微冷浅灰白，用于工作区/分组列表底）或 `#FFFFFF`（用于极简落地页/阅读页）
- **Surface（内容面块）**：`#FFFFFF`（放在 `#F5F5F7` 之上无需粗边框即自然立起）
- **Elevated（浮层/弹窗）**：`rgba(255, 255, 255, 0.82)` + `backdrop-filter: blur(20px) saturate(180%)`
- **墨色四阶**：
  - Primary：`#1D1D1F`（温润深炭，避开刺眼纯黑）
  - Secondary：`#515154`（清晰辅助说明，APCA $|L_c| \ge 70$）
  - Tertiary：`#6E6E73`（元数据/弱提示，APCA $|L_c| \ge 60$）
  - Separator：`rgba(29, 29, 31, 0.09)`（极细发丝分割线）
- **唯一主交互色（Tint）**：`#0071E3`（悬停 `#0077ED`，激活 `#0064C8`，浅底选中面 `rgba(0, 113, 227, 0.10)`）

### 深色模式（Dark Mode — 海拔越高越亮）
- **Canvas（画布底）**：`#09090B`（深邃柔黑，兼顾 OLED 省电与减少纯黑拖影）
- **Surface（内容面块）**：`#161618`（抬升一层变亮）
- **Elevated（浮层/弹窗）**：`rgba(36, 36, 40, 0.78)` + `backdrop-filter: blur(24px) saturate(180%)` + 顶部 `1px` 内高光 `inset 0 1px 0 rgba(255,255,255,0.10)`
- **墨色四阶**：
  - Primary：`#F5F5F7`
  - Secondary：`#BEBEC6`（确保在抬升面 `#202024` 上仍稳定通过 APCA $|L_c| \ge 60$）
  - Tertiary：`#A6A6AE`
  - Separator：`rgba(255, 255, 255, 0.11)`
- **暗色主交互色（Tint）**：`#2997FF`（较浅色模式微提明度、微敛色度，保障暗底 APCA 对比度）

### 语义状态色（必配图标或文字，绝不单靠颜色）
- Success：浅 `#15803D` / 暗 `#30D158`
- Warning：浅 `#B45309` / 暗 `#FFD60A`
- Danger：浅 `#C92A2A` / 暗 `#FF453A`

---

## 3. 排版与几何参数

### 字体栈（零加载闪烁的系统原生光学优解）
```css
--font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text",
             "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
--font-mono: "SF Mono", ui-monospace, Menlo, Monaco, "Cascadia Mono", Consolas, monospace;
```
- 品牌展示页如需更具辨识度的西文标题，可引入 `Plus Jakarta Sans` / `Instrument Sans` 等精调无衬线，正文仍保持极简高可读性。

### 几何与同心圆基准
- **主容器 / 卡片圆角**：`20px`（`padding: 20px` 时内嵌次级卡片用 `12px`；`padding: 8px` 时内嵌媒体/按钮用 `12px`）
- **标准输入框 / 中等控件**：`12px`
- **主按钮 / 分段控条 / 悬浮导航岛 / 徽章**：**Capsule（`9999px`）**
- **双层物理投影（Light Mode）**：
  - 静息卡片：`0 1px 2px rgba(0, 0, 0, 0.04), 0 4px 16px rgba(0, 0, 0, 0.04)`
  - 悬浮弹层：`0 2px 6px rgba(0, 0, 0, 0.06), 0 18px 48px rgba(0, 0, 0, 0.12)`

---

## 4. Liquid Glass 悬浮控制层范式

仅用于**顶部导航栏、底部 Tab 岛、分段控制器、命令面板与下拉菜单**：
```css
.anye-glass-control {
  background: var(--surface-glass);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid var(--border-glass);
  box-shadow: inset 0 1px 0 var(--highlight-glass), var(--shadow-elevated);
}

@media (prefers-reduced-transparency: reduce) {
  .anye-glass-control {
    background: var(--surface-solid-elevated);
    backdrop-filter: none;
  }
}
```

---

## 5. Apple 弹簧与微交互预设

- **默认 CSS 拟弹簧曲线（急出缓停）**：`cubic-bezier(0.22, 1, 0.36, 1)`
- **轻量反馈时长**：按压 `100ms`（`scale(0.97)`）、悬停 `150ms`、弹层入场 `220ms`（从 `scale(0.96) translateY(4px)` 起步）、退场 `150ms`。
- **JS / Motion 库弹簧参数**：
  - 交互反馈（Snappy，零多余回弹）：`stiffness: 420, damping: 34, mass: 1`
  - 面板形变（Smooth，温润空间感）：`stiffness: 280, damping: 30, mass: 1`
