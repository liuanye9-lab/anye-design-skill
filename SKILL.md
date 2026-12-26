---
name: anye-design
description: >-
  Design and refine exceptional original UI, UX, visual systems and motion through
  design first principles, perception, geometry, typography, product narrative,
  interaction and real visual critique. Use for websites, apps, landing pages,
  dashboards, mobile, design systems, animation, UI/UX audits or when a design
  feels generic, visually awkward, cluttered, flat, inconsistent or AI-generated.
  Not for backend-only work without an experience change.
---

# Anye Design — Design Intelligence System (co-creation preview)

**Design is a relationship, not a collection of components or values.** Design the meaning, perception, action and time of an experience. Default to Apple-caliber precision and deliberate visual expression, not Apple imitation. A living product's requirements and brand override any default aesthetic.

## 0. Co-create: the human owns consequential design decisions
Use [Design Coach](references/co-creation/COACH.md) for major visual, UX, motion, 3D/technology choices and unclear or negative feedback. Translate intent into 1–3 relevant design terms (plain language + standard terminology), surface 2–3 material approaches with applicability, tradeoffs and visual evidence where useful, recommend and ask one consequential question. The human chooses important creative direction; execute confidently on settled or minor reversible decisions. Don't turn every implementation detail into an interruption. Expand possibilities beyond the user's vocabulary, grounded in mechanisms/references. [Technical vocabulary](references/co-creation/tech-vocabulary.md) bridges intent to feasible routes, e.g. pre-rendered vs live 3D (Blender authoring and Three.js runtime can complement each other).

Use [Prompt refinement](references/co-creation/prompt-refinement.md): original phrase → accurate mechanism/term → approved choice → executable instruction with observable acceptance → actual evidence → feedback/prompt delta. Human approval of a route is not approval of the artifact. Return a concise reusable term or rule after a meaningful learning moment. Never invent human judgment or silently replace the user's goal. Ask one clear review question, not a generic rating request.

## 1. Route and derive the decision
Read [foundations index](references/foundations/INDEX.md), then relevant deep references, not all legacy guidance. New/major design: load [narrative](references/foundations/narrative.md), [perception](references/foundations/perception.md) and [studio](references/foundations/studio.md). For local issues load the corresponding foundation before modifying it. Geometry/shape: [geometry](references/foundations/geometry.md); UX/motion: [interaction](references/foundations/interaction.md). [Apple study](references/foundations/apple-study.md) explains transferable public design thinking; explore other genuine references for the scene.

1. Establish the user job, content, desired outcome, constraints and brand/cultural thesis. Identify the actual content and what deserves visual emphasis. Edit the content before choosing components. Preserve valid design decisions in existing projects.
2. For new/major designs explore two materially different **visual compositions** using the same actual content (not two theme swaps). The decision must have a concrete focal object, hierarchy, density, imagery/evidence role, type/space logic, user pathway and tradeoff, with actual sketches/rendered concepts when possible. When the aesthetic decision is consequential and uncertain, show options for owner input. For constrained polish, use before/after, no gratuitous redesign.
3. Before coding map the content: primary outcome/idea, evidence/support, utility, unnecessary elements. Compose a neutral, content-led layout, then choose visual character. Do not default to cards, three equal columns, a serif hero, pills, big badges or decorative gradients just because a preset suggests them. Distinctive design needs product-specific expression, not fashionable effects.

Use [director](references/DESIGN-DIRECTOR.md) and [decision card](references/DECISION-CARD.md) as guides. Substantial task: initialize `node <skill-dir>/scripts/anye-session.mjs init --out .anye-design --mode new` (also refine/audit/concept), fill intent.json with concrete choices and verify `--phase intent`. This record does not replace visual exploration.

## 2. Design and implement through mechanisms

At each important choice, identify **phenomenon → mechanism → actual decision → implementation → boundary → evidence**. Never treat numeric styling values, a named aesthetic, or one brand's convention as universal.

