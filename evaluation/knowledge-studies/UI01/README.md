# UI01 Visual hierarchy — experiment protocol and evidence

- [Source-led research](../../../references/knowledge-core/studies/UI01-VISUAL-HIERARCHY.md)
- [Original self-contained HTML](../../../kits/craft-studies/visual-hierarchy.html)
- [Static/model verifier](verify-static.mjs)
- [Real-browser verifier](verify.mjs)

## Reproduce locally

Open `kits/craft-studies/visual-hierarchy.html` in a browser. The lab uses no accounts, images, external fonts, scripts or services; external references are ordinary citation links.

```bash
node evaluation/knowledge-studies/UI01/verify-static.mjs
node evaluation/knowledge-studies/UI01/verify.mjs
```

The second command uses Node 22+ and the existing Chrome/Chromium/Edge CDP harness. It is designed to check three responsive sizes (1440, 768, 390), same text/relative tile geometry/font size between specimen conditions, actual highlight and task/blur controls, no horizontal overflow, end-to-end 12-trial click path, restart/stop, and browser exceptions. It records screenshots and measurements only when it actually runs.

## Current evidence (2026-12-27)

- **Static/model checks passed**: [static results](evidence/static-results.json). JavaScript parses, 21 unique static IDs and 20 ID references resolve, 40 seeded trial schedules meet the balanced design (each task/repeat block shares a layout; target positions cover all four slots). Selected six declared text/background color pairs were checked against 4.5:1; these nominal values are not a complete accessibility audit. The four browser-verifier evaluation expressions passed syntax parsing.
- **Real browser check blocked**: the existing Chromium launcher exited prematurely with code 4294930433. No screenshot, rendered geometry measurement, real interaction run, or human timings are claimed. The verifier is included for a machine with working browser execution.
- **Human validation / transfer pending**: the study is designed to explore the influence of a visual cue on finding a target, not to declare a scientifically validated design pattern or a finished brand design. No eye tracking, preference ranking, or Skill uplift has been measured.

## Pilot

1. Observe the same three dashboard samples with task "待处理记录" and task "采集时长"; choose which appears to support each task most naturally, and why. Optionally use coarse blur to inspect large tonal differences, not to predict eye movements.
2. Run the 12-trial task. The trial board is hidden until the separate reveal action; then choose the relevant metric. The prompt is known but conditions are unlabeled. Conditions share identical content and matched positions inside each counterbalanced task/repetition block; order is randomized. This is not participant-level double blinding and repeated labels can cause practice effects.
3. Export JSON if desired. It contains answers and timing, not identity. No data is uploaded. Publish only consented and real records; automated correct clicks in the browser verifier are not human responses and are never used to report an advantage.
4. Independent held-out application: create an original brand story / specification comparison and a task-focused professional dashboard, then evaluate whether this knowledge helps against the same-model no-skill baseline using identical briefs and assets. Do not conflate attention, task completion, brand preference, and conversion.

Any observed performance result remains scoped to its task, device, visual cues, and participant sample. The fixture is instructional.

## Recovery note (2026-12-28)

The previous Windows execution directly rendered desktop and 390px iframe versions and exercised the planned synthetic controls; its final evidence upload was interrupted. No recovered screenshot or JSON is claimed for that run. The current workspace reran static tests successfully and reimplemented the direct verifier entry:

```sh
node evaluation/knowledge-studies/verify-direct.mjs UI01
```

The current Linux Chromium wrapper failed with exit 127 (missing executable), so new real-browser evidence remains pending. The UI01 geometry check allows a 0.05px subpixel tolerance, while text, IDs and fonts remain strict. This is not human evidence.

## Actual preview CI recovery (2026-12-28)

The [real Chromium CI run](../CI-RENDER-EVIDENCE.md) subsequently completed true desktop/tablet/mobile CDP tests and separate direct CLI viewport/iframe checks; the references to blocked local rendering above are the earlier historical attempts. The subsequent third CI run passed again and actual rendered desktop and mobile JPEGs were retrieved and visually inspected. The [desktop](evidence/ci-desktop.jpg) and [mobile before revision](evidence/ci-mobile-before.jpg) captures are retained. Visual inspection found a one-glyph heading tail and excessive idle space on mobile; the targeted CSS and browser regression revision passed the fourth CI run. The [actual corrected mobile capture](evidence/ci-mobile.jpg) was retrieved, hash-verified and opened; the observed heading and idle-panel defects were resolved for this viewport. This is actual technical evidence, not human participant data or a claim of aesthetic preference.
