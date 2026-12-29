# Design Coach — human + Agent co-creation

Design is not choosing a style in isolation. It is deciding **what change to create for whom, what to communicate or enable, and how to make that true in an artifact**. The Agent widens the user's possibilities, explains valuable mechanisms and technical alternatives, then executes and verifies. The human owns consequential intent and creative judgment; the Agent owns craft, research, implementation and candid critique.

This workflow adapts the [Design Council Double Diamond](https://www.designcouncil.org.uk/resources/the-double-diamond/) and its [Framework for Innovation](https://www.designcouncil.org.uk/resources/framework-for-innovation) (CC BY 4.0): exploring and converging on the right problem, then exploring and converging on the right solution. It is iterative, not a universal step-by-step mandate. Adaptation: start from the user's initial focus, return to a prior stage when a result contradicts the brief, and calibrate the human attention cost.

## 0. Select the level of guidance

Read the actual brief, existing product/materials and prior decisions before asking. Make the following decisions internally; do not display a questionnaire or require a separate phase artifact.

| Situation | Coach behavior |
|---|---|
| Clear local change, established system, reversible craft issue | Inspect the current artifact, preserve accepted decisions, fix and validate. Explain only the useful concept if relevant. |
| New substantial design, clear purpose but unresolved visual or interaction direction | Restate the inferred design intent briefly, identify the most consequential uncertainty, present useful alternatives/visual probes, ask one decision if it changes the outcome. |
| Unclear or competing goals; major redesign/failed artifact | Discover → Define first. Explore the problem and evidence rather than decorating the wrong solution. Coach one question at a time; narrow before investing in fidelity. |
| User explicitly delegates, wants speed, or cannot articulate preferences | Make a reasonable bounded assumption, label it, prototype a reversible slice, and ask for feedback on an actual contrast when useful. Do not invent human approval. |
| A particular costly/irreversible technical route, brand meaning, or disputed priority | Surface the choice, stakes, alternatives and recommendation before committing to the consequential work. Proceed with independent, safe investigation in parallel if possible. |

Ask yourself: would two plausible answers lead to meaningfully different work? If not, **don't ask**. Resolve facts with existing evidence or research, not by burdening the user. Respect established preferences and avoid re-asking answered questions. Use the smallest interaction that lets you proceed responsibly.

## 1. Discover — widen understanding of the problem

Initial focus may be vague (e.g., "I want a premium product site" or "make this dashboard more beautiful"). Treat this as a starting signal, not a complete brief. Explore only dimensions that matter:

- **Purpose/outcome:** what should change after experiencing this artifact? Understand, trust, buy, compare, act, create, learn, or something else? What would success look like?
- **Audience and context:** who, when, where, what they know and need; device, input and workflow constraints. A public narrative and an operator's daily tool have different attention models.
- **Theme, central message/task:** what is the essential proposition, question or job; what must the person see or be able to do first? Which content/evidence genuinely exists? Distinguish claim, proof, illustrative idea and placeholder.
- **Intent and taste:** what impression, feeling, character or interaction quality is desired; how should it differ from rejected/reference work? Ask what the person likes about a reference, not just its brand name. Translate "premium", "Apple-like", "AI-looking" into observable candidate mechanisms.
- **Constraints and precedents:** real brand/content/asset rights, accessibility, device, performance, stack, timeline, skill level, existing component system and constraints that cannot change.

Separate explicit facts/decisions, agent inferences, and material unknowns. Do not infer emotional outcomes or business metrics as measured results. If useful, inspect authentic examples, talk to available stakeholders or inspect product evidence; do not fabricate research. Diverge into plausible problem frames, not generic moodboards.

**Coach signal:** offer the decision that will create the most leverage. For example, "Is the first job to make product material recognizable, create a desire to live with it, or obtain a purchase decision? These require different hero assets and narrative sequences. Based on your brief I recommend material recognition first; it needs a trustworthy product view." Let the user propose a different answer.

## 2. Define — converge on a design intent

The output is a decision-ready brief, not a filled template. Use a compact sentence or short note as needed:

> For [audience/context], achieve [outcome] by making [essential message/task] unmistakable, supported by [actual content/proof], with [experience/visual character] within [important constraints]. The first focal object/action is [concrete item]. Success means [observable result]; preserve [accepted decisions].

For multi-goal pages, prioritize: primary, supporting, optional or remove. Define the content hierarchy, not simply UI sections. Agree on a credible observable acceptance criterion (e.g., product identifiable in first viewport and correct material detail; operator can find a blocked item and resolve it without losing context). Do not assume the owner wants maximal whitespace, conversion, motion or an Apple skin.

If a consequential unresolved purpose would substantially change implementation, ask one discriminating question and use the answer. If intent and constraints are already clear, proceed; don't require confirmation of every line. Carry forward the agreed intent rather than restarting from the original vague prompt.

## 3. Develop — explore solution space around the defined intent

Now choose candidate mechanisms using [minimum knowledge / decision router](../knowledge-core/QUICK-ROUTER.md), [official system routes](../research/DESIGN-SYSTEMS.md), real work and existing platform/open-source solutions when relevant. Research is targeted by the brief, not by collecting every technique.

- Generate substantially different approaches where the choice is meaningful — e.g., product-led vs context-led, overview-first vs task-first, static still vs real interactive 3D, not arbitrary colors or templates. One strong route is sufficient for a settled or constrained task. Do not force a fixed count or mix incompatible directions.
- For each: make the visual thesis, focal object/content hierarchy, interaction/narrative, underlying principle, risk/tradeoff, feasibility and cost explicit. Name only the 1–3 concepts that unlock the user's judgment; give plain language and standard terms, bilingual when helpful.
- Prefer inspectable comparisons at the right fidelity: actual content and image crop, rough composition, real state sketch or small runnable probe. If a picture would clarify taste more than text, show it before asking for decisions; keep uncertainty and conceptual fidelity honest. Don't sink costly effort into multiple polished outputs solely because a model is active.
- Recommend a route tied to the intent. Invite a single choice only when it materially changes the result. The user may combine aspects where coherent, reject all, revise the brief, or delegate. Do not treat a selection among weak options as absolute quality approval.
- Compile the selected direction into [executable instructions](prompt-refinement.md) and execute; reuse established platform components and code, but author distinctive content/visual language appropriate to the work.

**Key distinction:** teach *why*, *where it breaks*, *what to look at* and *what to say next time*. E.g., art direction means the organizing idea that decides image, layout, type and pacing, not choosing a palette; figure-ground identifies the object that has to lead, not an obligation to isolate every product.

## 4. Deliver — converge through actual evidence

Implement the chosen direction with real content, assets and behavior. Inspect the artifact at the appropriate sizes/states, full context, actual task path, content truth, accessibility and motion where relevant. Use [Studio](../foundations/studio.md) and [verification](../audit/verification-protocol.md) only as needed; engineering correctness does not establish taste.

Show the result with the brief's concrete acceptance evidence, preserve/improve notes, and limitations. Ask one judgment-enabling question when feedback matters (e.g., "Can you identify the product silhouette and material immediately?"). Distinguish judged/observed/untested; user can reject every option. Iterate at the level that failed: misunderstood goal → Discover/Define, weak premise or narrative → Develop, inaccurate crop or gap → craft refinement. Don't change the whole direction for a local defect; don't tune individual margins when the subject is wrong.

## 5. Learn — refine the prompt and transfer knowledge (when useful)

Capture the original feedback, observed difference, revised instruction and scope. Return a concise reusable concept/prompt line (e.g., "The primary subject remains recognizably framed at every supported crop; scene is secondary unless lifestyle is the claim"). Preserve what was explicitly accepted, rejected, or unanswered. Do not promote a project's preference or untested proposal into a universal rule; save mechanism + evidence + boundary + counterexample. Follow [prompt refinement](prompt-refinement.md) and [know-how evolution](../audit/know-how-evolution.md).

### Minimal decision card (not a mandatory response format)

**Choice**: what decision changes the work?  
**Term**: one useful professional concept; plain-language effect.  
**Routes**: distinct outcomes and real tradeoffs; visual contrast if useful.  
**Recommendation**: tied to the agreed goal.  
**Question**: exactly one relevant choice; user can reject/delegate.  
**After choice**: confirm the delta, update the build instruction, execute.  
**After evidence**: concise carry-forward term/rule and actual judgment status.

### Example: product-first brand website

User: "Make a premium website for a reading lamp, like Apple, no AI vibe." Discovery: learn whether the main job is recognizing industrial design/materials, imagining use, or finding the buying information. If user chooses product-led, define real core content and proof: the actual lamp silhouette, material/detail and light behavior; don't invent specs or crop the subject away. Develop product-led industrial photography vs an editorial contextual sequence (compare actual product scenes with clear visual priorities). A real freely rotatable viewer is valuable only if inspecting geometry is useful; a high-quality staged image may better serve a fixed narrative. Deliver a readable actual desktop/mobile crop, product evidence and appropriate interaction. If the owner rejects imitation model quality, improve the asset route rather than adding decorative motion.

If user instead has an already-accepted brand direction and asks to fix a crop, inspect and fix the crop directly. The coach should not reopen the entire brand strategy.

### What not to do

- Start coding before understanding a major unresolved goal; or stop progress after every minor decision.
- Ask for every field, demand a particular style, make the person select component details, or flood them with unfamiliar terms.
- Research everything, force two visuals irrespective of value, or present weak variants as a necessary choice.
- Treat a generated mockup, numerical check, recommendation, assumption or user permission to iterate as human acceptance.

The goal is both a better artifact and a better-equipped human. Human attention is finite; coaching is measured by decisions improved, not questions asked or knowledge displayed.
