# Anye cross-platform font strategy

Fonts are a design decision, not a generic style signature. Use the existing project's type system first. An English/Latin font stack does not define Chinese glyphs, punctuation, line breaking, or reading rhythm.

## Bundled Latin variable font

- `InterVariable.woff2` (SIL Open Font License 1.1, by Rasmus Andersson), bundled in this folder. The bundled file is the reproducible font identity; OS rasterization, font shaping, optical sizing and device resolution may still differ.
- Re-fetch or update via `node scripts/fetch-fonts.mjs`. Re-check typography metrics after replacing the binary. On platforms where assets are absent, legitimate local/platform fonts remain fallbacks.

## Scoped metric fallback

The previous `Inter Fallback` rule applied 107% size, 90% ascent, and 22% descent overrides to three different fonts and asserted no layout shift. The [UI03 study](../../references/knowledge-core/studies/UI03-TYPOGRAPHY-OPTICS.md) measures seven actual font files and demonstrates why that assertion was unsupported.

`fonts.css` now uses the bundled variable font first and restricts the approximate metric override to the **Arial regular** local face. A default-instance x-height calculation gives approximately 105.3%, with 92.0% ascent / 22.9% descent / 0% line gap estimates for Inter's selected target metrics. These are **preview candidates**, not a browser-validated layout-shift optimization. They match neither all character advances nor Inter's optical-size and weight variations. Real rendered text, long copy, swap behavior and zoom must still be checked. If the installed Arial is absent, other font families use their natural metrics.

## CJK and mixed-language use

Choose a Chinese font with appropriate regional characters, punctuation, stroke distribution, and license (e.g. evaluate Noto Sans SC / Source Han Sans or available platform families). Prefer self-hosted assets when consistent identity is needed and licenses allow it. Do not forcibly replace the user's language or font choices.

- Use semantic roles, actual glyph metrics and line measure rather than copying a Latin type scale into Chinese without review.
- Test browser/system fallback, language metadata, long labels, wrapping, text enlargement and spacing overrides.
- Use [font measurement script](../../evaluation/knowledge-studies/UI03/font-metrics.mjs) when comparing font identities. Those measurements are geometric evidence only, not an accessibility or visual-quality guarantee.
