# Motion M01–05 · Continuity and control

- [Original live lab](../../../kits/craft-studies/motion-continuity.html) • [source-led study](../../../references/knowledge-core/studies/M01-05-TEMPORAL-INTELLIGENCE.md)
- `node --test tests/motion-continuity.test.mjs` — analytic derivative/endpoint test, retarget discontinuity test, rank identity and endpoints test; 3 passed.
- `node evaluation/knowledge-studies/verify-direct.mjs Motion` — actual Edge direct browser control probe; set `CHROME_PATH` if necessary.
- [Actual DOM results](evidence/direct-browser-results.json), [desktop full](evidence/direct-desktop-full.png), [390px iframe full](evidence/direct-narrow-full.png). Separate static renders at default time 0.25 s and rank progress 0; not a recording of moving frames.

Measured at the exact 0.25 s retarget, normalized prior x=0.8008517265, v=1.7923344612/s. Carry Δx=0, Δv=0; reset Δx=0, Δv=−1.7923344612/s; old-target start Δx=0.1991482735, Δv=−1.7923344612/s. Actual DOM at the target change and later time checked against these policies. The first browser assertion comparing the positions at 0.30 s failed because the spring and smoothstep had already crossed; revised sample 0.26 s is correct and the mathematical difference is not claimed for all times. This is exactly why velocity continuity is not the same as faster movement.

Both browser widths passed: manually scrubbing real range controls, comparing rank object IDs/terminal values, reduced motion switch updates to static final positions, play/pause and interruption controls, layout <= viewport, no captured script error. Active-play virtual-time probe observed one rAF callback but no elapsed progress; no real timeline playback quality/latency or fps assertion is made. Use an actual interactive browser to inspect live timing, reduced motion OS settings, device input and hardware—for real motion performance proof, record real timestamps and screen/video, not static screenshots. Narrow is a 390px same-origin iframe, not phone device simulation. The screenshots were inspected, wrapping and curve legibility improved, and final browser checks rerun. SS of static default only, actual data describes model not visual followability for participants.

No claim of preference, user task speed, observer tracking accuracy, Apple private spring parameters, AAA conformance, or held-out Skill uplift. Rank crossing can occlude, and staged positions can temporarily disagree with values; both are explicit comparison limitations, not real data snapshots.


## Real elapsed browser verification (new)

`node evaluation/knowledge-studies/Motion/verify-live.mjs` uses the actual Chromium CDP browser with no virtual-time advancement to measure rAF callback timestamps and progress, pause/resume, scrub interruption, identity and terminal values, actual knob geometry, and live changed reduced-motion preference. The initial characterization also records what playback does when the exact 0.25 s breakpoint has been selected. An independent pass captures actual browser surfaces during playback and logs the source clock immediately before and after each capture; a separate paused state captures the real before/after geometry. The cadence sample avoids computed-style/geometry reads and screenshot capture. It is not a presented-frame metric, high-refresh mobile device result, or observer tracking study. The local launch returned exit 127; follow the preview CI run for actual data (pending). No locally generated screenshots or real timing claims.

### First live CI characterization (observed, before correction)

[Run 52258131891](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52258131891) at `04135897c03238792d795dd4f6768365976bd897` succeeded (53/53 general tests and the new actual elapsed-motion step). Full [render archive 18033873588](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52258131891/artifacts/18033873588), 11,876,857 bytes, GitHub archive SHA-256 `9caaa6ffeaff1092828c53dc9628a3f96e97306819636361b3068e0a394c122b`, initially expires Jan 4, 2027. The [actual log-derived summary](evidence/live/before-summary.json) records both viewport samples, exact capture intervals, and SHA-256 of checked JPEGs. The full raw time-series JSON and original PNGs are in the CI archive. Four JPEG copies recovered via CI log transport at original dimensions, individually checked against byte counts and hashes and opened by the coordinator.

| Original result | Desktop 1440 × 1050 | Narrow CDP 390 × 844 |
|---|---:|---:|
| Motion real elapsed | 1158.1 ms | 1158.3 ms |
| Motion callback count; p95 interval | 71; 16.7 ms | 71; 16.7 ms |
| Ranking real elapsed | 1511.9 ms | 1512.7 ms |
| Ranking callback count; p95 interval | 91; 16.7 ms | 91; 16.7 ms |
| Selected exact interruption 0.25 s, immediately pressing Play | reset to 0 | reset to 0 |
| After two observed rAF callbacks | 0.0081 s | 0.0092 s |

The cadence sample happened on a headless CI runner, under this particular workload; it is **not** an actual device/display refresh-rate or smoothness certification. The baseline already showed stable callback intervals; there is no measured bottleneck justifying a claim that a larger animation-library rewrite is needed. Pause and scrub stopped late changes, actual geometry matched declared positions, native emulated reduced-motion changed running timelines to non-running states, and terminal rank identities/values matched. At progress 0.5, the directly changing rank rows overlapped, while the staged rank did not at that particular point. This is a deliberate illustration of occlusion, not a recommended production transition.

