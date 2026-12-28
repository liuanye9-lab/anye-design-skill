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
