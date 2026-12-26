# Anye Cross-Platform Font Strategy

Windows machines do not have `SF Pro` or `PingFang SC` installed, which causes macOS-centric font stacks to fall back to Microsoft YaHei / Segoe UI and lose optical refinement.

## Bundled Open-Source Latin Variable Font
- **`InterVariable.woff2`** (SIL Open Font License 1.1, by Rasmus Andersson): bundled directly in this folder (344 KB) so Latin text & tabular numerals render identically on Windows, macOS, and Linux.
- Re-fetch or update anytime via `node scripts/fetch-fonts.mjs`.

## Recommended CJK Pairings (Self-Host or System)
For crisp Chinese/CJK rendering across Windows & Linux without shipping multi-megabyte font blobs in Git:
1. **MiSans** (Xiaomi, free for commercial use) or **HarmonyOS Sans SC** (Huawei, free for commercial use) — geometric neutral stroke weights closely matching Inter / SF Pro.
2. **Noto Sans SC / Source Han Sans** — subsetted WOFF2 via Google Fonts or `fonttools`/`cn-font-split`.
3. `fonts.css` defines a metric-matched `@font-face` fallback (`Inter Fallback` with `size-adjust: 107%`) so CLS stays near `0` during font loading.
