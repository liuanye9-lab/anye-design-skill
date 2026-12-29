# Role, not hex — cross-system semantic color study

A source-led test of one transferable mechanism: **foreground, surface, mode and state are a relationship.** The research route covers Apple HIG, Material 3, Fluent 2, Carbon, Spectrum and Ant; see [six-system guide](../../../../references/research/DESIGN-SYSTEMS.md). Apple HIG is guidance only, since the public native APIs/resources are not a distributable Apple web design system. This is an original technical specimen, not an imitation of any company's product or a gallery of six default skins.

## Actual dependencies

The scoped npm lock pins Material Color Utilities 0.3.0 (Apache-2.0), Fluent React Theme 9.2.3 (MIT), Carbon Themes 11.88.0 (Apache-2.0), Adobe Spectrum Tokens 15.9.1 (Apache-2.0 compatibility output of Spectrum Design Data), and Ant Design 6.7.5 (MIT). The latest observed Material package 0.4.0 was first installed, but its Node ESM import failed with an extensionless internal import; 0.3.0 was installed and tested instead. No upstream file was patched. These packages are development-time fixture dependencies only; no production app or Skill runtime needs them. No proprietary Apple colors/fonts/icons are redistributed. Font/icon and component asset terms must be checked separately before reuse.

## Reproduce

In this directory:

```sh
npm ci --ignore-scripts --no-audit --no-fund
node verify.mjs
node render.mjs
```

Open the generated `index.html` with a browser. `verify.mjs` actually calls Material SchemeTonalSpot + MaterialDynamicColors, Fluent v9 theme objects, Carbon theme and button component tokens, resolves Spectrum aliases by mode, and calls Ant's getDesignToken algorithm. It computes WCAG 2.x sRGB contrast for opaque backgrounds with alpha compositing; black-on-white and transparent-on-white controls check calculation. For normal text the criterion is 4.5:1 ([W3C SC 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum)). Other criteria, large text, gradients, translucent layers, color vision, hover/focus states and screen-reader usability are not covered by this numerical fixture.

## Actual local results

16 combinations, 64 intended text/surface pair checks, plus a deliberately incorrect cross-mode control. Four of 44 placements in the eleven reference configurations are below the normal-text threshold. All twenty pairs in the five alternative configurations pass. This is **not** a score or critique of upstream full components; the pairings are ours, as are the custom choices. Ratios are computed before rounding.

| Authored context | Observed ratio | What changed |
|---|---:|---|
| Material dark primary + copied light-mode onPrimary | 1.71 | Correct dark onPrimary on the same surface: 7.72. |
| Fluent dark danger foreground on neutral canvas | 4.16 | Use matching danger background 1 for the status placement: 4.96. |
| Ant light custom action label on default primary | 4.10 | Task-specific darkened primary seed: 7.01. |
| Ant light error text on neutral canvas | 3.27 | Task-specific darker error seed: 7.45. |
| Ant dark error text on neutral canvas | 4.35 | Task-specific error seed: 4.55 (narrow headroom; do not assume safe under compositing). |

Material extra contrast presets are also exercised, and Fluent Teams high-contrast tokens are sampled without claiming OS forced-color validation. All colors for Spectrum and Carbon are resolved from pinned package output, not copied from documentation. See [raw results](results.json) for foreground/background values and pair context. The Ant corrected seeds are chosen specifically to demonstrate theme propagation and do not prescribe any brand or guarantee every generated state. The Spectrum dark accent label measured 4.5093, so inspect actual compositing rather than rounding a pass. The deliberately incorrect copy of a color across modes was 1.7072. Apple guidance remains a route, not a fabricated native test.

## Actual browser results

A separate browser verifier uses the repository's existing CDP engine instead of building a new browser-test framework. Local Chromium launch failed (exit 127); no local browser pass is claimed. [First CI run](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52467511320) passed 24 assertions; screenshot review exposed comparison panels offset when one label wrapped on mobile. The captions were shortened without changing the experimental content, and a top/bottom alignment assertion added at each viewport.

[Corrected CI run](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52468042547) at commit `c1c1031e7178ba37999f1669af146f155283e820` completed successfully: 16 actual configurations, 64 pair calculations, 27 browser assertions across 1440×1000, 390×844 and 320×800, including alignment, layout columns, overflow, visible failure labels, and exception checks. The three viewport screenshots below were inspected for the visible comparison and then preserved from that run; full-page desktop capture and the browser result JSON are in the CI artifact.

| Viewport | CI screenshot | Runner-reported SHA-256 |
|---|---|---|
| desktop | [desktop](evidence/ci-desktop.jpg) | `1510bcf781390915ab9aa174b16e7afb4913f1f845747b29d28161a8e95d53a4` |
| mobile | [mobile](evidence/ci-mobile.jpg) | `cfc48a4de5887cb58278e3f86bd9e0269c53a91af427bfd8cdf4e37803a879c5` |
| narrow | [narrow](evidence/ci-narrow.jpg) | `7bdae7ebf14d330cb03c87691785161e3208ce13b88fa26dcb7d6c0b53b960ee` |

Numerical specimens and agent screenshot inspection are not independent visual approval, a human preference study or evidence that the Skill outperforms a no-Skill baseline. These are viewport crops, not all-page manual inspection.
