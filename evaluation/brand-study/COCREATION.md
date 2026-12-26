# Sprint 1 — Human review, not self-scoring

## Decision record (2026-12-26)

Lay's rejected prior reading-room artifact established the failure: a technically compliant design can still feel generic or AI-made. Do not conflate program tests with taste.

The Coach asked for a key direction using Art Direction (the visual story's organizing idea) and Visual Hierarchy (what the eye sees first and next). Three routes: product industrial design/material first; experience/atmosphere first; functional-selection first. Lay selected **product industrial design and materials first, scene secondary**. This approves a direction, not either finished artifact.

Prompt delta:
- Before: “premium brand website” was underspecified.
- After: prioritize recognizable original lamp silhouette and material evidence in the opening, treat reading context as supporting proof, sequence purposeful chapters, and show the light interaction with honest labels and state. Do not add 3D just for prestige.
- Transfer condition: for novel distinctive physical products where craft is meaningful, use product-led direction. For a commodity, urgent task or experience-led story, reconsider. Preserve intent and adapt composition; do not require the same layout.

## Experimental protocol

Read [shared brief](brief.md). Two independent attempts use identical brief and same original generated photograph; one is guided by the revised skill and one is not. Neither sees the other's design. The artifact labels are anonymized until the owner judges; source reasoning may be inspected later. Both render at 1440×900 desktop and 390×844 mobile, with same engine. Assess actual first fold, full journey, and brightness control state (including keyboard/reduced-motion when testable). Maintain intended labels, record failures openly. This is a formative matched comparison, not a statistically powered study; run budgets and agent execution may differ.

Before revealing the condition, ask the owner: which candidate better expresses its own product, and which specific aspect feels human-directed rather than AI-generated? The owner may reject both. Record evidence, revision and whether the observed effect transfers. The owner has now provided a relative choice and rejection of both artifacts. See the verdict below; causal details remain pending.


## Human verdict (2026-12-26)

The owner rejected both designs as below the expected quality bar. If forced to choose one, the owner preferred B. This is a relative preference, **not an acceptance**.

Condition revealed after the review: A was the revised-skill-guided candidate; B was the independent baseline with the same brief and image. In this one trial the skill-guided output did not outperform the baseline on the owner's disclosed preference. Technical passes do not overturn that aesthetic verdict. Uncontrolled run effort and one example preclude generalizing the outcome or claiming a causal effect.

The owner has not yet specified why B is preferred or the dominant reason both fail. Do not attribute the result to any particular typeface, layout, image, or motion mechanism before further feedback. No skill knowledge promotion or artifact approval.

Next: obtain one discriminating critique, derive a targeted mechanism with alternatives, run a new comparison, and re-review.


## Follow-up after decoding the trial (2026-12-26)

After labels had been revealed, the owner later said they more recognized A and wished to analyze it. This is a new relative preference and does not erase the initial blind-stage B preference or imply approval. The owner pointed out two exact defects in A: almost the whole lamp absent in the context/material photo, and the light interaction's low-quality CSS lamp illustration. They chose to compare both a photographic-quality fixed-view and a real interactive 3D route, quality first, and challenged the skill's value if it constrains the baseline model. No acceptance or causal skill-lift claim.

Our direct inspection: the image declared a landscape aspect ratio but retained the HTML attribute's 941px height with CSS width 100%; at 1440x900 rendered 753.59x941px, and at 390x844 rendered 350x941px. Cover crop made evidence disappear. The fix uses auto height with actual ratio and tested responsive subject position. The original verification checked load and overflow, not image framing. The CSS illustration was not a 3D model and its fidelity did not serve the premium product claim. The compact skill removes forced process; use [leverage study](../../references/research/SKILL-LEVERAGE.md) and targeted [visual-evidence](../../references/foundations/visual-evidence.md).
