# Brand study 01 — critical repair and representation experiment

**Status: illustrative repair / technique comparison; no final design approved.** The owner flagged two concrete failures: an important contextual/material photograph cropped away its lamp, and the lightweight CSS illustration did not match the quality of the hero photography. The owner chose to examine both fixed-camera photography-quality states and true real-time 3D. We preserve original A/B unchanged.

## 1. Verify semantic framing, not image-load status

[Before desktop](evidence/crop-before-desktop.jpg) · [After desktop](evidence/crop-after-desktop.jpg) · [Before mobile](evidence/crop-before-mobile.jpg) · [After mobile](evidence/crop-after-mobile.jpg)

![Actual fixed desktop context section](evidence/crop-after-desktop.jpg)

The intended display had a landscape CSS aspect ratio but the HTML height attribute still set 941px. At 1440×900 it rendered 753.59×941 rather than 753.59×445.91. At 390×844 it rendered 350×941 instead of 350×259.25. With cover cropping, nearly all the lamp disappeared. Set CSS height:auto, preserve the intended ratio, and use a subject-aware crop; mobile's original center offset also had insufficient margin, so position was adjusted with actual screenshot review. [Exact measured data](crop-check.json). [Crop correction source](../candidate-a-repair/index.html) is a narrow reproduction of the fixed section; its old CSS light illustration is intentionally left unchanged while the replacement techniques are considered. It is not an approved full redesign.

## 2. Compare actual representations

[Medium brightness / full comparison](evidence/desktop-medium.jpg) · [Low brightness](evidence/desktop-low.jpg) · [High brightness](evidence/desktop-high.jpg) · [Rotated live 3D](evidence/desktop-rotated.jpg) · [Mobile view](evidence/mobile-medium.jpg) · [Mobile 3D view](evidence/mobile-rotated.jpg)

![Actual desktop comparison: photographic state and real-time WebGL2 mesh](evidence/desktop-medium.jpg)

### A: Fixed-view photographic-quality state illustrations
A generated [three-panel concept image](../assets/lighting-triptych.jpg) preserves the lamp's recognizable silhouette, approximate materials, framing and environment while changing lamp brightness. This is concept imagery, not measured photography or physically validated photometry. State switching uses three views of the same image (no real-time geometric rotation).

### B: Actual real-time 3D
Original lathed, beveled 3D mesh geometry with WebGL2 rasterization, material shading, camera orbit and responsive brightness control. No CSS construction of a 2D lamp, no external models or network. The initial expensive raymarch approach timed out in the available browser test; we replaced it with efficient mesh rasterization. Blender was not present in the checked local environment; this prototype does not claim Blender-quality authoring or production photorealism. The fine material, microgeometry, room lighting, reflections and shadows remain visibly less realistic than the photographic state illustrations. It is a real technical comparison, not evidence that 3D is always better.

### Run the comparison
[Open/download source](index.html) and [renderer](lamp.js) with the sibling assets folder intact. Clone/download repository to interact offline in a WebGL2-capable browser. The same three native radio states drive the photo and mesh. Orbit buttons/control, arrow keys and pointer drag for geometry; reduced-motion setting disables state crossfades. For devices without WebGL2, fallback message and static photographic view remain available.

Actual Edge headless captures: 1440×1100 and 390×844. All three brightness states changed the actual canvas; focus + left arrow moved middle→low, direct high selection changed the state, orbit changed yaw and sampled canvas pixels. WebGL errors 0, captured console/page errors 0, no viewport horizontal overflow. [Actual check results and sampled pixels](render-checks.json). This does not establish production frame performance, screen-reader coverage, optical accuracy or taste. Next, the human chooses which experience serves the product; no technology choice is assumed final.

## 3. Skill intervention
[Compacted main skill](../../../SKILL.md) is now a knowledge retrieval and critique layer, not a mandatory creative workflow. [Leverage study](../../../references/research/SKILL-LEVERAGE.md) records the hypothesis and future controlled ablation. [Visual evidence note](../../../references/foundations/visual-evidence.md) explains when cropping and stylized geometry are good or bad. Existing non-browser regression tests: 22 passed. A fresh skill-vs-baseline trial is still needed to establish marginal benefit.
