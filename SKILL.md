---
name: anye-design
description: >-
  Design and improve distinctive, usable UI, UX, visual systems and interaction motion;
  turn a product brief into a design direction, real implementation and evidence-based
  review. Use for new or redesigned websites, apps, landing pages, dashboards, mobile
  interfaces, design systems, visual polish, animation and UI/UX audits. Also use
  when a user says a design feels generic, inconsistent, crowded, flat or unresponsive.
  Not for backend-only work or copy changes that do not affect the experience.
---

# Anye Design · Design Harness 2.0

Design the **experience and its intent**, then pixels. A technically healthy UI is a necessary condition, not evidence of exceptional design. Never equate a Health Score or a low count of design tokens with beauty.

## Route the work

Read [director](references/DESIGN-DIRECTOR.md) before making substantive design decisions. Read [decision card](references/DECISION-CARD.md) and [design languages](references/design-languages.md) before implementation. Load only the relevant UI/UX/Motion material in [practice guide](references/design-practice.md), and select 1–3 matching cases from [visual knowledge](references/visual-knowledge.md). Consult project DESIGN.md and actual existing UI first; user intent and existing design system take precedence over any preset.

| Request | Route | Required evidence |
|---|---|---|
| Explore direction / concept | Define → compare → recommend | Intent, distinct concepts, tradeoffs; no claim of implementation |
| New UI or substantial redesign | Define → compare → implement → verify → refine | Intent, real rendered UI, user journey, evidence-based review |
| Targeted polish | Observe → locate issue → propose → implement → verify | Before/after, preserved design decisions, relevant checks |
| Audit only | Observe → evaluate → prioritize | Actual evidence, scope/limitations, no unrequested edits |
| New design feedback | Repair current issue → learn | Case, evidence and scope; keep taste separate from general principle |

## 1. Define the design intent before coding

For a substantial task, initialize a local session:
`node <skill-dir>/scripts/anye-session.mjs init --out .anye-design --mode new`
Use `refine`, `audit` or `concept` for the other routes. Fill the resulting intent.json with real project facts, not generic adjectives. Validate the intent:
`node <skill-dir>/scripts/anye-session.mjs verify --dir .anye-design --phase intent`.

Establish the user, primary outcome, use context, brand/personality, constraints, and what success looks like. For new or major redesigns, compare at least two materially different directions (composition, content hierarchy, visual voice, or interaction model—not simply color swaps). Choose against the brief, state sacrifices, identify a recognizable visual idea. Fix that direction in the intent. For constrained or incremental work, preserve the existing direction and explain the local change instead of gratuitously redesigning.

Use a real reference only for a transferable design principle (never reproduce an unrelated proprietary UI). If available, inspect relevant screenshots/working examples before deriving ideas. If visual references are unavailable, say so; use original concept sketches and the local pattern atlas.

## 2. Build the design, not a preset

Choose composition from the task and content. Use [layout archetypes](references/compositions/layout-archetypes.md) as options, not mandatory skeletons. Prefer the project's functional component primitives and tokens. When no system exists, define a small role-based palette, type scale, spacing, shape, surface and motion system from the chosen direction; [Apple Precision kit](kits/apple-precision/anye.css) is only one optional implementation, not the default aesthetic.

- **UI:** create a meaningful first impression, reading order and focal point; actual content and imagery should earn their place. Avoid filler, fake statistics, generic AI ornament and repetitive equal-weight structures.
- **UX:** walk the primary journey end to end; account for error/recovery, loading, empty, input, success and keyboard/touch as applicable. Do not add inert controls or pretend an unavailable backend action succeeds.
- **Motion:** use continuity, causal feedback and attention to communicate state transitions. Define start/end states, interruption, reduced-motion behavior. Do not add animation just to decorate.

Use [design practice](references/design-practice.md) and load only relevant core skills: [space](references/core/01-ui-space-geometry.md), [color/material](references/core/02-ui-color-materials.md), [type](references/core/03-ui-typography-optics.md), [UX states](references/core/04-ux-cognition-states.md), [motion](references/core/05-motion-physics-energy.md), [imagery/icons](references/core/06-imagery-and-icon-system.md). The legacy core/profiles are contextual detail, not a mandate to reproduce Apple style. Follow L1 hard limits. Treat L2 guidance as hypotheses and L3 preferences as choices, document any necessary tradeoff. Reuse existing code where sound.

## 3. Review from real evidence, then improve

Run the relevant test for runnable web output (when local Node 22+ and a browser exist):
`node <skill-dir>/scripts/anye-audit.mjs <url-or-html> --viewports desktop,mobile --stress --out .anye-design/audit`.
Open the actual screenshots: desktop, mobile and genuine desktop squint; review full-page/important states as needed. Re-run after fixes. Never treat skipped checks, clean DOM, a rendered mockup, or no captured animation as proof of user-task completion.

Follow [verification protocol](references/audit/verification-protocol.md) and [pairwise review](references/audit/pairwise-review.md):
- Gate 1: block actual engineering defects; report coverage and stress failures separately.
- Gate 2: verify observable task completion and relevant states (or label untested).
- Gate 3: assess fit, hierarchy, visual character, functional clarity and motion intent; compare meaningful alternatives or before/after without reference to the author's score. Independent reviewer preferred; disclose self-review. Keep 1–2 strengths and fix the highest-impact weaknesses. Do not force aesthetic changes for their own sake.

Complete .anye-design/review.json with actual supporting files. Run:
`node <skill-dir>/scripts/anye-session.mjs verify --dir .anye-design --phase delivery`.
A valid record is not an aesthetic score. If tools, live interaction or references are unavailable, record explicit coverage gaps and report the work as unverified/partial, not shipped.

## 4. Learn and measure

For feedback, read [know-how governance](references/audit/know-how-evolution.md); use the existing learn CLI after fixing the current experience. Record observations with before/after evidence, applicability and counterexample; classify as hard invariant, contextual heuristic, or personal taste. Two repeats nominate a candidate, not a universal law.

To measure whether the skill itself improves results, use [benchmark tasks and review protocol](evaluation/BENCHMARK.md). Compare blinded outputs from no skill, v1.4 and v2.0 with the same brief/model/budget. Keep engineering pass rates separate from human/visual preference, task completion and implementation cost. Do not report a win rate before the trials are run.
