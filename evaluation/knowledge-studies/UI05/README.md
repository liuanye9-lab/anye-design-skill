# UI05 — visual encoding and representation

[Research](../../../references/knowledge-core/studies/UI05-VISUAL-ENCODING.md) · [Interactive lab](../../../kits/craft-studies/visual-encoding.html)

Actual [previous brand crop and technique study](../../brand-study/quality-study/README.md) contains before/after images and real measured dimensions. New [module](../../../scripts/lib/visual-encoding.mjs) and [tests](../../../tests/visual-encoding.test.mjs) reconstruct cover/contain geometry for the original measured boxes and verify correct area-vs-radius encoding. Source visible fractions (prior real box dimensions, computed from geometry) desktop before/after 45.07%/95.11%, mobile before/after 20.93%/75.98%. This is source area, not actual lamp visible pixels. The lab subject rectangle is an illustrative proxy, not image segmentation. A values example 100/25 produces 25% correct area, 6.25% incorrect linear radius area; not observed human estimates. 

Reproduce `node --test tests/visual-encoding.test.mjs`.

## Browser verification (subsequent actual run)

CDP sessions still timed out at Page.enable in Edge; Chrome's general audit launcher also failed in this environment. The normal local browser's CLI rendering and DOM dump worked. We added [a reproducible direct verifier](../verify-direct.mjs), successfully executed with local Edge, desktop and a 390px same-origin iframe (not full mobile-device emulation). Probe and default screenshots are separate runs. The expanded viewport/iframe screenshots show the full default document, not a simulation. The viewport initial/control stress checks report no horizontal overflow and no captured JavaScript error/unhandled rejection; browser infrastructure warnings were not audited.

[Desktop full render](evidence/direct-desktop-full.png) · [390px frame full render](evidence/direct-narrow-full.png) · [Observed DOM results](evidence/direct-browser-results.json).

Run from repository root: `node evaluation/knowledge-studies/verify-direct.mjs UI05` (set CHROME_PATH to a compatible local Chromium/Edge executable when required). No claim of browser-wide compatibility, complete keyboard/screen reader coverage, participant reading/preferences or Skill advantage. The full CDP audit remains blocked; the direct probe is not a replacement for all its checks.
