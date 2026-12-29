# Decision router · 问题 → 机制 → 判断

For an existing or new design system, use the [six-system task-to-mechanism router](../research/DESIGN-SYSTEMS.md) if the issue concerns density, color roles, platform/input, workflows, or mature components; keep the selected system coherent. Start from what the work needs, not from these twenty rows. Retrieve a relevant branch/unit or study only if it improves the decision. The rows are a map for discovery, not twenty mandatory checks, not prohibited styles, and not a scoring rubric. Human goal and a stronger alternative may override any pattern. Mechanism-level evidence is not proof of a preferred aesthetic.

| When you observe… | Concept to retrieve | Ask / test the discriminating relationship |
|---|---|---|
| Everything fights for attention; subject vanishes | UI01 hierarchy, figure-ground, task-driven attention | What should a person see first *for this task*? Emphasis can support or distract; compare actual size, not just saturation. |
| Individual gaps look right but grouping feels wrong | UI02 proximity, common region, effective gap | Is more space between different groups than within related content? Include padding, icons, actual ink and neighboring elements; dense comparisons may need different structure. |
| Type feels heavy, cramped/weak, inconsistent across scripts | UI03 optical size, ink bounds, typography | Compare visible glyph size, rhythm and actual reading conditions; equal font sizes/line heights do not imply optical matches. CJK and Latin differ. |
| Corners look jagged or capsules awkward | UI04 curvature continuity, optical geometry, normal offset | Is the issue tangent/curvature at the join, concentric relationship, icon centers or ink clearance? Derive/measure geometry and fit, not arbitrary radius. |
| Graph or image is beautiful but misleading or product cropped | UI05 representation fidelity, visual encoding, focal integrity | Is it the right variable/scale/subject? A diagram can be more accurate than photorealism; a loaded image is not a visible subject. |
| Features apparently work but the real result is unclear | UX01 essential task, task/context model | What's actually delivered, to whom, in what situation, under which constraint? Don't replace user outcome with action completion. |
| User cannot predict what a control changes | UX02 conceptual model, signifier, mapping | Ask a person to predict action/outcome before use; style alone does not afford a valid action. |
| Many steps, mental friction, pointless confirmations | UX03 cognitive/action cost, IA, external memory | Compare real goal and errors/time; progressive disclosure vs direct overview depends on expertise, density and risk. |
| Fake success, lost input, spinner with no resolution | UX04 state, feedback, recovery, async validity | What is authoritative? What can be canceled, retried, undone? Actual failure state and preserved context must work. |
| Audit says good, people still struggle | UX05 usability and inclusiveness | Observe non-leading tasks with representative people; separate technical checks, behavioral outcome and preference. |
| Motion is just decoration or interferes with reading | M01 motion semantics | What change, state, mood or instruction needs time? Compare a static counterpart; if equally useful and more convenient, prefer it. |
| Movement snaps, feels inconsistent or not under control | M02 timing/spacing, velocity continuity | Distinguish position jump, derivative, latency and excessive inertia; springs are one option, direct/instant behavior can be better. |
| Objects turn into unrelated objects; sorting disorientates | M03 object constancy, stable identity | Which item is genuinely the same? Keep stable identity when relevant; don't morph unrelated entities. |
| Animation all fires at once or wastes time | M04 staging, temporal hierarchy, causal order | What depends on what and what should be noticed when? Separate only useful events; busy stagger can be worse than concurrency. |
| People cannot interrupt or turn off dynamic content | M05 responsiveness, interruption, reduced motion | Expose controls/valid completion and test interrupted states. Preserve non-motion information and task. |
| Site looks polished but generic; audience/value unclear | P01 STP, positioning, frame of reference | Who needs this and what alternative or situation is relevant? Product and audience evidence constrain the hypothesis. |
| Headline promises more than the image or data shows | P02 value proposition, claim/proof | What's a claim, source, representation, mechanism, condition? Label concept versus real; avoid fake results or unsupported comparisons. |
| Visual style appears arbitrary, template or AI generic | P03 creative concept, art direction | What idea generates the composition, assets, typography, vocabulary and tempo? Pick a direction, not a palette checklist. |
| Different touchpoints feel unrelated or unnaturally identical | P04 brand identity vs image, core association, flexibility | What identity/meaning must persist as medium and task change? Don't enforce identical layouts or presume users' actual associations. |
| CTA or funnel feels forced; clicks don't prove value | P05 communication objective, next action, evidence | What stage and real next action? Evaluate behavior, understanding, preference and actual results separately. |

## Where to go

- [UI](UI.md), [UX](UX.md), [Motion](MOTION.md), [Promotion](PROMOTION.md), [searchable index](index.json) — short concept explanations, source IDs and prerequisites, with deep-study links.
- [Evidence and limitations](VALIDATION.md) — actual experiments, pending human evaluation and negative evidence; [source ledger](SOURCES.md) for research and citations.
- [Human coach](../co-creation/COACH.md) — introduce a term only when it changes the choice. When asked for visual improvement, lead with the tangible artifact and the most diagnostic difference, not theory length.

## Examples of compact leverage (the model can do better than this)

- 胶囊数值对称却显得歪：先检索 UI04 的 optical alignment / ink clearance，画端部圆心与字形墨迹边界。若是大圆角形状，按实际曲线计算净距而非无条件加 4px；若是方按钮，补偿可能不适用。让用户看同内容两种边距。
- 高密度运营工作台：UI01 + UX01，先分辨用户是找异常还是核对所有数值；前者强调关键异常，后者保留可比较编码。任务变了，视觉权重要变；不是一味增加留白。
- 3D 品牌体验：UI05 + P02，先确定需要观察完整产品/材质证据，还是可交互地检查结构和空间；固定相机的精修图可能比廉价实时 3D 更诚实，真正视角/配置改变才需要模型。参见 [技术选择](../co-creation/tech-vocabulary.md)。选择由人判断，Agent 实施并检验真实画面。
- 连续的状态切换：M02 + UX04。测试快速重复输入，保留对象身份、状态和可恢复性；不要为增加动效而隐藏真正的异步结果。

If nothing here adds value, just do the work well.
