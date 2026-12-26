# Design practice — UI, UX, Motion

Read the sections relevant to the product. First establish design intent; do not optimize isolated details at the expense of the overall design.

## UI — organize perception and express a point of view

1. Work from actual content, tasks and objects; express the primary claim/action in the first visible area. Choose a visual thesis unique to this product.
2. Sketch the full composition before components: meaningful region roles, scale contrast, reading order, alignment and whitespace. Compose with actual content lengths and realistic density, not filler.
3. Optimize *relationships*: relative visual weight, spacing membership, typography rhythm, image focal point and semantic color. Explore focal imbalance deliberately; not all visual weight belongs in cards.
4. Determine the main visual material (real photography, product illustration, annotated interface, typographic story, data visualization). Build an asset brief specifying subject, purpose, crop, aspect and relationship to text. If an asset is absent, use a purposeful original schematic, don't substitute arbitrary shapes.
5. At a small thumbnail: what reads first, second, third? Check at actual display size and mobile separately. Use optical alignment, accessibility and token discipline for precision.
6. Look for sameness: repeated equal-weight sections, decoration without information, generic saturated background, redundant badges, placeholder claims. Replace with one concrete product-specific visual move.

Detailed references: [composition archetypes](compositions/layout-archetypes.md), [imagery/icons](core/06-imagery-and-icon-system.md), existing core space/color/typography files. Treat their style examples as contextual heuristics.

## UX — reduce the distance from intent to result

Before polishing, write a journey with the following columns:

| Step | User's question | User action | Required feedback | Recovery / proof |
|---|---|---|---|---|
| Discover | Where is my goal? | Find relevant object | clear identity/status | search/filter with meaningful result |
| Decide | Which action is right? | inspect evidence/compare | relevant consequences | cancel/back preserves context |
| Execute | Did it happen? | trigger action | pending/progress, accurate state | retry or explain constraints |
| Confirm | Is the outcome correct? | check result | actual data/evidence change | undo/error recovery if applicable |

Adapt the sequence to the real job; remove unnecessary steps. Design the view to make decisions easier, not just make a flow look neat. Use strong affordances, predictable navigation, state disclosure, and context preservation. Prioritize smooth expert workflows differently from onboarding or infrequent high-stakes decisions. Verify concrete tasks rather than a universal number of buttons. A task path test should specify starting data, action, expected result, and what would count as failure. A static prototype cannot prove backend completion; mark the boundary.

Cover meaningful component states (loading, empty, error, selected, success, disabled, input and focus/keyboard) as relevant. For complex reusable components, create story-like state fixtures and test actual interactions. No requirement to install a particular framework.

## Motion — make changes intelligible and feel responsive

Describe motion before choosing easing:

| Moment | User needs to understand | Design mapping |
|---|---|---|
| Immediate feedback | Did the system register my action? | fast local response, visible pressed/working state |
| State change | What changed and where did it go? | shared object movement, continuity, anchored transitions |
| Attention transfer | Where should I look next? | minimal directional cue, limited stagger tied to hierarchy |
| Background work | Is work progressing honestly? | truthful progress/status, quiet idle, no fake progress |
| Recovery | Can I change my mind? | reversible, interruptible exit/undo, preserved context |

For each important transition record: trigger, visible from/to state, spatial anchor, duration/easing rationale, interrupt behavior, reduced-motion alternative. Test rapid repeat, reverse, keyboard/touch, and long task state; test at least one real interaction with screenshots, sequence or recording if available. An instantaneous state change can be best. Never infer a high-quality motion experience solely from no performance errors or a generic animation count.

Detailed existing motion/UX core files and negative pathology dictionary define engineering hazards; use them after mapping the real interaction.
