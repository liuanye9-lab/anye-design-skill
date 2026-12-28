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

Initial static validation passed. The third actual CI iteration subsequently passed, and the selected browser-rendered images were retrieved, hash-verified and visually inspected; see below.

### First actual CI iteration (failure retained)

[Run 52255030513](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52255030513) at `927866a4d68826f4b36830e5f819188b24a9e887`: desktop browser reached the keyboard activation check after loading assets, initial/rapid filter, anchor and expanded detail-state checks. The verifier observed the Saturday filter still active rather than All Days after an attempted Enter event. The run failed at this assertion before completing the remaining viewports; do not count this as verified keyboard accessibility or a full site pass. Separately, the screenshot text transport failed because ffmpeg was absent. [Actual partial render archive](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52255030513/artifacts/18031789534) (6,242,794 bytes; reported archive digest sha256:ee2553f44c37d29e9babbb1a158a89dfc183e6b67217c7201daf95e2d5d39827) was retained. All 53 general tests and the prior two lab render steps still passed. No visual review is implied by archived file presence.

Next iteration checks real button focus, sends native Space keyboard input and records actual trusted click events rather than replacing keyboard input with JavaScript click. Also checks the observed person region against the calculated source crop at actual dimensions, using the known approximate subject region of this generated image only. The image format conversion in CI is to preserve render review evidence, not to stylize or modify the artwork.


### Third actual CI iteration (success)

[Run 52255489495](https://github.com/liuanye9-lab/anye-design-skill/actions/runs/52255489495) at `8e872379b1cc5dbae5987d4a56cc46bf710f9562` completed all 53 general tests and the LOW WATER website verifier. Actual 1440 × 1000, 768 × 1024 and 390 × 844 viewports had loaded images and three loaded font faces, no horizontal overflow, and the known approximate human subject region inside the calculated image crop. Rapid day switches ended in the correct session list and count; the expanded walk details were restored after switching away and back; native, trusted Space keyboard activation was verified on a focused filter; reduced motion reached zero-duration animation.

- [Desktop full-page render](../evidence/site/ci-desktop-full.jpg), 1440 × 2108
- [Mobile full-page render](../evidence/site/ci-mobile-full.jpg), 390 × 2358
- [Mobile selected Saturday and expanded session](../evidence/site/ci-mobile-programme.jpg), 390 × 844
- [Exact image hashes and shared actual CI archive](../../../../evaluation/knowledge-studies/CI-RENDER-EVIDENCE.md)

Coordinator visual observations: the shifted mark and shoreline establish the exhibition identity; the small figure remains completely visible in both crops, and the mobile arrangement puts the purpose and event logistics before a legible photograph. The dark programme presents a single continuous comparison list rather than independent cards, with date, session and type easy to distinguish in the captured states. The mobile selected/expanded screenshot confirms the actual content and its grouping. No obvious unintended clipping was seen in these three captures. Remaining concerns: intentional offset may look like misalignment to a viewer, the small figure may not be recognized, and a quiet single-image art direction may not create enough interest. These are unverified audience/taste hypotheses. The test did not observe human search, measured frame timing, all accessibility requirements, real conversion, or comparative Skill advantage.
