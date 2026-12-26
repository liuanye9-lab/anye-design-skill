# Perception, optical composition & typography

## 1. Perception precedes interpretation

The eye does not read a UI like source code. Before reading individual words, it organizes regions and figures using relative proximity, similarity, continuity, connection, enclosure and figure/ground. The interactions among cues matter. Source: Wagemans et al., "A century of Gestalt psychology in visual perception I" (2012), [review](https://www.elderlab.yorku.ca/wp-content/uploads/2016/12/WagemansPsychBull12.pdf). Example: a label equidistant from two fields is ambiguous; increasing one gap, aligning the label, and reducing a competing border can correct grouping. This is not a universal 2:1 formula. Strong enclosure can override proximity, and intentionally complex maps or dense grids may need guides.

**Operational method**:
- First draw content blocks without color or decorations. Locate the intended semantic clusters. Use closeness, repeated alignment and rhythm to express their relationship. Then add boundary only where whitespace and grouping are insufficient.
- Compare actual rendered visual gaps, not CSS boxes. Text ascenders, descenders, side bearings, optical edge and line box can change perceived distance. A small compensation away from the scale can improve consistency, not violate it.
- Set main alignment axes from content; allow deliberate optical overshoot, aligned baselines for comparable numbers, and ragged edges when readability benefits.
- Distinguish **negative space** (part of a composition that groups, isolates, frames or gives editorial pause) from unused area. Every empty region must be understandable by its relationship; not every screen needs large empty regions. In dense operations, retain stable row height, aligned columns and compact groups. Test long real data.

## 2. Attention, relative salience and visual rhythm

A large dark word, a high-chroma patch or moving object can pull attention. Whether that helps depends on task and expectation, not just salience. Plan the first glance, then the next glance, then what is discoverable after interaction. The important item must be relatively distinct in position, contrast, size or surrounding space; avoid changing all at once without a reason. Two panels of equal importance can have two anchors; a task may require comparison rather than one giant headline. Compare thumbnail/squint of the identical composition and full-size readability. An image or large heading dominating the thumbnail is not proof that it is the *right* focus.

A coherent rhythm has repetition with variation: aligned peers, then a justified change of scale/density to introduce a new thought; use whitespace around transitions, not the same padding between every semantic unit. Avoid a grid of equal weight cards when priority differs. Avoid forced asymmetry when equal comparisons are the point.

## 3. Typography is optical engineering, not a font list

Text carries meaning, sequence, hierarchy, voice and interactive affordance. Start with actual sentences. Set roles by reading job (entry, title, evidence, body, annotation, control, status); use size, weight, spacing, position and contrast deliberately. Don't create a display heading merely because a page exists. Remove repeated captions, generic eyebrows and redundant helper prose. Distinguish semantic heading order from visual size.

A font's nominal point/pixel size describes the em box, not visible body. x-height, cap height, stroke contrast, width, glyph side bearings, ascenders, descenders and language determine optical scale. The same 16 px in different faces can appear markedly different. Large display text and small UI text benefit from size-specific shapes/spacing. Apple discusses size-specific optical shapes, adjustable tracking and leading in [WWDC20 The details of UI typography](https://developer.apple.com/videos/play/wwdc2020/10175/). Use `font-optical-sizing: auto` when the chosen licensed font includes a useful opsz axis; not all variable fonts do. Respect system dynamic type and text scaling; don't use SF or other proprietary fonts on unlicensed web builds.

- Pick a font by glyph legibility, tone, language coverage and rendering, not trend. Choose fallback actual Chinese typeface and match perceived weight/size with Latin and numerals, then review mixed real strings and punctuation. Avoid global negative tracking on CJK. Inspect font substitution, not just declared CSS.
- Set a comfortable measure for reading in language and task context. Long prose needs a stable reading column and suitable line-height; columns/charts/forms need compact, scan-friendly labels. Character counts and line-height ranges in older core guides are trial settings, not perception laws.
- Space by visible glyphs and line-box extent. Align text to nearby optical edges; test mixed-case buttons, asymmetric icons, badges and large/small adjacent type. Do not globally trim ascenders/descenders; `text-box-trim` only when supported and safe for language/content.
- For quantitative comparisons, use tabular figures when supported, align decimal/numeric columns consistently, repeat units only where needed, avoid shrinking essential data into tiny text.
- Color/weight are not substitutes for accessible contrast. Font tracking/weight must not degrade crowded small sizes; test zoom/large text and long translated labels.

## 4. Visual images, icons and representation

Use imagery as evidence, narrative, atmosphere that advances a chosen identity, or precise explanation. Craft the crop, scale, lighting/material, figure-ground and relationship with text. A generic gradient placeholder is not a visual thesis. Prefer owned/license-cleared specific photographs, illustrations, or diagrams for facts and relationships; do not copy brand/product assets. No image is better than irrelevant image. Represent complex data with directly comparable marks/labels rather than arbitrary infographic shapes; choose the relation users need (comparison, trend, distribution, composition). Make the actual data truthful.

Icons are compressed language: choose familiar silhouettes, consistent stroke and optical mass, align to role and text, give ambiguous actions a clear label. Test monochrome, hover/focus and at intended size. A circle can need overshoot to look equal to a square; template alignment to centers is a starting point, not finish.

## 5. Apply in a concrete pass

For a reading interface: set real headline and excerpt first; scale primary argument relative to navigation and note tools; use a physically comfortable column, deliberate paragraph breaks, quiet references adjacent to specific claims, and notes as a contextual action. A serif headline, muted green accent or perfectly spaced three-panel structure is not in itself art direction. For a dense workspace: start with task-driving exception or named object and rows aligned to content; don't remove information users need in order to look minimal.

Review at actual device sizes. Ask someone unfamiliar with the screen: what is it, what matters first, where would you act, what belongs together? Capture observations rather than predict eye-tracking from a screenshot. Compare equal content with changed visual relationships; do not claim universal aesthetic benefit from one study.


## 6. Spacing anatomy: a relationship system, not a pile of margins

Define groups and roles first (canvas, region, group, item, icon/label), then choose a baseline scale from content, device, type and density. A 4/8-based scale can be an efficient coordination convention. Example 24→16→8→4 is a hypothesis for particular groups, *not* a required global sequence; a wide group padding or larger reading paragraph gap may be correct. Preserve consistent spacing when meaning is the same; use greater differences when meaning changes. Relative proximity is an empirical tendency, not a fixed 2:1 ratio. Avoid equal visual spacing for relationships of different meaning.

At each important boundary calculate **net visible clear space** from real geometry:
- between consecutive boxes: resolved parent gap + effective sibling margins (including CSS collapse behavior if applicable) + any intervening padding or border + each element's internal line-box-to-ink distance, minus intentional overlap;
- at content/container edge: actual inner boundary to visible content, including all nested layout wrappers and optical glyph offset;
- for nonparallel edges or curves, measure the closest relevant clearance and apparent balance, not just one horizontal distance.

In modern flex/grid, make one layout owner responsible for sibling separation; set child margins deliberately, not automatically. Use component padding only for its own interior. For example, a 16 px parent gap plus two 8 px child margins already makes 32 px between boxes (before text ink gaps); if desired visible gap was 16, remove redundant margins and adjust against rendered type. CSS normal-flow collapse defines different effective behavior; don't blindly sum declared values. Use actual element rectangles and rendered glyph bounds when needed. Inspect both a full screenshot and local crops/actual layout bounds; tune visible relationships rather than enforcing numbers. Test localization, text growth and densely aligned rows.

Three instructions for builders:
1. Map group hierarchy and establish role-based space scale; adjacent items of equal semantic role normally share rhythm.
2. Use proximity intentionally; the gap between different groups should be perceptibly larger than a group-internal gap when that is the main grouping cue.
3. Resolve visible gap through the entire layout tree; fix double-owned padding/margin and optical text discrepancies. Keep exceptions explicit and inspect the finished composition.
