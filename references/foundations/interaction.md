# UX and motion — cognition, action and continuity

## 1. The unit of UX is the human outcome, not the component

Model a real task with objects, goals, constraints, uncertainty, action, feedback and recovery. Identify what users already know, what they need to recognize, what should persist, and what failure might be costly. The interface should turn abstract system state into meaningful visible state (selected object, saved vs saving, permissions, progress, next possible actions). Action labels describe the resulting change. Keep important spatial context, focus, selection and input if an operation fails. Avoid hiding essential controls just to reduce visible density. Demote infrequent utilities when they distract from the primary job. Prefer real evidence over simulated success.

Shneiderman's [1983 direct manipulation paper](https://www.cs.umd.edu/~ben/papers/Shneiderman1983Direct.pdf) describes visible objects, incremental/reversible actions and immediately visible effects. Direct manipulation is powerful when users benefit from working on an object; command palettes or batch actions can be better for expert or repeated operations. Design for recognition, clear mappings and signifiers; test with the actual user's mental model rather than assuming all conventions are obvious.

## 2. Motor and choice effort

Fitts's [1954 motor-control research](https://www2.psychology.uiowa.edu/faculty/mordkoff/infoproc/pdfs/Fitts%201954.pdf) relates movement amplitude and target width to time in controlled pointing tasks. A common HCI form is MT≈a+b log₂(1+D/W), with D distance and W effective target width across the movement axis; constants and input devices matter. Increase or position hit areas for frequent controls, especially touch; visible glyph can be smaller than hit box. Don't make target overlap or put destructive actions in a frequent accidental trajectory. Applicable accessibility criteria and platform conventions are separate obligations; see [WCAG 2.2](https://www.w3.org/TR/WCAG22/), e.g. target size minimum and its exceptions, contrast, resize/reflow and focus. Do not treat an APCA diagnostic as certification.

Hick's [choice reaction research](https://doi.org/10.1080/17470215208416600) relates information uncertainty and reaction time in constrained tasks. It does not imply never show more than N options; organized, familiar and searchable choices reduce uncertainty. An extra disclosure or hidden action can cost more than grouping. Use recognition, categories, defaults with clear scope, progressive disclosure and adequate comparison. Test a user locating and selecting under realistic context. Avoid claims about literal working-memory capacity from a screenshot; externalize context as meaningful labels, breadcrumbs, comparison and history.

## 3. Interaction is animation of state, not an effect

Represent each meaningful transition as:

- object/identity; previous state and destination;
- user trigger or system event; expected consequence;
- spatial mapping (where it came from and goes); local feedback and state result;
- timing/velocity and interruption/reversal behavior; reduced-motion equivalent;
- failure: no network, canceled, invalid or longer-than-expected operation.

**UI:** visible object + affordance. **UX:** what action/mental model achieves the goal. **Motion:** explain the transition and reduce uncertainty. The same shape family, hierarchy and anchor ought to survive states where the object stays the same. Preserve identity from a selected list item to detail, prevent arbitrary teleportation; if the new scene is independent use a short crossfade or immediate swap. Do not pretend disconnected objects are the same.

[Apple Designing Fluid Interfaces (WWDC18)](https://developer.apple.com/videos/play/wwdc2018/803/) discusses interactive, interruptible motion and responsive gestures. [HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion) emphasizes purposeful feedback and optional/reduced motion. Transfer the mechanics: user-controlled motion tracks input, then continues coherently on release; reversible states must react to the current visual position without snapping back. Not every transition needs movement, especially rapid expert updates. Interaction should not wait solely for animation to finish.

## 4. Motion mathematics and implementation

A displacement d(t) has position, velocity d′(t), acceleration d″(t). A tween with constant velocity starts/stops abruptly; easing can distribute acceleration and deceleration. Position continuity alone can still feel broken if velocity jumps at interruption. Decide whether speed matching matters physically, e.g. swiping or dragging. A spring model m x″+c x′+k(x−target)=0 offers parameters mass, damping and stiffness; damping ratio ζ=c/(2√(km)) expresses under/critical/over damping. Overshoot is useful feedback only when context warrants (avoid overshoot for destructive controls and repeated operations). It is not a universal spring or duration preset.

- Direct manipulation: follow pointer/gesture continuously. On release use actual displacement/velocity with bounded continuation. Retarget/cancel from current visual state; never reset on rapid repeated clicks. Constrain drag and snapping appropriately. 
- Feedback: immediate pressed/pending signal, then result. Keep asynchronous work and animation separate; failures must be visible and recoverable. Never animate a fake successful state.
- Reveal: prioritize causality and hierarchy, begin from the corresponding object if appropriate; use the smallest useful motion. An exit can be shorter/instant if user expects speed. No default stagger or perpetual decoration.
- CSS transitions for independent simple states; native spring or interruptible animation API for gesture/complex transitions; shared geometry when semantic identity persists; avoid layout thrashing. Do not animate everything with `transition: all`. Measure actual frames and performance on target devices, don't infer from transform alone. Select timing from distance, frequency and role, then observe; 150/250/350ms are possible initial values, not laws.
- Honor `prefers-reduced-motion` on web and native accessibility settings; remove nonessential travel, parallax and long loops, retain state indication and interaction. Preserve keyboard focus and pointer targets during transitions.

## 5. Verification

Walk the primary task with expected vs observed state; test keyboard, touch, long content, cancellation, rapid repeated input, out-of-order async responses, error and recovery. For motion, record screen interaction or reproducible frames/timing traces and inspect continuity, interruption, intended resting state and reduced motion; a static screenshot cannot establish motion quality. Evaluate user understanding and speed separately from subjective elegance.
