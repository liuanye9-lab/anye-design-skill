# UI02 Spatial grouping — experiment protocol and evidence

- [Research and source notes](../../../references/knowledge-core/studies/UI02-SPATIAL-GROUPING.md)
- [Original self-contained HTML](../../../kits/craft-studies/spatial-grouping.html)
- [Browser verification script](verify.mjs)
- [Code-level validation script](verify-static.mjs)

## Reproduce

From the repository root, open `kits/craft-studies/spatial-grouping.html` directly in a browser. No external asset, account, API or request is required to use the lab; external footer citations are ordinary links.

```bash
node evaluation/knowledge-studies/UI02/verify-static.mjs
node evaluation/knowledge-studies/UI02/verify.mjs
```

The second command requires Node 22+ and an installed Chrome/Chromium/Edge binary usable from the execution environment. Set CHROME_PATH if needed. It is designed to verify on desktop (1440), mobile (390), and tablet (768): real layout-rectangle gaps and equality of total gap/stack height, no horizontal overflow, annotation, common-region dot geometry, density, six-trial click path, restart, and browser exceptions. Automated click-path results are not participant responses.

## Current outcome (2026-12-26)

- **Static check: passed.** The original HTML has a valid parsed JavaScript script, expected experiment conditions and 80 px budget, required unique control IDs, no external stylesheet/script dependencies. See [static check](evidence/static-results.json).
- **Real-render check: blocked in current environment.** Running the existing CDP launcher returned premature browser exit code 4294930433. Browser local file URL access was also unavailable. There are **no new real screenshots, actual layout measurements or participant records yet**. The verifier is committed so these can be generated when browser execution is available.
- **Human review and transfer: pending.** Comparison of three conditions in two contexts is a study artifact, not independent evidence of better output. No preference, error rate, timing advantage or conversion metric is claimed.

## Human observations

Start the 6-trial task on the lab page, optionally export the observation JSON locally after completion. Judge unannotated specimens first; inspect measured layout rectangles afterwards. Compare compact and relaxed inventory modes for the actual task (find all negative differences). Ask whether the added common region changes perceived rows/columns. If the primary hypothesis fails, record the competing cue and the scene instead of inventing a universal ratio.

No record should be added to the evidence directory unless obtained from a real tester and they agree to publish it. A small pilot informs further study, not a statistical claim. The visual layout is a teaching experiment and not a reference-quality commercial site.

## Recovery note (2026-12-28)

The previous Windows execution directly rendered desktop and 390px iframe versions and exercised the planned synthetic controls; its final evidence upload was interrupted. No recovered screenshot or JSON is claimed for that run. The current workspace reran static tests successfully and reimplemented the direct verifier entry:

```sh
node evaluation/knowledge-studies/verify-direct.mjs UI02
```

The current Linux Chromium wrapper failed with exit 127 (missing executable), so new real-browser evidence remains pending. The UI01 geometry check allows a 0.05px subpixel tolerance, while text, IDs and fonts remain strict. This is not human evidence.

## Actual preview CI recovery (2026-12-28)

The [real Chromium CI run](../CI-RENDER-EVIDENCE.md) subsequently completed true desktop/tablet/mobile CDP tests and separate direct CLI viewport/iframe checks; the references to blocked local rendering above are the earlier historical attempts. The subsequent third CI run passed again and actual rendered desktop and mobile JPEGs were retrieved and visually inspected. The [desktop](evidence/ci-desktop.jpg) and [mobile before revision](evidence/ci-mobile-before.jpg) captures are retained. Visual inspection found a one-glyph heading tail and excessive idle space on mobile; the targeted CSS and browser regression revision passed the fourth CI run. The [actual corrected mobile capture](evidence/ci-mobile.jpg) was retrieved, hash-verified and opened; the observed heading and idle-panel defects were resolved for this viewport. This is actual technical evidence, not human participant data or a claim of aesthetic preference.
