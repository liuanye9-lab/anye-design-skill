# Frozen held-out transfer packet

Two new briefs, no candidate reference designs. SILL tests authored brand direction, content hierarchy, accurate depiction, material, expressive rhythm and a real interaction; Studio tests accurate work handoff and dense stateful UI. SILL's asset is original generated concept material. It was regenerated on 2026-12-28 because the previous local asset was inaccessible. This manifest freezes the new file; no completed comparison is being reused.

1. Use the exact SILL brief and verified asset; use the Studio brief from tasks.json. Freeze model, tools, budget, source assets, output format and device. Fresh separate contexts, baseline without any skill, archived skill at its pinned revision, and the candidate at its pinned revision. Do not pass prior designs, ratings or hints.
2. At least two runs per scene; save actual runnable output, task result, desktop/narrow screenshots and evidence of repeated changes/recovery. Report effort and failures. No fabricated observations.
3. Compare blinded outputs using relative preference and **separate absolute acceptance**. A relative winner may still be rejected. Human craft judgments cannot be replaced by automated engineering scores or self-review.
4. Release qualification is not a rule for ordinary design work; it is a tool for testing whether the skill improves the Agent.

```sh
node scripts/anye-benchmark.mjs init --tasks evaluation/held-out/tasks.json --out .anye-held-out --runs 2 --variants baseline,v2.1,v2.2-dis
node scripts/anye-benchmark.mjs report --dir .anye-held-out
node scripts/anye-qualification.mjs --dir .anye-held-out --candidate v2.2-dis --require-packets
```

Status: **planned; no completed independent candidates or human review**. A frozen brief is not quality evidence.

Once actual screenshot pairs exist, run `node scripts/anye-review.mjs --dir .anye-held-out --out anonymous-review.html`, inspect the runnable anonymous outputs and applicable state evidence, and use the offline review form to record judgments. It does not export the private map. Before reviewers see it, inspect the actual images for variant-identifying labels. No HTML is produced for an empty plan.

## Prepare isolated inputs (not generation)

Use the coordinator-only `packet-inputs.json` and `anye-packet.mjs` to stage **one anonymous artifact at a time**. The builder rejects a modified frozen brief or image, unpinned Skill revisions, reused receipts, and writing the generator bundle into the experiment project. For the no-Skill arm, the bundle contains exactly `BRIEF.md` and the common assets (if any). For a Skill arm, the identical inputs plus an immutable Git-sourced runtime projection in `.skill/anye-design/` are provided. The Skill projection includes SKILL.md, references, kits, know-how, package.json and the non-evaluation runtime scripts; excludes all evaluation outputs, held-out materials, tests, private assignments and history. Links to excluded evidence may not resolve; do not silently fetch excluded content. This is the declared deployment surface being tested, not a full repository clone. The included pre-existing Skill references are the intervention, not hints to the held-out task.

A coordinator needs actual local Git checkouts or verified connector snapshots with full, reviewed commit IDs; a private revisions.json maps non-baseline arm names to `{"checkout":"/path/to/checkout","revision":"full-40-character-commit"}`. Alternatively use `{"snapshot":"/path/to/verified-snapshot","revision":"full-40-character-commit"}`. The snapshot must consist of runtime files plus a coordinator-private snapshot.private.json listing the full pinned tree ID and every projected file path, mode, size and Git blob SHA as obtained from a complete, non-truncated GitHub tree listing; the script rechecks Git blob hashes. The local verifier trusts the recorded commit/tree API result and does not independently authenticate that upstream response. For the baseline no revisions file is needed. Never copy that file or the receipt into the generator's context.

```sh
node scripts/anye-packet.mjs \
  --plan .anye-held-out --inputs evaluation/held-out \
  --artifact ANONYMOUS_ID --out /outside/project/single-bundle \
  --revisions /coordinator-only/revisions.json
node scripts/anye-packet.mjs verify --out /outside/project/single-bundle \
  --receipt .anye-held-out/packets.private/ANONYMOUS_ID.json
```

The output parent must already exist and be outside the repository. Choose the anonymous ID from the private plan and use a **fresh isolated context** that can only see the individual bundle and identical tools. In Skill arms, activate/read the provided SKILL.md using the test runner's supported skill loading mechanism; do not add coaching prompts or extra resources to one group. In the baseline, disable all Design Skills, example retrieval and prior project history. All arms receive the exact brief text. Do not give a generator access to the coordinator's files, sibling bundles or other outcomes. Preflight verifies the complete bundle inventory (no changed bytes, extra files or symlinks); it does not enforce process isolation, remove global installed skills, configure the model, pin the model/tools/budget, or attest that generation occurred. Record those separately from observed execution, and carry the exact receipt promptRevision into promptVersion, briefHash, assetsHash and skillProjectionHash into the metrics. The held-out qualifier with --require-packets rejects missing or mismatched receipts. Do not set independentContext=true based on packet preparation.

**Actual preparation evidence:** [packet-preparation-evidence.json](packet-preparation-evidence.json) records all twelve bundles (4 baseline, 4 v2.1, 4 v2.2-dis) actually prepared and checked, with both pinned Skill projections verified against actual Git blob SHA and byte count. Zero actual model runs, zero attested independent contexts, zero human comparisons. The v2.1 pin explicitly refers to the historical 2.1-preview commit; it is not a claim that the prior rejected brand prototype used this exact revision. These are input preparation results, not design results.

## Reliability interpretation

One excellent individual screenshot is not evidence of stability. The minimum held-out pilot requires repeated independent attempts on each task, absolute quality and task/engineering acceptance on **each** candidate attempt, and positive comparative evidence rather than merely the best handpicked run. Inspect each poor result and the distribution of failures; don't average away a repeated bad scene, drop rejected or slow runs, or rerun only an unsuccessful arm. Treat this small pilot as a gate for human product evaluation, not a statistically reliable guarantee. After a candidate is revised, freeze a new version and test on fresh, materially different tasks; reuse old tasks for regression diagnosis, not as fresh transfer evidence. Long-term stability requires observation across different task types, difficulty and model/tool environments, while preserving the original no-Skill controls.

## Separate supplemental motion scene

[FORM INDEX](../held-out-motion/README.md) adds six actual preflight-checked input bundles for object continuity, interrupted transitions and restoration. It uses the same immutable candidate/archived revision and a separate frozen common task asset. No generated or reviewed outputs. Do not mutate either frozen plan based on a different cohort.
