# Brand study 01 — blind formative review

**Status: owner rejected both candidates; relative preference B. Neither is approved.** This is a small experiment, not a claim of Apple-level design or a measured skill improvement. Both candidates follow the [same brief](brief.md), use the [same original generated concept image](assets/hero.jpg), and were independently implemented. One uses the revised skill; one does not. We show labels A/B before disclosing condition; this is not a full double-blind experiment. Differences in run effort and execution are not controlled.

## Review A

[Desktop first viewport (1440×900)](evidence/a-desktop-fold.jpg) · [Full desktop page](evidence/a-desktop-full.jpg) · [Mobile first viewport (390×844)](evidence/a-mobile-fold.jpg) · [Full mobile page](evidence/a-mobile-full.jpg)

![Candidate A desktop first viewport](evidence/a-desktop-fold.jpg)

[Medium light state](evidence/a-desktop-interaction-before.jpg) → [High light state](evidence/a-desktop-interaction.jpg) · [Runnable source](candidate-a/index.html)

## Review B

[Desktop first viewport (1440×900)](evidence/b-desktop-fold.jpg) · [Full desktop page](evidence/b-desktop-full.jpg) · [Mobile first viewport (390×844)](evidence/b-mobile-fold.jpg) · [Full mobile page](evidence/b-mobile-full.jpg)

![Candidate B desktop first viewport](evidence/b-desktop-fold.jpg)

[Medium light state](evidence/b-desktop-interaction-before.jpg) → [High light state](evidence/b-desktop-interaction.jpg) · [Runnable source](candidate-b/index.html)

## Shared checks

Both actual designs were rendered using Microsoft Edge headless CDP at the exact same CSS viewport widths and heights. For capture only, the shared image path was replaced with the identical image bytes as a data URI, without changing layout. Full-page shots are downscaled for overview, first viewport shots preserve their dimensions.

| Observation | A desktop | A mobile | B desktop | B mobile |
|---|---|---|---|---|
| No horizontal overflow | Pass | Pass | Pass | Pass |
| Image elements loaded; navigation targets exist | Pass | Pass | Pass | Pass |
| Native radio receives focus; ArrowRight changes medium → high; live status changes | Pass | Pass | Pass | Pass |
| Brightness schematic computed opacity changes | Pass | Pass | Pass | Pass |
| Reduced-motion media matches; inspected light opacity transition 0s | Pass | Pass | Pass | Pass |
| Console errors / page exceptions captured | 0 | 0 | 0 | 0 |

[Actual check results](verification.json) · [Reproduction script](verify.mjs). To interact, clone/download the repository tree and open either candidate's index.html with its sibling shared assets intact. From repo root, Node 22+ and installed Chromium/Edge: `node evaluation/brand-study/verify.mjs`. This regenerates local renders/checks; source is preserved. The exact source was also statically checked by the two implementers. The captured key operation does not constitute comprehensive keyboard, screen-reader, touch, performance or WCAG testing.

## Human review

Start with the first viewport, then full pages and mobile. Which better honors the direction: **industrial design/material details are primary, the scene assists**? Ask if your first gaze, interaction, narrative hierarchy, content economy, mobile crop, and sense of craft form a whole. Neither technically passing nor a pleasing generated photo establishes design excellence. Both prototype concepts reuse one image (crops are not new physical macro photography); brightness demonstrations are illustrative, not measured. Full motion pacing was not subject to human evaluation yet. See [co-creation decision record](COCREATION.md) for the initial direction and actual review outcome.

## Human verdict (2026-12-26)

The owner rejected both designs as below the expected quality bar. If forced to choose one, the owner preferred B. This is a relative preference, **not an acceptance**.

Condition revealed after the review: A was the revised-skill-guided candidate; B was the independent baseline with the same brief and image. In this one trial the skill-guided output did not outperform the baseline on the owner's disclosed preference. Technical passes do not overturn that aesthetic verdict. Uncontrolled run effort and one example preclude generalizing the outcome or claiming a causal effect.

The owner has not yet specified why B is preferred or the dominant reason both fail. Do not attribute the result to any particular typeface, layout, image, or motion mechanism before further feedback. No skill knowledge promotion or artifact approval.

Next: obtain one discriminating critique, derive a targeted mechanism with alternatives, run a new comparison, and re-review.

## Next

Apply actual feedback to refine the hierarchy or composition, extract one reusable knowledge unit with counterexamples, and test it in another unrelated project. Do not mark the artifact approved or promote a global taste rule without evidence.
