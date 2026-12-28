# Supplemental frozen comparison: FORM INDEX

[Common frozen brief](brief.md) · [Common original generated ceramic concept sheet](assets/form-collection.jpg) · [Input manifest](packet-inputs.json). This is an additional independent-task plan focused on the continuity of object identity, repeated/interrupted transitions, return context, reduced motion, and original art direction. It is intentionally separate from the first 12 frozen attempts in [held-out](../held-out/README.md). Do not expose this coordinator README or other arms' materials to a generator. All three arms receive the identical exact brief and asset, including the image's complete 1536 × 1024 contact sheet. No source product or real material facts are claimed.

**Actual preparation (2026-12-28):** created six isolated input bundles (two per arm) and verified the inventories of all six. The exact common brief SHA-256 is `51bca5feb87c44e4656c57d282580bcc639b783b5e76e22dc2a6ec56ec912210`; original generated image encoded as JPEG at unchanged dimensions, 354,464 bytes, SHA-256 `8739070310c9fe5ed74d19bf2a789fb105592796763e574d865c71be3fcd50e9`; common asset inventory SHA-256 `ce303a9ec62a60f6b3c9fbcf6066911056a700299be2c56c5c161c2bc171c485`.

| Arm | Bundles prepared and verified | Pinned revision |
|---|---:|---|
| Baseline | 2 | no-skill |
| Archived | 2 | `55223c54dcd61152eab3cbed8c2a313639d38e4a` |
| Candidate | 2 | `f4a0a22c8f4d9c6295b67f610ecbc2d125e09e27` |

The archived and candidate projection hashes matched the previously verified pinned runtime snapshots in [the original preparation evidence](../held-out/packet-preparation-evidence.json). All motion receipts are prepared-only; zero actual agent runs, independent contexts, completed works, or human judgments. No qualification or comparative results yet. A supplemental scene is not itself a complete multi-scene qualification. Do not combine results from unpinned or revised Skill versions.

```sh
node scripts/anye-benchmark.mjs init --tasks evaluation/held-out-motion/tasks.json --out .anye-held-out-motion --runs 2 --variants baseline,v2.1,v2.2-dis
node scripts/anye-packet.mjs --plan .anye-held-out-motion --inputs evaluation/held-out-motion --artifact ANONYMOUS_ID --out /outside/project/single-bundle --revisions /coordinator-only/revisions.json
node scripts/anye-packet.mjs verify --out /outside/project/single-bundle --receipt .anye-held-out-motion/packets.private/ANONYMOUS_ID.json
```

Use the same independence, resource/budget, blind review, actual interaction/state captures and absolute acceptance protocol as the original plan. There are now three distinct scenes (brand, professional task UI, collection motion) and 18 input bundles prepared across separate plans; artifacts and relative preferences are still absent. The current runtime corrections do not change the pinned candidate already staged in either plan.
