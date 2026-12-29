# Product narrative, visual hierarchy and information density

The first design decision is editing. A user's attention is limited; good design makes meaning apparent before asking for effort. "Minimal" is not the objective; deliberate expression is. A powerful narrative can be dense when users need evidence or comparison.

## 1. Design from a product's specific idea

Define:
- **What this scene is for:** what does the person need to know, decide, feel or do?
- **What is concrete:** product object, claim, evidence, task, example, data, or real content.
- **What should be first:** choose a visual anchor that *carries* the important idea, rather than a generic big headline. Claim and proof are distinct.
- **What is supporting:** explanatory copy, metadata, controls, alternate paths. Keep them discoverable and legible without giving them equivalent visual weight.
- **What should be absent:** duplicated titles, arbitrary numbers/eyebrows, badges without information, icons without function, filler explanations, repeated marketing claims; do not delete instructions or data users need.

Order by dependency: context → main idea/action → proof/detail → next decision. For a task workspace, on the other hand, user job → current state/exceptions → action and outcome can be the right order. Don't confuse a landing page with a daily instrument.

Before layout, create a tiny content map for a real screen: content, importance (primary/secondary/utility), role, evidence/asset, intended reading or action order. If a block doesn't change what the user knows or does, remove or merge it. First draft actual wording and assets. Don't let placeholders or component inventory drive layout.

## 2. Rhythm in a high-information scene

Treat density as controlled contrast. A moment of visual focus establishes the topic; dense groups offer detail and comparison; intervals of deliberate whitespace let the meaning change. Repeating identical boxes with identical internal rhythms erases priority; over-sparse giant heroes hide the useful content. Compact, repeated data needs alignment and stable rhythm to scan. Articulate transitions between different semantic groups with selective size, positioning, contrast and interval changes. One primary focal *decision* often helps but multiple comparable objects may need equal priority.

Craft through two scales:
- whole page/scene: silhouette, visual weight distribution, viewpoint, reading sequence, transitions between focal anchors, density, the story told by scrolling or navigation.
- local: text size/ink, spacing, exact crop, baseline, shape, optical icon center, material edges, all meaningful microstates.
Start whole, then local, then whole again. Details should be coherent at both scales. A refined corner cannot make unnecessary cards useful; a good layout with poor craft still feels careless.

Apple's [HIG design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles/) frame simplicity as necessary content and deliberate detail; [design foundations WWDC25](https://developer.apple.com/videos/play/wwdc2025/359/) explains creating visual anchors and guiding attention by hierarchy. [Apple case study](apple-study.md) separates public platform guidance and observed narrative from our deductions. Use other high-quality sources according to domain, including editorial design, transportation maps, industrial design, enterprise tooling and information graphics. No single brand is the source of truth.

## 3. Art direction: coherence with character

A product needs a coherent expressive idea rooted in its actual content, culture and use, not merely a visual trend. Translate user value into a design proposition ("make the relationships in contested evidence easy to see"), then a concrete composition/imagery/interaction concept. Derive type personality, density, color, geometry, materials and motion as a family rather than a collection of effects. A design is not distinctive because it uses a serif, dark mode, gradients, white glass or dramatically large heading. Distinction requires a product-specific idea or useful representation, plus careful execution.

For consequential unresolved art direction, explore genuinely different visual compositions when a comparison will improve the decision. For a settled direction, act; do not force a fixed number of variants. Use actual content and neutral sketches to expose the difference, then choose the option that makes the user outcome and personality more clear. Preserve meaningful constraints. Do not average them or pick a copied layout. When the visual decision is consequential and unknown, ask the owner for direction and show visual options; avoid claiming human aesthetic authority without it.

## 4. Quality test

At the first screenshot ask what this particular product is, what matters, and what the next action/idea is. Inspect a narrow screen; make sure narrative order and utility survive; preserve essential information under density/long text. Ask what visual element would lose value if removed. Use the actual image, not DOM metrics, to check flow and detail. A user can reject a visually clean UI despite fully successful interactions; treat the rejection as important evidence and redesign the organizing idea if it failed. Never report a design preference as established without comparison or feedback.
