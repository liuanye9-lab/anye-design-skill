# Design languages — choose a grammar, not a skin

Use the intended audience, outcome, brand and content to choose axes. Each language is a starting point, not a finished template. Real project design systems override all examples.

| Axis | Precision | Editorial | Technical | Industrial |
|---|---|---|---|---|
| Typical intent | clarity, material precision, consumer tools | reading, reputation, narrative, cultural voice | complex systems, live work, expert control | dependable operations, reporting, transactions |
| Composition | precise visual relationship, clean grouping, purposeful focus | asymmetry, readable measure, narrative rhythm | structured canvas, objects and inspectable details | compact hierarchy, aligned tables, actionable exceptions |
| Type | clear sans, restrained role scale | serif/sans pairing or distinctive display; quiet text | compact sans; mono only for machine fields | readable sans, tabular numerals, dense but distinct |
| Color / surface | neutral canvas with sparse functional accent | restrained editorial palette, strong content contrast | status/function color with clear labels | neutral background, semantic states, clear contrast |
| Motion | physically coherent, calm transitions | reading focus, subtle continuity, avoid distracting scroll effects | fast state continuity, object movement, interruptible | fast feedback; do not obstruct repetitive actions |
| Failure mode | generic glass/capsule UI, too much white space | illegible art direction, oversized headings everywhere | sci-fi decoration and fake telemetry | cluttered dashboard, every metric equally important |

## Build a project-specific grammar

Choose 2–4 qualities grounded in the brief. Select the matching language—or mix axes with a rationale. For example, an AI reading room can combine editorial reading with technical evidence inspection; the working regions can share a type system and color roles while differing in density.

Define semantic roles: canvas, surface, text-primary, text-muted, accent, border, success/warning/error; select real values and test them. Define type roles using real content, responsive hierarchy and CJK requirements. Build component tokens (spacing/radius/elevation and state) only after choosing the grammar. Pick composition by content, not resemblance to a benchmark.

The existing Apple Precision kit is a usable optional primitive library for precision-oriented projects. It is **not** the default aesthetic; reuse only what fits. If a project has its own component system, extend it with a small set of semantic tokens instead of wholesale replacing it. See the original [visual pattern atlas](../kits/visual-patterns/atlas.html) for visual examples of different grammars without copying established products.
