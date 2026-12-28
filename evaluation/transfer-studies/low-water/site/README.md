# LOW WATER — original responsive web interpretation

A self-authored, first-principles transfer exercise based on the independent static poster and participant information invitation in the parent study. Fictional exhibition, dates, location and events. The photograph is generated concept material, not an actual documentary claim. The sample is deliberately unrelated to the frozen SILL and Studio evaluation tasks.

- **Art direction:** human scale against a moving shoreline; stable shifted wordmark, purposeful use of the photographic subject, warm paper and dark blue-green information surface. Across media, preserve the identity and meaning, not a fixed composition.
- **Information hierarchy:** broad exhibition purpose and visual character first; then a concrete, legible programme and specific session details; then explicit fictional/visit context. A dense list is appropriate for comparing dates and activities; no generic dashboard cards or pretend booking.
- **Interaction and motion:** day filters update actual visible sessions and count, and preserve an expanded session when switching away and back. The selected filter's waterline moves to represent the current choice; content updates immediately. Rapid retargeting and reduced-motion fallback are tested by the browser verifier. Native details support keyboard and no-script disclosure; filtered lists remain a functional enhancement.
- **Production boundaries:** this is an original website prototype, not a real event or deployment. No actual registration, conversion, audience, human aesthetic preference or independent skill uplift is measured. It is not a substitute for frozen benchmark comparisons.

Open site/index.html from the checkout, or run the actual Chromium verifier from repo root (working Chrome required):
```sh
node evaluation/transfer-studies/low-water/site/verify.mjs
```
Cycle desktop (1440 × 1000), tablet (768 × 1024), mobile (390 × 844); save real initial full/viewport and programme-state captures and tested results. Optionally use ANYE_EVIDENCE_OUT=/path/to/evidence. The font files in fonts/ are WOFF encodings of the original Barlow Condensed and Space Grotesk typefaces and include their SIL Open Font Licenses. The verifier performs authored state checks; it cannot certify taste.

Initial local static asset/syntax validation passed. Actual browser and visual review pending until CI evidence has been fetched and inspected.

### First actual CI iteration (failure retained)

[Run 52255030513](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52255030513) at `927866a4d68826f4b36830e5f819188b24a9e887`: desktop browser reached the keyboard activation check after loading assets, initial/rapid filter, anchor and expanded detail-state checks. The verifier observed the Saturday filter still active rather than All Days after an attempted Enter event. The run failed at this assertion before completing the remaining viewports; do not count this as verified keyboard accessibility or a full site pass. Separately, the screenshot text transport failed because ffmpeg was absent. [Actual partial render archive](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52255030513/artifacts/18031789534) (6,242,794 bytes; reported archive digest sha256:ee2553f44c37d29e9babbb1a158a89dfc183e6b67217c7201daf95e2d5d39827) was retained. All 53 general tests and the prior two lab render steps still passed. No visual review is implied by archived file presence.

Next iteration checks real button focus, sends native Space keyboard input and records actual trusted click events rather than replacing keyboard input with JavaScript click. Also checks the observed person region against the calculated source crop at actual dimensions, using the known approximate subject region of this generated image only. The image format conversion in CI is to preserve render review evidence, not to stylize or modify the artwork.
