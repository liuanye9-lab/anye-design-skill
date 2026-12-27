# UI03 · Typography and optical reading — evidence

Status: **actual font-file measurement and static/model verification passed; real browser layout, visual quality, reading and transfer are pending.**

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

The first command measures bundled Inter plus available Windows samples (on other OSes, pass explicit paths to your authorized SFNT/TTC/WOFF2 font files). The static verifier tests the committed evidence and bundled font, not a requirement that every machine has all system fonts. Explicit paths and --size can change the local analysis. The last command is a real browser/CDP check requiring a working local launcher. It was not executed in this round; the same environment previously failed to start the headless browser. No new browser screenshots are claimed.

The file parser reads base tables and default metrics; for TTC it uses face 0, for WOFF2 it uses readable untransformed tables, not reconstructed outlines. Font version changes, axes, shaping, hinting, font fallback, browser layout and text rasterization can change the result. The x-height values are not visual pixel measurements. The live Canvas measurement uses requested font stacks; verify actual font selection if interpreting results.

## Human validation still required

Use the lab to predict and then visually assess alignment and choices. For reading, hold content and task constant; vary one important factor and assess recognition/comprehension, clipping, completion time and subjective preference separately. Test actual mobile/desktop and text-spacing overrides plus real text loading/CLS before recommending fallback metrics or adopting a typography language in a real brand/product project. No participant data has been generated. Keep the entire concept cluster at explained until real outcomes and context-dependent tradeoffs are observed.
