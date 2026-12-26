# Anye Design Benchmark

The goal is the causal value of the skill, not the number of rules, code lines or audit scores. Use the fixed scene briefs in [tasks.json](tasks.json); add a real user task later without altering the fixed suite.

## Design

- Compare no skill (baseline), v1.4, and v2.0. Pin model/version, framework, tools, prompt, available assets, time/token budget, and target device; use fresh independent sessions and at least two runs per scene.
- Pass the same user brief verbatim. Give each variant only its own instructions. Do not disclose intended improvements, prior scores, or results to the generating agent.
- Each output should be runnable with task-appropriate data and clearly labeled simulations. Capture the same viewport(s), key state and task-path result. Record model, variant version, time, cost when known, iterations, and coverage via the local session/review manifest for skill outputs or equivalent records for baseline.
- Hide variant identity and engineering scores from evaluators until creative preferences are recorded. Randomize presentation order; evaluate three pairs (baseline vs v1.4, baseline vs v2.0, v1.4 vs v2.0), allowing ties; show the same brief and equivalent evidence. Use human reviewers or context-isolated evaluators where available; label self-review.
- Evaluate each pair independently: intent/character; visual hierarchy & craft; task usability; motion/feedback (or N/A); overall preference. Require a concrete visible or interaction observation and a tradeoff. Do not score aesthetics by DOM entropy or assume an invalid task is good.
- Track separate engineering pass rates (including coverage), measured task completion, reviewer preferences, time/iterations, cost if known, and known limitations. No synthetic or copied ratings. A candidate winning on appearance but failing essential task flow is not a release candidate.

## CLI

Initialize planned trials:
`node scripts/anye-benchmark.mjs init --out .anye-benchmark --runs 2`

The tool writes a blinded schedule and private assignment map. In each trial, keep only the pair's actual artifacts visible to reviewers; do not share the private map. Record observations into the generated reviews.json (empty until reviewed). Fill each result as left/right/tie, with an actual evidence note and reviewer mode. Track task metrics separately in your run artifact records; this CLI aggregates preferences only.

`node scripts/anye-benchmark.mjs report --dir .anye-benchmark`

No observations → no win rate. Incomplete pairs remain pending. This is a comparison measurement, not a subjective score converted into engineering truth.

Suggested release hypothesis (not measured): v2.0 wins more completed blind comparisons against both alternatives, preserves/improves essential task completion and does not meaningfully increase failure or cost. Report numerator/denominator, ties, reviewer type, coverage and any uncertainty. If it fails, inspect failure by stage and revise just that stage. Keep a held-out task to test generalization.
