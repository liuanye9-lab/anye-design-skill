# Visual evidence, focal integrity and representation fidelity

## Principle: evidence must actually make the intended claim visible

A section's image has a semantic job. The whole subject is usually needed for identification, spatial context or silhouette; a crop can be better for material or geometric detail if it deliberately isolates the named property. A beautiful background cannot replace the object described by the heading. Do not ban intentional negative space, extreme cropping, abstraction or diagrams: evaluate their function in context.

Try at every important viewport:
- Identify the subject and the visual evidence needed to support the nearby claim. Look at the actual rendered image, not just its alt text or file dimensions.
- For a whole-object frame, verify that essential silhouette and parts remain legible; when a detail crop is intended, the *specific detail* must be visible. Re-evaluate object-position, actual rendered aspect ratio, explicit HTML height/width, CSS size and responsive crop, not only token values. A loaded image is not evidence of a successful composition.
- Prefer a crop of the actual asset only if it supports the story. Obtain an appropriate detail or context asset if required; don't invent real material properties from a concept image. Compare at full size and mobile; identify deliberate vs accidental cuts.

## Principle: representation should be fit for the decision

Pick the necessary fidelity based on the user's purpose. A schematic excels at explanation, comparison, topology, measurement or simple states. It is weak evidence for a product's premium surface, proportions, finish, real light quality or detail. A photoreal still, a pre-rendered state sequence, or physically based 3D may provide better fidelity but has different costs and limits. Never call CSS silhouettes and gradients real 3D. A photoreal asset can still misrepresent a design; validate identity, geometry, material, light, camera and state consistency against the source.

For product showcases:
- Match level of finish and art direction across hero, component detail and the interaction; no sudden unexplained fidelity drop.
- If the task is only fixed-camera viewing and state change, use high-quality consistent still states or pre-rendered imagery; keep object, camera, framing and material stable. Brightness illustration is not measured photometry. 
- If the task requires inspecting geometry, orbit, viewpoint, material or spatial changes, use an actual 3D geometry/rendering approach appropriate to quality and cost. Authoring/export and runtime are separable; e.g. Blender authored optimized mesh with GLB and Three.js runtime. Raw WebGL rendering is also possible. Check camera, lighting, materials, bevels, shadows, interaction, target-device performance and fallback. Use static imagery if the renderer is absent.
- A bright image or fancy technology is not sufficient; inspect actual render, not source code alone. Assess comparison across looks and states separately from engineering.

## Negative evidence: brand study 01

See [review](../../evaluation/brand-study/README.md) and [case notes](../../evaluation/brand-study/COCREATION.md). The owner pointed out that A's material section cropped almost the entire lamp out of the picture, while its subsequent CSS illustration looked markedly inferior to the product photograph. Both had passed image-load and interaction checks; neither was approved. The subject disappeared because a valid image was not verified in context; the implementation choice of simple CSS shapes did not suit the intended premium product experience. This is a concrete failure of artifact review and contextual representation judgment, not a rule that all crops or CSS drawings are bad.

Hypothesis: check semantic fidelity at actual rendered sections, compare media/technical routes and do not force rigid procedural design recipes. Verify an actual correction and fresh human preference before claiming general benefit.