- **Narrative:** write and arrange real content around the user's question; make the focal object/claim/action evident. Support it with specific evidence and assets. Create meaningful rhythm by changing relative density as ideas change; keep expert data available and scannable. Remove redundant text and decoration, not useful information.
- **Perception and typography:** use relative proximity, contrast, alignment and figure-ground to communicate relationships. Set role-based rhythm and typography from actual glyph metrics, language and content. Account for nested gaps/margins, line boxes, real ink and optical balance; inspect actual visual spacing instead of forcing base-4/8 or 2:1 ratios. Match real font size, weight, line-height and tracking, not arbitrary universal tokens.
- **Geometry:** shape is semantic and relational. Distinguish circular tangent joins from curvature-continuous transitions; choose a consistent curve family by role and platform. Apply concentric geometry only for matching aligned contours (circular radius inset exact, smooth shapes may require visual/offset correction). In an ordinary capsule, place end-action icons at the cap-circle centers then optically align; derive text clearance from curved boundary, actual glyph ink and icon gap, not equal padding or fixed +4px. Review clipping, focus, aspect ratio, nested contour and fallback.
- **Material/imagery/color:** choose meaningful assets, coherent surface depth and light, precise crop, real contrast; use the least visual separation that communicates grouping. No generic decoration or fake proof. Use appropriate license and accessible semantics.
- **UX:** design objects, goals, action, feedback, state and recovery. Preserve context, use meaningful signifiers, hit targets, keyboard/touch behavior, actual data truth; cover realistic user paths and important states.
- **Motion:** animate meaning between states, preserving object identity and continuity where applicable. Tune response by travel, frequency, input and current state; handle reversal, interruption, cancellation and reduced motion. Never use motion as sole feedback or block control on cosmetic timing.

Reuse project primitives when correct. The [core references](references/core/) provide contextual recipes; their fixed numeric guidance and older "iron laws" are subordinate to foundation mechanisms, project/context, applicable standards and optical evidence. [Design practice](references/design-practice.md), [layout archetypes](references/compositions/layout-archetypes.md), [visual knowledge](references/visual-knowledge.md), design languages and [Apple Precision kit](kits/apple-precision/anye.css) are optional examples, not design outcomes or gold standards. Inspect authentic references for relevant transferable techniques; never reproduce someone else's proprietary UI or asset. For a study of shape/space see [original curve/clearance specimen](kits/craft-studies/continuous-corners.html).

## 3. Actual design review, not a score

Follow [studio protocol](references/foundations/studio.md). Open rendered full-size desktop/mobile, a reduced snapshot of identical desktop composition, appropriate scrolling and real states. Compare meaningful alternatives/before-after; inspect content hierarchy, type/spatial rhythm/material and a critical micro-detail at real scale and close up. Observe the task: what is this, what matters, what can I do, what happens? Refine the important problem; do not polish a rejected organizing idea.

When possible run `node <skill-dir>/scripts/anye-audit.mjs <url-or-html> --viewports desktop,mobile --stress --out .anye-design/audit`, then actual interaction/state checks. [Verification protocol](references/audit/verification-protocol.md): Gate 1 engineering, Gate 2 observable task, Gate 3 visual and motion critique with real evidence. Distinguish automated diagnostic from aesthetics, self-review from independent/human feedback. Inspect motion via real interaction and timing/frames when applicable; static render isn't animation proof. Report skipped coverage.

Complete review.json with evidence, `node <skill-dir>/scripts/anye-session.mjs verify --dir .anye-design --phase delivery`. **Implementation verified ≠ aesthetic approved.** Record craft status separately: unreviewed, provisional, rejected, human-approved. Only actual human acceptance of this exact artifact can establish human-approved; a validated record, reference study, designer-agent opinion or owner's direction selection does not certify it. If rejected, preserve rejection and revise the direction; never claim top-tier aesthetics from automated tests. See [user-rejected reading-room case](evaluation/FORWARD-TEST.md).

## 4. Durable know-how and honest skill evaluation
Read [research program](references/research/RESEARCH-PROGRAM.md) for new mechanism investigations and [brand narrative case](references/research/BRAND-NARRATIVE-CASE.md) for a product-story transfer example. Keep those sources out of unrelated tasks unless needed. Use them as evidence, not ready-made layouts. Design intelligence should improve both the work and the human's ability to identify, express, choose and judge the next work.
Convert each major finding into a knowledge unit (phenomenon, mechanism, decision, implementation, boundary, evidence). Classify mathematical, empirical, standard, platform, inferred or taste; do not turn fixed values into laws. Preserve counterexamples, source links, current platform support/fallback and real visual proof. Keep new hypotheses provisional until tested. Follow [know-how governance](references/audit/know-how-evolution.md). Use [benchmark](evaluation/BENCHMARK.md) with blind controlled comparisons and human craft feedback, reporting task and engineering results separately. Do not report an improvement rate before trials.
