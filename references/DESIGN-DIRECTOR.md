# Design Director — decide before drawing

Use this decision aid for substantial UI work when the [Design Coach / Double Diamond](co-creation/COACH.md) identifies a consequential unresolved direction. It is not a separate approval gate, a request for a long strategy document, or a mandatory checklist. A short intent is sufficient when the decision is clear.

## 1. Establish what's at stake

- **User & job:** who is using the interface, in what moment, what change do they need?
- **Outcome:** what can they see/do successfully at the end? How will they tell?
- **Content:** what actual evidence, narrative, data or objects deserve the most visual space? Which words or decorative elements can disappear?
- **Context:** screen, density, frequency, urgency, trust/risk, existing brand/system, device, language, resources.
- **Brand signals:** three grounded qualities and two explicit anti-goals. For an established product derive these from its current design, user direction or branding rather than generic "premium".
- **Constraints:** accessibility, task discoverability, existing stack, data truth, integration, performance; identify where a design choice may conflict.

Ask a question only when uncertainty would materially change design or workflow. When the brief is sufficient, state assumptions and proceed.

## 2. Explore real alternatives when the direction is uncertain

When a different organizing idea could materially improve a new or major redesign, compare meaningful options; otherwise preserve the chosen direction and proceed.
- One option may emphasize a single immersive hero or editorial narrative; another may emphasize information structure, interaction, or a compact workspace.
- Make each alternative concrete: one-sentence visual thesis, section/region order, first viewport focal point, visual treatment, user pathway.
- Use actual content in visual sketches, references or small prototypes when useful for materially new art direction; compare at equivalent fidelity. If only a concept is requested, stop at a purposeful visual comparison.
- Evaluate each against user outcome, brand fit, distinctive character, cognitive effort, feasibility and constraints.
- Choose one. Record the tradeoff and a preserve list. Do not average incompatible ideas.

For polish: inspect existing hierarchy and actual friction, identify what is already working, change only what advances the goal. Do not impose a new design system by default.

## 3. Make decisions usable by a builder

Select a design language by choosing axes, not a preset name. Use a project-level design system first. To start from scratch:
- Visual thesis in one sentence. Example: "A quiet editorial reading room, where argument and evidence occupy the main column and tools recede."
- Primary focal point (a specific object/action/content, not "hero section"); secondary reading order.
- Layout rationale and constraints for desktop/mobile, including behavior rather than only breakpoints.
- Content strategy: real data or precise labeled demo data, actual headings, imagery role; one special visual idea that explains the domain.
- Visual grammar: type roles, semantic color roles, surfaces, spacing rhythm, shapes, icon role. Use only the tokens the content requires.
- Interaction intent: primary journey, status/recovery, motion mapping and reduced-motion fallback.
- Testable success: e.g. "Find the blocked task, open evidence, and assign responsibility without losing the issue list." Distinguish target from measured result.

## 4. Reference selection and synthesis

Read the [visual knowledge](visual-knowledge.md) index. Select 1–3 relevant cases, inspect a real visual when possible, and translate them into decisions. A reference is not a style to copy. For each, record: observable detail → why it fits the job → application → what not to borrow. If a reference has not been inspected, explicitly label it inspiration not evidence.

Prefer existing authentic product screenshots, local previews, real photography/illustration with an appropriate license. If nothing reliable is available, create original schematic or content-driven mockups. Never make false claims, invent evidence, or reproduce a third-party product/interface exactly.

## 5. Deliverable

Use a compact project-specific decision note as input to implementation and review. The optional legacy evidence session's intent.json can be used for complex multi-option comparisons; its stricter schema is not a required workflow for all tasks. Record unresolved assumptions and follow up on them only where they change the experience. A complete intent is necessary, not proof of a good idea. Add the actual visual priority map and relevant craft decisions (mechanism, actual implementation, boundary, observable check). Do not turn the template into a generic page or fill it instead of designing. Record owner feedback explicitly.