- [Paused desktop, 0.260s / 50%](evidence/live/before-desktop-retarget.jpg)
- [Paused mobile, 0.260s / 50%](evidence/live/before-mobile-retarget.jpg)
- [Live browser viewport capture showing 0.184s](evidence/live/before-desktop-live-012.jpg) (capture requested between source clock 0.1343 and 0.2509 s)
- [Live browser viewport capture showing 0.534s](evidence/live/before-desktop-live-048.jpg) (capture requested between source clock 0.4843 and 0.6009 s)

The live screenshots confirm visible model positions and control state were different during actual playback; capture calls took time, so do **not** infer individual displayed frames, exact screenshot timestamps beyond the visible readout, or a trajectory from a video that was never recorded.

**Concrete issues and targeted corrections:**
1. The actual resume-at-breakpoint reset contradicts the selected playback location. Preserve the chosen time, label the choice, restart only at terminal time; add a real-browser regression.
2. The chart source tested floating-point grid equality. In JavaScript, `1.15*50/230` evaluates to `0.24999999999999997`, not `0.25`; its old-target path could connect across a discontinuity and suggest nonexistent intermediate positions. Split the model explicitly at the event with one-sided values, draw separate Canvas paths, show open/filled endpoint marks, and inspect actual Canvas commands.
3. Real screenshot review: the overlapping rank labels were visible but the note was remote; signal the current deliberate overlap beside the relevant comparison, including when staging also overlaps. Reduce introductory text and narrow-lane vertical spacing to put the comparable samples closer together without hiding important controls.

The correction has been coded and targeted pure-model and index tests pass. A fresh CI run and corrected visual capture review are required before declaring these particular issues resolved. The original observations remain preserved rather than silently replaced.

### Corrected real-time browser run and visual review

[Run 52259223534](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52259223534) at `55943170beff6dd497a98a43a013b3aad3aec75f` passed all 54 general tests and the extended actual desktop/mobile browser motion checks. [Actual render archive 18035936027](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52259223534/artifacts/18035936027): 11,763,766 bytes; reported SHA-256 `faecc3b9aa2873fc49b785f78522b99b04ce62899c4fb482a95c4c1e70286d06`; initially expires Jan 4, 2027. The [actual log-derived corrected summary](evidence/live/after-summary.json) preserves both viewport measurements, drawing-path data, live capture clock ranges and checked file hashes.

| Actual observed change | Desktop | Narrow 390 × 844 CDP |
|---|---|---|
| Start from selected 0.250 s | immediately 0.250 s; then 0.2589 s | immediately 0.250 s; then 0.2597 s |
| Play button width, reset vs seek | 135 / 135 px | 135 / 135 px |
| Path at the position jump | lineTo → separate moveTo at x≈257.09; y difference≈28.63 px | lineTo → separate moveTo at x≈95.78; y difference≈21.52 px |
| Row overlap at equal progress 0.50 | direct yes; staged no | direct yes; staged no |
| Row overlap at equal progress 0.25 | both yes | both yes |
| Motion real elapsed, callbacks, p95 interval | 1164.4 ms, 71, 16.7 ms | 1160.2 ms, 71, 16.7 ms |
| Rank real elapsed, callbacks, p95 interval | 1512.3 ms, 91, 16.7 ms | 1512.4 ms, 91, 16.7 ms |

All three rendered mobile lane controls occupied the region approximately y=519.7–846.4 of the 844px viewport; the three actual knobs and their labels are visible in the corrected mobile capture. Compacting the lab was a narrow-layout choice to make simultaneous comparison more feasible, not a required vertical spacing token.

| Actual JPEG review copies (before → after) | Before | After |
|---|---|---|
| Paused desktop | [1440 × 1757](evidence/live/before-desktop-retarget.jpg) | [1440 × 1725](evidence/live/after-desktop-retarget.jpg) |
| Paused mobile | [390 × 2349](evidence/live/before-mobile-retarget.jpg) | [390 × 2265](evidence/live/after-mobile-retarget.jpg) |
| Live desktop before actual event | [0.184 s](evidence/live/before-desktop-live-012.jpg) | [0.182 s](evidence/live/after-desktop-live-012.jpg) |
| Live desktop after actual event | [0.534 s](evidence/live/before-desktop-live-048.jpg) | [0.532 s](evidence/live/after-desktop-live-048.jpg) |

All eight before/after JPEG captures were recovered at their original dimensions, verified against actual runner byte count/SHA-256, and individually opened. The corrected chart no longer visibly connects the two one-sided orange values; open/filled markers clarify the discontinuity. The time readout and play state agree with the captured before/after live positions; the shortened intro, closer narrow lanes and overlap warnings are visible. A counterexample is intentionally left in the teaching specimen: two rank labels/numbers can still overlap in the simultaneous strategy at midpoint. A production design requiring precise reading would need an alternative (static comparison, separate labels, non-overlapping paths, etc.). The observed result at 0.25 also shows staged motion is not automatically better. Do not hide the defect or label this as a polished dashboard.

The callback intervals remained similar before/after; do not claim a speed gain, 60fps display, human followability, or hardware touch/keyboard accessibility proof. Full time-series JSON and original PNGs have finite artifact retention; persistent log-derived summaries and recovered selected captures document the actual measurements and limitations. No independent baseline-generation result or human preference has been collected.
