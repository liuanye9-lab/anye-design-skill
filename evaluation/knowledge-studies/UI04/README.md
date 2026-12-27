# UI04 — form, nested contours and capsule constraints

[Research](../../../references/knowledge-core/studies/UI04-FORM-OPTICAL-COHERENCE.md) · [Interactive lab](../../../kits/craft-studies/nested-contours.html)

Existing [continuous-curvature and capsule render evidence](../../CRAFT-STUDY.md) is carried forward, not re-created. New [module](../../../scripts/lib/contour-offset.mjs) and [three assertions suites](../../../tests/contour-offset.test.mjs) test equal-normal-distance sample construction, extent reduction as a counterexample, local regularity and capsule slot/width constraints. Actual 40/10 geometry: maximum corresponding sample delta 2.2020165, projected gap 10 to 11.0308658, minimum sampled regularity 0.6135482. At inset 39, minimum sampled regularity −0.5071621. Actual 160×40 capsule with 70px proxy width, 24px proxy height and icon: start 38, available 102, required width 128. Corresponding parameter distances are NOT nearest boundary or perceptual clearance. This is original geometry, not Apple/Figma curve reproduction. 

Reproduce `node --test tests/contour-offset.test.mjs`.

## Browser verification (subsequent actual run)

CDP sessions still timed out at Page.enable in Edge; Chrome's general audit launcher also failed in this environment. The normal local browser's CLI rendering and DOM dump worked. We added [a reproducible direct verifier](../verify-direct.mjs), successfully executed with local Edge, desktop and a 390px same-origin iframe (not full mobile-device emulation). Probe and default screenshots are separate runs. The expanded viewport/iframe screenshots show the full default document, not a simulation. The viewport initial/control stress checks report no horizontal overflow and no captured JavaScript error/unhandled rejection; browser infrastructure warnings were not audited.

[Desktop full render](evidence/direct-desktop-full.png) · [390px frame full render](evidence/direct-narrow-full.png) · [Observed DOM results](evidence/direct-browser-results.json).

Run from repository root: `node evaluation/knowledge-studies/verify-direct.mjs UI04` (set CHROME_PATH to a compatible local Chromium/Edge executable when required). No claim of browser-wide compatibility, complete keyboard/screen reader coverage, participant reading/preferences or Skill advantage. The full CDP audit remains blocked; the direct probe is not a replacement for all its checks.
