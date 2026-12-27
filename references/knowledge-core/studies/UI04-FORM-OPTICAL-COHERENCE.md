# UI04 · 形态、几何与光学一致性 Form, geometry & optical coherence

状态：**explained；曲率与胶囊几何原实验有实屏证据，新嵌套关系有数学/实际浏览器证据；审美及独立作品迁移尚未验收。** 本研究深化既有 [geometry](../../foundations/geometry.md)，不重复建设一套形状规范。[早期曲率/胶囊教具](../../../kits/craft-studies/continuous-corners.html) · [新嵌套曲线实验](../../../kits/craft-studies/nested-contours.html) · [复现](../../../evaluation/knowledge-studies/UI04/README.md)

## 从目的到几何

形态是物体和层级边界的表达。人先读到轮廓、边缘、相互归属及对象身份，再认识具体功能；在精度要求高的视觉中，轮廓的突变、厚薄和不一致会暴露制作手法。但形式必须服务内容、交互及品牌意图，不是“圆的越多越好”。

| 知识 | 解什么问题 | 为什么 | 何时不适用 |
|---|---|---|---|
| G0/G1/G2 / geometric continuity | 轮廓接上了但出现硬拐弯 | 分别关注位置、切向与曲率的接续；普通圆弧与直线可 G1 而非 G2 | 真正的圆、硬质工业形态、矩形网格、微小部件可能不需要平滑过渡；G2 不证明美感 |
| Concentricity / nested contour | 容器内外的角、边界厚薄和距离不协调 | 圆弧共享圆心且半径差为 p 时，法向净距恰为 p | 不等距、不同角色、自由曲线、不同形态家族不可直接套 R−p；新形态可独立设计 |
| Normal offset / local regularity | 缩小连续圆角后局部厚薄仍不一致 | 同形缩放不是沿曲线法线移动，偏移量过大可出现折返/奇异 | 大曲率自由轮廓需要专用算法与全局验证；可采用独立形状而非强制精确 offset |
| Optical geometry / capsule clearance | 图标中心、文字实际净距和布局预算冲突 | 端圆圆心和墨迹所在高度共同决定边界；几何 bbox 只是代理，视觉重心需要观察 | 图标属于文字而非独立端部动作时应保持语义分组；圆形/多行/非圆胶囊须重算 |

S32 从 [MIT Hyperbook 的 Bézier 曲线几何连续性](https://web.mit.edu/hyperbook/Patrikalakis-Maekawa-Cho/node13.html) 与 [offset curve singularities](https://web.mit.edu/hyperbook/Patrikalakis-Maekawa-Cho/node220.html) 理解 Gk 与更严格的参数 Ck 区别及偏移奇异性。理论来源并不保证某个 UI 轮廓在人眼下被普遍偏好。

## Apple：不是一个圆角 token，而是物体的空间关系

S33 [WWDC25 新设计系统](https://developer.apple.com/videos/play/wwdc2025/356/) 实际演讲文字说明固定圆角、胶囊、通过容器 padding 推算的同心形态和 fallback；它还强调在某些几何布局进行细微的光学偏移，以及组件独立使用时的形态。关键可迁移知识是**内在关系与上下文适配**：同一对象在卡片、窗口边缘、独立使用时不必共享完全相同的参数，但应保持可理解的关系与身份。

S34 [Figma corner smoothing 官方说明](https://help.figma.com/hc/en-us/articles/360050986854-Adjust-corner-radius-and-smoothing) 区分 radius 与 smoothing 的参数。S35 [MDN corner-shape](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/corner-shape) 明确此属性依赖 border-radius，且仍为有限可用性；[SwiftUI Rect shape](https://developer.apple.com/documentation/swiftui/shape/rect%28cornersize%3Astyle%3A%29) 的默认样式是 continuous。不同平台的命名或滑块并不是曲线 G2、Apple 私有曲线或相同视觉体积的数学证明。原先关于 CSS 平台兼容的泛化需要实际 feature detection、不同浏览器与 fallback。

**优秀案例的迁移：**嵌套的图像边界随容器形态与实际内距变化；不同角色并非全部胶囊化。产品品牌网站可保留工业产品的尖角/硬边语言，复杂工具可使用直角分隔，让符合意图的关系比圆角数量重要。真实产品建模的倒角又有光照、材质与制造意义，不应把 UI 圆角路径简单挪给 3D。

## 更深入的定量反例：连续曲线的嵌套

原始 G2 曲线采用镜像双三次 Bézier（详见 geometry）。把归一化路径 B(t) 按 extent e 缩放为 r(t)，内轮廓直接减 e 的一种朴素方式是 q(t)=p·(1,1)+(e−p)·B(t)。而真实法向位移是 r(t)+p·n(t)，其中 n 是向内单位法线。两者通常不同。

沿弧长参数 s 对 r+p·n 求导得 (1−pκ)T（此处取向内法向与正曲率符号约定）。当 1−pκ 过零，局部偏移的正则性失效。即使采样中始终为正也不能证明无全局自交。原理用于判断何时需要真实 offset、布尔运算或独立形态，不是通用 SVG 偏移引擎。

实际 Node 采样每段 120 小区间，e=40，原创曲线：
| p | 同形缩小与法向偏移对应采样点的最大差 | 同形缩小点的法向投影范围 | 最小 1−pκ（采样） |
|---:|---:|---:|---:|
| 5 | 1.101 | 5–5.515 | 0.807 |
| 10 | 2.202 | 10–11.031 | 0.614 |
| 20 | 4.404 | 20–22.062 | 0.227 |
| 39 | 8.588 | 39–43.020 | −0.507 |

这组数据来自实际 [contour-offset.mjs](../../../scripts/lib/contour-offset.mjs) 的原始曲线模型，不是苹果实现。对应参数点差并非两曲线之间最短距离，不把它误读成边缘实际最小厚度。新教具能调节 e、p 并观察曲线；真实 Edge 桌面及 390px iframe 的 DOM 控制交互确实复现默认和失效样本。

## 胶囊补偿进一步包含内容预算

水平圆胶囊 H=40，墨迹 top=-12、bottom=12，目标水平间隔16，端部退缩20−sqrt(20²−12²)=4，基准左右 clearance inset=20。如果左端独立图标的宽20、中心 x=20、与文字 gap=8，文字需要从 max(20,20+10+8)=38 开始，而不是重复累加20和图标槽。文字墨迹宽70，则最低容器宽128（右侧保留20）。容器160时可用102；改成100时不够，必须改变内容、尺寸、槽或形态。真实墨迹、图标垂直高度、hit area、RTL 与动态字体需再次核对。

## 共创和迁移判断

当人说“圆角过渡不好看”，先分辨 G1/G2、形态家族、视觉体积、内外边缘净距、墨迹和光学重心等具体问题。可给 2 种适合当前语义和媒介的路径，按需用原始工具验证。若用户想做硬质工业、技术数据界面或非球形产品，说明圆角的代价及替代形式；让人最终判断。
**提示词候选：**从物体的角色、曲线连续性、可见边界与实际内容推导形态，保持有意义的系统关系；不要强制同一半径、4px 补偿或 squircle。
