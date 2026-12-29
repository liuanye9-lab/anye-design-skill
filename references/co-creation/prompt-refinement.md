# Prompt refinement — translate, evaluate, update

A good design prompt is a living decision record, not a long magic-incantation prompt. The Agent may discover better vocabulary, a technical route, a missed state or tradeoff; present it to the human when consequential and use it in the build. Never turn prompt improvement into silently overriding user intent, or into self-confirming claims of quality.

## Compile a design instruction with four layers

Use the [Design Coach / Double Diamond](COACH.md) to discover and define the intent before compiling. A short decision note can be sufficient; mark user-confirmed choices, inferred assumptions and unresolved issues distinctly. Revise only the decision delta after a turn, not a growing prompt transcript. Keep accepted constraints and reopen the brief only with evidence or a changed goal.
- **Outcome and human priority:** user job, cultural/brand meaning, scene; what the work must communicate and why.
- **Chosen direction:** what user approved, first focal object, relative hierarchy, rhythm, exact content/assets, relevant terms; routes not chosen and why. Prior user decisions are stronger than generic taste defaults.
- **Implementation and constraints:** appropriate technology (and alternative with boundary), behaviors/states, responsive/accessibility/performance constraint, honest source and actual assets.
- **Observable acceptance:** expected pixels/behavior, proof, counterexample, preserve list, human review question.

### Example: fuzzy wish -> useful executable prompt
Initial: "I want a 3D scene for an object, high-end and smooth."

Do not assume WebGL first. Ask what must feel 3D: inspect product freely, illustrate one staged story, or show realistic materials? Read [technical options](tech-vocabulary.md). If user chooses an immersive interactive product view:

```text
Build an original interactive product viewer, not a decorative 3D hero.
The user must recognize the object at rest before acting, then rotate to
inspect its material/geometry. Use a real optimized GLB (authored when needed
in Blender), Three.js viewer with appropriate camera, lighting and materials,
bounded interaction, reset and accessible static equivalent. Preserve the
object/selection across orientation changes; don't force scrolling or auto
rotation. Lazy-load optional interactive assets, provide poster fallback and
reduced-motion behavior. Verify supported target device, keyboard/touch
behavior, loading/failure fallback and frame performance; show actual capture.
```

If user only needs a visually dramatic fixed product shot, a high-quality pre-rendered still or short scrub-free media may be more legible, performant and maintainable. A browser renderer does not make the scene realistic by itself. Make the alternative concrete.

## Feedback loop
1. Capture original user phrase and observation (e.g. "equal padding feels off").
2. Diagnose plausible cause; ask "does this alternative address what you mean?" only when ambiguity matters. Form a small testable transformation (e.g. circle-center + actual ink-boundary clearance).
3. Show output before/after under same content/size; gather human direction, reject/accept/qualify. The Agent may suggest overlooked options, not invent approval.
4. Revise the implementation prompt against the decision; keep original, new rule, case ID, observed effect, where not to apply. Do not add the full conversation transcript to every task.
5. Save a candidate knowledge unit; elevate only with evidence. Classify mathematical property vs technique, empirical result, platform rule, aesthetic preference, or untested hypothesis. A new user preference can be scoped to this project. A successful specific example is not proof of universal benefit.

For ongoing work record only the changed decision or prompt delta: prior instruction, observed gap, new instruction, why/context, actual evidence, human judgment status. Reuse in matching situations; for other scenes consult relevant boundary and independently test fit. The purpose is to teach the user to recognize and express the intent and let the Agent execute the mechanics.
