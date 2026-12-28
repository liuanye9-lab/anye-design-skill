# Real Chromium render and interaction verification

2026-12-28 — actual first **preview-only CI** run from commit [2bfbf07a](https://github.com/liuanye9-lab/anye-design-skill/commit/2bfbf07a740665d56c5be1fc576364492a565422).

- [Run 52253516694](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52253516694)
- [Actual render archive 18032488348](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52253516694/artifacts/18032488348)
- Artifact archive size: 4,036,313 bytes. GitHub-reported archive digest: SHA-256 `2cec678435adb95edc704d6917397e3fcddb0f83a1965d19a96f801070734e71`; initial expiration: 2027-01-04 UTC. Artifact retention is finite. The coordinator attempted to download via the dedicated connector, which returned an invalid-argument error; the archive itself has not been locally opened or visually reviewed at the time of this record.
- Actual runner reported Ubuntu 24.04 job configuration, Node v22.23.5 and Google Chrome 158.0.8127.88. CJK font package installation succeeded; generic font matching alone is not verification of actual Chinese glyph rendering.
- Actual GitHub job completed successfully, after all steps including the browser E2E suite (53 tests, 53 passed, 0 failed), UI01 CDP, UI02 CDP, UI01 and UI02 independent Chromium CLI capture, and artifact upload.

## UI01: task-relevant attention

CDP verified 1440 × 1050 desktop, 768 × 1024 tablet and 390 × 844 mobile. The real viewports, overflow checks, identical specimen geometry and different highlight assignments, target switching, blur/explanation, 12 automated trials (four each of neutral, matched and conflict), and reset/export state passed. Automated clicks are not human visual-search timings, recall or preference.

The separate direct browser verifier reported desktop viewport 1440 × 963 and narrow iframe viewport 390 × 900; actual images 1440 × 1050 and 600 × 1050 respectively. This is a distinction between a true mobile CDP viewport and a 390px iframe capture. Neither technique implies that all phones look identical.

## UI02: spatial grouping

CDP verified the same three viewport sizes. The actual layout measurements checked intended equal/grouped/reversed within- and between-group gaps, constant total 80 px, common-region toggling without changes in relative dot geometry, density/visible-row relationship, six-click synthetic path and restart. No human task rate or preference was measured.

The separate direct browser verifier also ran at 1440 × 963 desktop and 390 × 900 iframe viewports with the same screenshot sizes as UI01.

## What this establishes and what it does not

The earlier local browser failure no longer blocks **actual rendering and interactive control checks**. The completed CI job and artifact metadata are observed live evidence. Its image files need to be retrieved and inspected at their actual sizes (including non-first-fold content and Chinese text) before making aesthetic/formatting claims. Those files do not prove visual superiority, usability with people, causal Skill gain or approval for publication. The CI workflow is read-only, preview-branch scoped; it does not merge main or deploy a public site.

## Third actual CI iteration, retrieved and visually inspected (2026-12-28)

[Run 52255489495](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52255489495) at `8e872379b1cc5dbae5987d4a56cc46bf710f9562` succeeded, including 53/53 actual tests, both lab CDP and direct verifiers, and the original [LOW WATER website](../transfer-studies/low-water/site/README.md) true desktop, tablet and mobile interaction checks. [Actual full PNG archive 18034790046](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52255489495/artifacts/18034790046), 9,387,833 bytes; GitHub archive SHA-256 `8bd3c23ecf2ff6c34afca2a1a4f8893cc1b87dab98230b9b057a19a089420139`, initial expiration 2027-01-04 UTC.

The exact seven JPEG review copies below were recovered from the real Actions log transport. Every file's bytes and SHA-256 matched the runner's recorded byte count and digest. JPEG encoding preserved original dimensions and composition (not pixel-identical to source PNG); original PNGs remain in the CI artifact. All seven JPEGs were opened and reviewed by the coordinator; there were no independent participant judgments.

| Actual capture | Dimensions | SHA-256 |
|---|---:|---|
| [UI01 desktop](UI01/evidence/ci-desktop.jpg) | 1440 × 1749 | `5ba3d89fceee3f00537598f00556622f6b0ff91d88d73e3589f0f51a374238e4` |
| [UI01 mobile before revision](UI01/evidence/ci-mobile-before.jpg) | 390 × 3168 | `bb970d163129b282ab6528c038eaa90f298163190c2f5bce54e9cf46688b9a39` |
| [UI02 desktop](UI02/evidence/ci-desktop.jpg) | 1440 × 2166 | `c70c8fc89df71cb88097c6db66a6c31d0e721780e667ffccddb4ab2e5e3ad296` |
| [UI02 mobile before revision](UI02/evidence/ci-mobile-before.jpg) | 390 × 3625 | `1b5d4e32805d4838205a016cc7f17944c83d715bb8944e5550705d2e0d6f95e2` |
| [LOW WATER desktop](../transfer-studies/low-water/evidence/site/ci-desktop-full.jpg) | 1440 × 2108 | `1c6aca93f99b0d794e2f75b9b6fa3f71a0f7fbfef18ee9ac6acffc839a09ee0c` |
| [LOW WATER mobile](../transfer-studies/low-water/evidence/site/ci-mobile-full.jpg) | 390 × 2358 | `20a31bc4197abceeeeb7ffdff94885291fc2dddb089508f27a9bb668131ba975` |
| [LOW WATER mobile programme state](../transfer-studies/low-water/evidence/site/ci-mobile-programme.jpg) | 390 × 844 | `fe6462b2c953dc870edb868e852982a1631bb4a5c950f079019a73307bf6102f` |

### Observed defect despite 53/53 technical tests

The Chinese glyphs were visible in the UI01 and UI02 actual captures; desktop specimen comparisons were aligned and visually distinct, and the tested narrow layouts had no apparent clipping. Nevertheless, two section headings on mobile broke with a one-glyph tail (UI01 “务”, UI02 “构”). The initial before-start experiment panels also reserved excessive blank vertical space in the narrow layout. Real screenshot review found these after automated overflow/interaction checks had passed. Both pages now implement balanced heading wrapping and collapse the reserved minimum height in the narrow idle state only, keeping active trials stable. Added browser regressions for the actual line boxes of these plain-text section headings and the specific idle-state geometry. **The updated CSS and regression checks require a fresh CI run and visual inspection**; the above captures are deliberately retained before the correction. Balance is a tool for appropriate short headings, not a universal typography rule; if semantic phrase boundaries or rhythm require a different wrap, edit the copy or composition.

LOW WATER website captures show the complete small human subject in the actual mobile and desktop crops, a readable initial programme list and correct active/expanded mobile state. The subject is intentionally small to convey scale. The offset mark, large quiet areas and single image need separate human evaluation of recognition, intentionality and interest. Static screenshots do not establish the quality of transition timing, accessibility, or visitor comprehension.

## Fourth actual CI iteration: corrected mobile headings and idle state

[Run 52257017945](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52257017945) on `1b7165bb7c1409a1776d6698bb076b51cc265051` completed successfully: 53/53 tests, both labs' updated real CDP checks, both CLI renders, and the responsive LOW WATER site checks. [Full original render archive 18033453034](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52257017945/artifacts/18033453034), 9,379,984 bytes, reported archive digest `sha256:6b445f7874696add525e804dd4ad46e7beef1d70f504f3e4e3ca1231f0e6f6ed`, initially expires 2027-01-04 UTC.

| Actual corrected capture | Dimensions | SHA-256 |
|---|---:|---|
| [UI01 mobile](UI01/evidence/ci-mobile.jpg) | 390 × 2864 | `c7b5647c91a39045c3c864514a2134c7e78c405eb459f99dba1d6b69584149f7` |
| [UI02 mobile](UI02/evidence/ci-mobile.jpg) | 390 × 3368 | `c7813726434f9cd027e6fa1c3e0d50bda35f1de7309333015d3fed48e21707cd` |

Both corrected JPEGs were recovered, byte-count/runner-digest verified and opened at full-page dimensions. The actual browser reports UI01 “同一块工作台，” / “三种注意力分配” and “检验视觉焦点” / “是否服务于任务”, and UI02 “相同的空间预算，” / “不同的阅读结构”. The narrower idle areas were also checked and visually inspected; full page heights fell by 304 and 257 CSS px respectively while the trial state interaction checks still passed. The desktop JPEGs and all three LOW WATER JPEGs had identical byte counts and SHA-256 to the third actual run; their already inspected copies remain valid for this runner output. The revised headings are visibly more coherent, and blank pre-trial areas no longer dominate the mobile end of the pages. Some small supporting prose still wraps into short final lines; the result is an instructional specimen, not a typography or taste certification. The scoped regression checks were derived from specific observed defects and should never be a universal prescription.
