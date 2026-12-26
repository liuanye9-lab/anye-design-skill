# 2.1 mechanism specimen verification — 2026-12-26

Original [interactive specimen](../kits/craft-studies/continuous-corners.html) studies three examples from the user's feedback: G2 continuity vs G1 circular rounding, cap center and curvature-adjusted ink clearance, and grouping by relative spacing. It is a didactic geometry/perception study, NOT a new redesigned reading room, independent generation trial or human aesthetic approval. Captioned examples use fixed equal content for comparisons; geometry parameters are adjustable. The diagram uses an estimated rectangular ink envelope rather than measured glyph outlines.

## Actual evidence

- [Desktop full-page screenshot](evidence/craft-study-desktop.png), viewport 1365 × 1050 (full page captured).
- [Mobile full-page screenshot](evidence/craft-study-mobile.png), viewport 390 × 844 emulated (full page captured).
- [Observed browser results](craft-study-results.json): Edge CDP set document content from local self-contained HTML, evaluated output and actual shape path. Both viewport widths had no horizontal overflow, no captured console errors or runtime exceptions. Initial 40px capsule height, 24px ink height and 16px gap gives 20.0px inset; updating height to 48px via input event gives 19.2px (fixed ink/desired gap). Corner-shape feature detection true only in tested Edge; not Safari compatibility proof.
- [Original mathematical module](../scripts/lib/continuous-corner.mjs) and [test](../tests/continuous-corner.test.mjs): test straight joins have zero curvature, tangent and signed curvature agree at inner join for three valid parameter sets, paths clamp corner extent and remain valid; ink clearance responds to height/offset; circular center positions correct. 
- 22 non-browser tests passed (existing unit suites plus new geometry/craft status/benchmark variant checks). Initial general audit run timed out at CDP Page.navigate; focused Browser CDP rendering using Page.setDocumentContent succeeded. Do not claim a completed general audit or WCAG conformance.

## What this proves
The knowledge unit can be implemented and its mathematical properties tested; concrete UI relationships visibly respond to parameters. The user can inspect implementation and actual screenshots. It does not establish visual preference, an Apple-matching path, all browsers/OS support, improvement of regenerated end-user designs or exhaustive design knowledge. The prior reading room remains [rejected](FORWARD-TEST.md); run new controlled and held-out trials and obtain explicit user/human review before release.
