# Technical design vocabulary — bridge intent and implementation

Introduce a technical concept only when it expands a specific design choice. Diagnose desired behavior before naming a library. These are starting routes; verify versions and actual support in each project.

## 3D and dimensional product storytelling
"3D" may mean a visually dimensional still, a spatial camera movement in a video, actual interactive object manipulation, or data/layout in 3D. Determine the reason (show silhouette, reveal construction, compare variants, inspect freely, navigate a world). 3D isn't inherently superior.

| Route | What it does well | Tradeoff and when not |
|---|---|---|
| CSS transform/perspective, layered art or fixed high-quality photograph | Depth cues, tilt, simple parallax, fast reading and broad fallback; actual text stays accessible | Does not provide arbitrary views/geometry/lighting. Too much parallax can hurt motion comfort and product truth. |
| Pre-rendered Blender still/video or image sequence | Precise model, geometry, physically inspired lighting/camera, quality rendering, cinematic shots. Export media and poster. | Cannot inspect arbitrary angle. Video/sequence needs load/compression budget and playback controls; many frames can be bandwidth-heavy. |
| Three.js/WebGL live scene | Real-time objects, camera, lights, materials, transformations/controls; interactive viewpoint, configurations and meaningful state | Needs asset authoring/procedural geometry, mobile GPU/memory/render budget, fallback and accessible equivalent. Not always lighter than media. |
| Blender -> glTF/GLB -> browser renderer | Artist authors models/materials, UV/textures/animation; efficient interchange, browser owns interaction. | Exporter supports a subset of material/animation features; inspect imported render. Optimize triangles, textures and draw calls for target device. |
| Native renderer / game engine | High-performance interactive environments or platform integrated apps when warranted | Cost, package size, engineering burden for a simple product page; choose only if requirements justify. |

[Three.js scene documentation](https://threejs.org/manual/pages/creating-a-scene.html) distinguishes scene, camera, renderer. [WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer) currently uses WebGL 2; don't assume universal hardware. [Blender glTF manual](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) describes supported meshes, PBR materials, texture, lights, animation, interchange. Blender and Three.js are not mutually exclusive "heavy/light" implementations: authoring tool vs real-time runtime. Asset weight and performance depend on actual resolution/geometry/materials/instructions, target and implementation.

Terms to recognize in a real design decision:
- **Art direction** — product idea determines what to show.
- **Silhouette / shape language** — contour communicates form at a glance.
- **Camera / field of view** — perspective changes perceived proportion and depth.
- **PBR material** — physically motivated roughness/metalness/light response; validate actual visual materials instead of making marketing claims.
- **Environment lighting / shadow** — shape readability and atmosphere; should reveal form, not hide it.
- **Orbit / direct manipulation** — user controls view and reset; no forced auto-spin.
- **LOD, compression, texture budget** — match geometry and texture complexity to viewport/device; don't prescribe arbitrary universal thresholds.
- **Poster/fallback & reduced motion** — render meaningful static state before/without live scene, retain not just empty canvas. For important content provide accessible independent text and controls. 

Decision prompt for a human: Is the goal a visually persuasive single view, or does the user need to manipulate the object? Choose staging / pre-render / live viewer accordingly. If leveraging 3D, name intended camera, material and interaction; compare real render before adding effects. Test target browsers/device and failure modes; do not claim loaded geometry if only displaying generated photo. A 2D picture of light can demonstrate an illustrative change but is not photometric simulation.

## Other valuable terms to teach in context
- **Visual hierarchy / salience / figure-ground**: guide the eye by relative weight, not a single fixed font scale.
- **Optical alignment / ink bounds / tracking / leading**: visible glyph/contour not nominal CSS boxes; check size and locale.
- **G1/G2 continuity / concentric offset / cap circle center**: geometry across curves and nested edges; formula scope matters.
- **Direct manipulation / progressive disclosure / state model**: reveal or retain complexity by task, give clear causal feedback.
- **Shared element / spring / easing / interruption**: retain meaningful object identity and smooth retargetable motion where appropriate. Prefer immediate or reduced motion when more effective.
Link each concept to the actual decision and evidence, not a vocabulary dump. 
