# Decision card — non-negotiables, heuristics, taste (2.0)

Read alongside [Foundations](foundations/INDEX.md); do not interpret all design choices as physics laws. A project's user needs, brand and existing design system outrank default aesthetics. Document exceptional tradeoffs.

## L1 — engineering / task integrity (must meet or disclose unverified)

1. Core user journey works end to end; UI makes no false action, data or status claims.
2. No unintended overlapping/cropping, horizontal overflow, broken media, inaccessible controls or major contrast failure in supported states/viewports. Long content/zoom/locale must not hide essential information; test required contexts.
3. Use semantic controls, meaningful names, visible keyboard focus, usable touch targets, correct dialog focus/escape/restore and no leaked scroll lock. Use sensible readable type and sufficient contrast (audit APCA; verify applicable accessibility requirements separately).
4. Preserve valid input on errors; explain recovery; label mock/simulated/unavailable operations honestly.
5. Support relevant states: default, loading, empty, error/recovery, active/selected, hover/focus, success; no inert buttons.
6. Motion cannot obscure information, block an action or fail to recover when interrupted. Respect reduced-motion; test frequent interactions and avoid wasteful continuous background work.
7. Capture actual render evidence, walk the real task, disclose skipped coverage; never call a high health score a design-quality result.

## L2 — design heuristics (adapt to the task)

8. Derive focal point from content/outcome; establish hierarchy, reading order, and information grouping before decorative treatments.
9. Prefer a consistent rhythm, alignment grid and intentional optical balance. Base-4/8 and gap ownership are possible conventions; use visible net gap. Match curve family/shape role; circular concentric offsets and cap center/retreat relations have mathematical applicability limits. Review actual glyph/contour and use measured optical judgment, not rote formulas.
10. Limit redundant borders, nested containers, competing badges, gradients, meaningless ornaments and repetitive equal-weight cards; allow purposeful density, expressive layouts and legitimate groupings.
11. Favor role-based tokens for type/color/shape/spacing. Entropy counts are diagnostics, not quality objectives; a richer editorial or data scene can require more roles than a compact tool.
12. Assign visual weight by importance: one clear next action per decision point, not a rigid count for an entire page. Reveal complexity progressively where useful; do not hide essential expert controls.
13. Give reading content a comfortable measure, meaningful line spacing and good CJK/Latin type treatment. Use tabular numerals for comparison.
14. Choose image/video/content assets for meaning and focal quality; use stable aspect ratio, legible overlays and context-appropriate cropping. Do not use imagery merely to fill space.
15. Motion explains causality; tune duration and easing by travel, frequency, hierarchy, direction and context. Prefer compositor-friendly properties where reasonable and quiet resting states.
16. Check first impression at real desktop scale and a genuine reduced thumbnail, mobile separately, and all critical interaction states. Compare alternatives or before/after; preserve strengths.

## L3 — style and personal taste (select intentionally)

17. Select a style only after defining intent. Precision, editorial, technical and industrial are optional visual languages; default Apple-caliber care does not require an Apple skin; no mandatory Apple kit, glass, capsule, large radius, palette or typography.
18. Match project brand and existing primitives; use a coherent icon system and role-based imagery rather than mixing defaults.
19. When the user has explicit preferences, apply them locally; use `know-how/taste-profile.md` only if appropriate. Do not promote taste into a global hard rule.
20. Apply relevant principles from the core references and audit taxonomy in context. New learning must include evidence, applicability and counterexamples.
