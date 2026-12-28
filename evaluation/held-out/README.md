# Frozen held-out transfer packet

Two new briefs, no candidate reference designs. SILL tests authored brand direction, content hierarchy, accurate depiction, material, expressive rhythm and a real interaction; Studio tests accurate work handoff and dense stateful UI. SILL's asset is original generated concept material. It was regenerated on 2026-12-28 because the previous local asset was inaccessible. This manifest freezes the new file; no completed comparison is being reused.

1. Use the exact SILL brief and verified asset; use the Studio brief from tasks.json. Freeze model, tools, budget, source assets, output format and device. Fresh separate contexts, baseline without any skill, archived skill at its pinned revision, and the candidate at its pinned revision. Do not pass prior designs, ratings or hints.
2. At least two runs per scene; save actual runnable output, task result, desktop/narrow screenshots and evidence of repeated changes/recovery. Report effort and failures. No fabricated observations.
3. Compare blinded outputs using relative preference and **separate absolute acceptance**. A relative winner may still be rejected. Human craft judgments cannot be replaced by automated engineering scores or self-review.
4. Release qualification is not a rule for ordinary design work; it is a tool for testing whether the skill improves the Agent.

```sh
node scripts/anye-benchmark.mjs init --tasks evaluation/held-out/tasks.json --out .anye-held-out --runs 2 --variants baseline,v2.1,v2.2-dis
node scripts/anye-benchmark.mjs report --dir .anye-held-out
node scripts/anye-qualification.mjs --dir .anye-held-out --candidate v2.2-dis
```

Status: **planned; no completed independent candidates or human review**. A frozen brief is not quality evidence.

Once actual screenshot pairs exist, run `node scripts/anye-review.mjs --dir .anye-held-out --out anonymous-review.html`, inspect the runnable anonymous outputs and applicable state evidence, and use the offline review form to record judgments. It does not export the private map. Before reviewers see it, inspect the actual images for variant-identifying labels. No HTML is produced for an empty plan.
