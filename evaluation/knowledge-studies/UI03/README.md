# UI03 · Typography and optical reading — evidence

Status: **actual font-file measurement and static/model verification passed; focused direct-browser layout/controls executed in a subsequent run; reading, CLS and human/transfer validation remain pending.**

[Research (Chinese)](../../../references/knowledge-core/studies/UI03-TYPOGRAPHY-OPTICS.md) · [Runnable lab](../../../kits/craft-studies/typography-optics.html)

## What was run

- [font-metrics.json](evidence/font-metrics.json): seven actual files in the working environment, 32px design-unit scaling, file hashes, table source, default variable axes and available glyph metrics. Bundled Inter's Git blob hash is verified against the preview repository. Windows system-font binaries are NOT included.
- [static-results.json](evidence/static-results.json): parsed JS, verified the embedded snapshot against the underlying file measurement, re-read bundled Inter at 16px, checked CJK advance versus outline height, glyph geometry and CSS candidate. 4 deterministic baseline/ink-center algebra checks. These are not a visual test.
- Verdana versus Times New Roman x-height: 21.94% relative difference. Arial 107% legacy scaling vs 105.3% candidate: the absolute modeled x-height error at 32px changes from 0.287px to 0.004px. The adjusted '1' advance still differs by 5.724px. No inference about CLS or aesthetics follows.
- The prior preview's shared metric overrides for 3 fonts have been narrowed to a measured one-default-instance Arial hypothesis. Not a universal fallback recommendation.

## Reproduce

From the repository root with Node.js (built-in modules only):

```sh
node evaluation/knowledge-studies/UI03/font-metrics.mjs --out evaluation/knowledge-studies/UI03/evidence/font-metrics-local.json
node evaluation/knowledge-studies/UI03/verify-static.mjs
node evaluation/knowledge-studies/UI03/verify.mjs
```

The first command measures bundled Inter plus available Windows samples (on other OSes, pass explicit paths to your authorized SFNT/TTC/WOFF2 font files). The static verifier tests the committed evidence and bundled font, not a requirement that every machine has all system fonts. Explicit paths and --size can change the local analysis. The last command is a CDP check requiring a working browser session; it still times out in this environment. See the separate actual direct-browser run below.

The file parser reads base tables and default metrics; for TTC it uses face 0, for WOFF2 it uses readable untransformed tables, not reconstructed outlines. Font version changes, axes, shaping, hinting, font fallback, browser layout and text rasterization can change the result. The x-height values are not visual pixel measurements. The live Canvas measurement uses requested font stacks; verify actual font selection if interpreting results.

## Human validation still required

Use the lab to predict and then visually assess alignment and choices. For reading, hold content and task constant; vary one important factor and assess recognition/comprehension, clipping, completion time and subjective preference separately. Test actual mobile/desktop and text-spacing overrides plus real text loading/CLS before recommending fallback metrics or adopting a typography language in a real brand/product project. No participant data has been generated. Keep the entire concept cluster at explained until real outcomes and context-dependent tradeoffs are observed.

## Browser verification (subsequent actual run)

CDP sessions still timed out at Page.enable in Edge; Chrome's general audit launcher also failed in this environment. The normal local browser's CLI rendering and DOM dump worked. We added [a reproducible direct verifier](../verify-direct.mjs), successfully executed with local Edge, desktop and a 390px same-origin iframe (not full mobile-device emulation). Probe and default screenshots are separate runs. The expanded viewport/iframe screenshots show the full default document, not a simulation. The viewport initial/control stress checks report no horizontal overflow and no captured JavaScript error/unhandled rejection; browser infrastructure warnings were not audited.

[Desktop full render](evidence/direct-desktop-full.png) · [390px frame full render](evidence/direct-narrow-full.png) · [Observed DOM results](evidence/direct-browser-results.json).

Run from repository root: `node evaluation/knowledge-studies/verify-direct.mjs UI03` (set CHROME_PATH to a compatible local Chromium/Edge executable when required). No claim of browser-wide compatibility, complete keyboard/screen reader coverage, participant reading/preferences or Skill advantage. The full CDP audit remains blocked; the direct probe is not a replacement for all its checks.

Visual self-review found the original large Chinese heading too heavy/tight; reduced its font size and removed negative tracking, inspected the updated captures. This is a context-specific judgment, not a universal Chinese type-scale prescription.
