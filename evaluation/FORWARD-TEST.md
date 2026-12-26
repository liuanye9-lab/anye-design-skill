# Forward test: deep-reading room (2026-12-26)

One fresh independent execution session used the v2.0 candidate skill to create a responsive standalone reading room with original, explicitly illustrative articles/sources, source disclosure and local insight saving. No upstream product or existing proprietary UI was copied.

This is a **workflow exercise**, not a blind comparison against v1.4 or baseline. The creating session self-reviewed its visuals; the parent checked actual outputs and contract. No relative improvement rate can be inferred from this one case.

## Evidence

- [Desktop actual render](evidence/reading-room-desktop.png)
- [Mobile source disclosure after fix](evidence/reading-room-mobile-source.png)
- Engine: Node 26 + Edge CDP; desktop/mobile emulation.
- Final automated audit: 0 ERROR, 6 remaining heuristic WARN, Health 91/100 (engineering diagnostic only); all 4 stress scenarios passed.
- Evidence contract: `{ "phase": "delivery", "valid": true, "status": "verified", "issues": [] }`.
- Observed task checks: 9/9 — article selection, source inspection with focus, empty input recovery, local save, reload persistence, simulated storage denial preserves draft, mobile selection, mobile source, mobile save.

## Findings and correction

The DOM-level source assertion passed initially, but visual inspection showed the mobile source disclosure positioned the summary at the bottom of the viewport, leaving its quotation below the fold. Changed mobile scroll alignment and reran the journey, including a full-quotation-in-viewport assertion and screenshot inspection.

The generic clickable-span diagnostic had also flagged native summary descendants because of inherited pointer cursor. Updated the audit to recognize semantic ancestors and added a regression proving native content is not flagged while genuinely nonsemantic pointer targets remain detectable. The final run had 6 remaining contextual spacing and grouping warnings rather than 12 warnings.

## Limitations

One generated case, no baseline or v1.4 comparison; self-review of visual quality, no independent human preference result. Edge and emulated mobile only, no asistive-tech certification, intentionally static/light-theme demonstration. Actual saving is localStorage on the current device; no backend, cloud sync, or live external sources. The trial app is local; screenshots here are original evidence for review, not a component template. Keep this trial out of held-out benchmark generation context.