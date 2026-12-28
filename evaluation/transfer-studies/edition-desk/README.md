# Fieldnotes — Edition Desk

Original editorial planning scene: choose three ready-to-print stories (out of 12) with a combined maximum of 5,000 words. It is a self-authored transfer study, not a held-out independent benchmark or a clone of an existing workbench. All content is fictional.

## Implementation provenance

- **Reused:** `@tanstack/table-core@8.21.3` (MIT, [tagged package](https://github.com/TanStack/table/blob/v8.21.3/packages/table-core/package.json)). Browser UMD distribution actually drives row model, filtering, sorting, stable domain IDs and selection. It does not supply any visual components. Two fonts, IBM Plex Sans and Newsreader, are installed via Fontsource 6.0.1 (OFL-1.1). The immutable dependency lock records versions, licenses and integrity. No vendor bundles committed; install preserves upstream license files.
- **Design pattern reference:** [IBM Carbon data tables](https://v10.carbondesignsystem.com/components/data-table/usage/), not copied styling. Comparable values get aligned columns; search and status filters reveal cases; selection remains independent of the visible subset. Because the user is planning an edition rather than applying a generic batch action, a proportional word budget and a persistent selected-story panel provide a more informative destination.
- **Original design:** warm paper, compact editorial hierarchy, readable operational typography, uninterrupted inventory rows, task-specific side panel and mobile allocation summary. No decoration is needed where title, state and length are the evidence. All visual treatments are hypotheses for this fictional context, not skill defaults. A story-focused publishing site would benefit from imagery and a different content hierarchy.
- **Native capability:** HTML table, search, checkboxes and buttons with labels, keyboard support, ARIA sort state, local save, CSS reduced-motion fallback. Do not use a complex motion or component library for this simple experience. Draft and print-ready status remain explicit.

## Run

From this directory, install locked dependencies:

```sh
npm ci --ignore-scripts --no-audit --no-fund
```

Open `index.html` locally in a modern browser. The prototype uses the package UMD entry and local fonts; no third-party requests are needed after installation. Save is browser-local only (if storage is unavailable, the UI reports it); no publication action, shared backend, permission system, drag ordering or real editorial workflow is implied.

From the repository root with Chrome available:

```sh
node evaluation/transfer-studies/edition-desk/verify.mjs
```

The verifier uses the existing project's CDP engine instead of building another browser-testing tool. It tests actual row identity, filtered selections, sort, invalid/valid budget, keyboard, persistence, responsive overflow, font loading and screenshots. Initial local npm installation succeeded and syntax was checked, but the Windows browser process exited before CDP; the attempted local browser run is not counted as a pass.

### First real browser iteration, retained findings

[Run 52309624454](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52309624454) at `d21a872b2fed026d4a3e0989dc66a7686f66a45b`: the three locked dependencies actually installed on the runner; **70 authored browser assertions passed** at 1440×1000, 820×1000, 390×844. The coordinator reviewed initial desktop, ready/sorted/selected desktop, mobile viewport and valid mobile full-page captures. The comparison inventory and selection survived sorting/filtering and reloaded local state, while the mobile fixed allocation strip kept selection/budget visible. The review found a one-word deck wrap on desktop, unnecessary repeated remaining-story message, and a narrow mobile lineup panel that failed to align with inventory. These are concrete visual/craft defects despite the functional pass. Second pass shortens the text, eliminates duplication, expands the touchable label, and aligns the mobile lineup; new geometry assertions are added. No independent rating is implied.

Before: [desktop initial](evidence/v1-desktop-initial.jpg) · [mobile valid lineup](evidence/v1-mobile-valid.jpg).

### Second actual iteration

[Run 52310165586](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52310165586) at `e28318f59ee2c55b534b5bf75a87401198a488b5`: **74 assertions passed**, adding a 24×44 CSS-pixel minimum expanded checkbox label across all three widths and edge alignment for mobile lineup. All four images were reviewed: the shortened deck fits on desktop; the panel is aligned on mobile and the duplicate slot message is removed. The desktop remains task-oriented without generic dashboard cards. The mobile full-page capture includes the fixed allocation strip at its live viewport position (not a static document footer); an additional actual mobile lineup viewport and anchor reachability test are planned to avoid treating that full-page capture as a literal user screen.

After: [desktop initial](evidence/v2-desktop-initial.jpg) · [desktop valid](evidence/v2-desktop-valid.jpg) · [mobile initial viewport](evidence/v2-mobile-viewport.jpg) · [mobile valid full-page](evidence/v2-mobile-valid.jpg). [CI PNG originals, JPG review images and check results archive](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52310165586/artifacts/18056831633); runner reported 1,158,907 bytes. Transported JPG runner SHA-256:

| Capture | Runner checksum |
|---|---|
| desktop initial | `a27ca7832220fc649ce422ce5c012a2838dcd190d2cf74cdac9277b828d678e5` |
| desktop valid | `90bc97d6e9c7ecec8c5f457b6e8b0c489998f609ca79d65107ec552de9296d6a` |
| mobile viewport | `7f04a3d38e037925c7e5fc570d8f9737278d4e684360c4e16f53753f466da76f` |
| mobile valid | `1d897402cd36deddf9e4988dee88ab0216db85c8c758ddcb1c978d615af56837` |

## Quality boundary

This is an authored experiment: it can establish reuse and verified interaction behavior, not independent improvement from enabling the skill. No subjective visual rating or user preference is inferred. Wait for actual viewport captures and inspect before describing the visual result; iterate problems and preserve the failure history.
