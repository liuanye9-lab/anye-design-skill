# LOW WATER — original case-to-craft transfer specimen

**Status:** exploratory, self-authored and self-reviewed. Not one of the frozen held-out trials and not evidence of skill-caused quality advantage. No real event, geography, booking, or actual attendance is represented. The fictional event's dates and venue are creative assumptions. All original visual assets and composition are separate from the referenced works.

## Brief and applied decision

Design a contemporary environmental arts exhibition about the changing boundary of an estuary. The poster is an attraction/recognition touchpoint; the phone-sized invite is a participant's session reference. Neither is a website or motion deliverable; there is no interaction to test in these print/digital graphic artifacts.

**Creative thesis:** a landscape's edge is a condition, not a fixed line. Design one memorable, readable identity derived from the idea of changing levels, and let an image of a human facing the shoreline make it concrete. Use an expressive title selectively; use direct, practical language for participation information.

- DEMO offered the principle of behavior/identity tied to the subject, not its style. Original LOW WATER mark uses two different stable baselines. This is an intentional difference, not a justification for arbitrarily misaligned UI text. No moving behavior is implemented or claimed.
- Legible London's information architecture inspired distinct information order at each touchpoint. Poster: event identity, theme and photograph first, dates/venue and next event information adjacent. Phone: event identity is reduced, the session, time and meeting point precede the image. No real navigation or route-map claim.
- From Vitsœ, the communication of a relevant, concrete next action is more useful than atmosphere alone. A specific guided session replaces vague marketing. The event does not exist, so there is no fabricated registration or clickable link.

## Final renders

| Poster — 1400 × 1960 | Invitation — 780 × 1688 |
|---|---|
| [Open poster](evidence/poster.jpg) | [Open phone-sized invitation](evidence/invitation.jpg) |

The photograph was generated specifically for this specimen (not sourced from a professional case, not actual documentary evidence). The standing person and shoreline remain within both intentional crops. The image is retained in [assets/estuary.jpg](assets/estuary.jpg), encoded from the original image-generation output. Typography and composition are independently authored in [render.py](render.py).

## Actual inspection and revision

First render inspected at full-page size. Poster repeated the date in its masthead and footer; removed the redundant date from its masthead and made the year clear in the larger event date. Mobile initially followed the poster's picture-first order: this contradicted the participant-reference task. Revised to put the session name, time, cost and meeting point before the photo, reduce the brand mark, and preserve the mark's baseline offset. Inspected both final render files visually: no obvious text clipping or overlap; human figure and the river boundary present in both, and readable labels on solid high-contrast backgrounds. The invitation's info block uses the same dark ink/ochre accents as the poster without duplicating its hierarchy.

**Remaining critique:** the offset typography could read as a layout error to some viewers; test recognition and perceived intent rather than assume it conveys tidal change. The event invite lacks a real address, travel/accessibility info, registration or schedule changes because the project is fictional; it is a promotional proof, not a complete operational service. The person in the generated image is quite small, intentionally for scale; test the poster at actual distance and the invitation on an actual phone. These are non-browser static proofs, not actual mobile UI/viewport evidence. The image is synthetic; production would need an actual location photograph or explicitly identified artistic illustration. No target audience comprehension/recall, human preference, motion, baseline comparison or production accessibility has been measured.

## Reproduction

With Python 3, ReportLab, Poppler, Barlow Condensed Bold and Space Grotesk Regular/Bold (OFL fonts; install from their respective open-source font projects or accessible font directories):
```sh
python render.py --font-dir /path/to/font-directory --out /tmp/low-water
pdftoppm -r 144 -jpeg -jpegopt quality=89 -singlefile /tmp/low-water/poster.pdf evidence/poster
pdftoppm -r 144 -jpeg -jpegopt quality=89 -singlefile /tmp/low-water/invitation.pdf evidence/invitation
```
The intermediate PDFs are 700 × 980 and 390 × 844 pt, one page each; the final published files are Poppler raster outputs, not screenshots. The source includes boundary assertions for text and title separation; the generated PDFs were opened via pdfinfo, invitation text extracted via pdftotext, and final images opened for visual inspection. These checks cannot certify taste.

SHA-256 for the checked artifacts:
- estuary.jpg: `1a98d9391f61de0a1ee58323bdf9a8dae27ed5eebcae2e27063c1ac3c5493442`
- invitation.jpg: `43d0b3a83562cfecc1e1e8c9987c5bb561e1d557acb4221543be2b16929060a3`
- poster.jpg: `ffd6efecbb6523bf97741abb0619a12324a6214c47eec08d727226f236f26b5a`

## How a human can judge this artifact

Given the two final images, first say in your own words what they communicate. On the poster, does the visual character belong to the particular subject, or merely feel like generic tasteful editorial design? On the invite, what are the session/time/place, and how easy are they to find? Which decisions would you preserve or remove? Is the artwork independently good enough, regardless of the study's rationale? The answers are hypotheses to collect, not fabricated feedback. The specimen does not qualify the Skill; qualification requires the separate frozen repeated comparisons.

## Responsive web transfer

A [runnable original website](site/index.html) extends the same identity across an exhibition landing area and an interactive programme; [design and verification notes](site/README.md). It is a self-authored transfer specimen, not part of the blinded trial. Actual true-viewport browser tests and coordinator visual review of three retrieved captures passed for the inspected interactions and layout; see linked notes for the failed earlier iteration, exact screenshot links and remaining critique. No human aesthetic judgment or Skill comparative advantage is implied.
