# Anye Design Benchmark

The goal is the causal value of the skill, not the number of rules, code lines or audit scores. Use the fixed scene briefs in [tasks.json](tasks.json); add a real user task later without altering the fixed suite.

## Design

- Compare no skill (baseline), rejected direction's v2.0, and new v2.1. Optionally include v1.4 as a fourth branch. Pin model/version, framework, tools, prompt, available assets, time/token budget, and target device; use fresh independent sessions and at least two runs per scene.
- Pass the same user brief verbatim. Give each variant only its own instructions. Do not disclose intended improvements, prior scores, or results to the generating agent.
- Each output should be runnable with task-appropriate data and clearly labeled simulations. Capture the same viewport(s), key state and task-path result. Record model, variant version, time, cost when known, iterations, and coverage via the local session/review manifest for skill outputs or equivalent records for baseline.
- Hide variant identity and engineering scores from evaluators until creative preferences are recorded. Randomize presentation order; evaluate three pairs (baseline vs v2.0, baseline vs v2.1, v2.0 vs v2.1), allowing ties; show the same brief and equivalent evidence. Prioritize human craft reviewers, use context-isolated model evaluators for secondary analysis and label self-review. User-rejected prior evidence is a negative example, not a held-out trial.
- Evaluate each pair independently: intent/character; visual hierarchy & craft; task usability; motion/feedback (or N/A); overall preference. Require a concrete visible or interaction observation and a tradeoff. Do not score aesthetics by DOM entropy or assume an invalid task is good.
- Track separate engineering pass rates (including coverage), measured task completion, reviewer preferences, time/iterations, cost if known, and known limitations. No synthetic or copied ratings. A candidate winning on appearance but failing essential task flow is not a release candidate.

## CLI

Initialize planned trials:
`node scripts/anye-benchmark.mjs init --out .anye-benchmark --runs 2 --variants baseline,v2.0,v2.1`

The tool writes a blinded schedule and private assignment map. In each trial, keep only the pair's actual artifacts visible to reviewers; do not share the private map. Record observations into the generated reviews.json (empty until reviewed). Fill each result as left/right/tie, with an actual evidence note and reviewer mode. Track task metrics separately in your run artifact records; this CLI aggregates preferences only.

`node scripts/anye-benchmark.mjs report --dir .anye-benchmark`

No observations → no win rate. Incomplete pairs remain pending. This is a comparison measurement, not a subjective score converted into engineering truth.

Suggested release hypothesis (not measured): v2.1 wins more completed blind comparisons against both alternatives, preserves/improves essential task completion and does not meaningfully increase failure or cost. Report numerator/denominator, ties, reviewer type, coverage and any uncertainty. If it fails, inspect failure by stage and revise just that stage. Keep a held-out task to test generalization.

## 2.1 craft-specific observation

Require each comparison to include actual priority map/whole-scene observation, real size typography and spacing, shape/material details (when relevant), real motion or equivalent motion evidence for applicable scenes, and an explanation of tradeoffs. Judge the original artifact instead of a documentation count. If comparing two alternatives for a single prototype, call it an art-direction comparison, not a blind skill benchmark. Include at least one scene not used in writing these principles for generalization. Compare with actual human visual preferences independently of engineering scores, with no claim of "top-tier" before validation.


## Candidate v2.2-dis: absolute craft and held-out transfer

Use the separate [frozen transfer packet](held-out/README.md) and `--variants baseline,v2.1,v2.2-dis`. The historical suite remains unchanged. The user may prefer one artifact relatively and reject both absolutely. Record absoluteCraft.left/right as accepted/rejected with absoluteNote explaining a concrete visible or behavioral reason. Do not derive acceptance from relative preference.

The run metrics include declared unique clean context, common brief/assets/tools hashes, model/version, pinned variant revision, fixed budget, measured elapsed time, actual runnable artifact and task evidence paths, distinct desktop/narrow image paths, and applicable state/motion evidence (or not-applicable). Engineering and UX are pass/fail; pending is not pass. Reviewers see the anonymous artifacts, not private variant identities.

`node scripts/anye-qualification.mjs --dir .anye-held-out --candidate v2.2-dis --require-packets` checks these records, matching prepared input receipts and artifact-file presence, human absolute acceptance and relative comparison separately. A completed comparison is not a release; even the result eligible-for-human-release-review still requires inspection of actual evidence and human judgment. File presence and declarations cannot establish authentic screenshots, context isolation or actual human observations. Small exploratory samples cannot prove general effects.


Optional human review surface: `node scripts/anye-review.mjs --dir .anye-held-out --out anonymous-review.html`. It embeds the two real screenshot paths (desktop first, narrow second) per ready artifact; refuses an empty plan; never reads the private assignment map. Reviewers can choose relative dimensions and absolute acceptance, give concrete feedback and export reviews.json locally. Prepare runnable output separately under anonymous IDs, inspect behavior before scoring usability/motion, and check that screenshot content itself does not reveal intervention identity. The page cannot verify actual reviewer identity, context or screenshots; the tool's program tests are not browser or human evidence.
