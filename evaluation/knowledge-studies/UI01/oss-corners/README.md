# Open-source boundary verification: corners

This experiment does not reimplement the corner geometry. It installs and exercises [figma-squircle](https://github.com/phamfoo/figma-squircle), v1.1.0, MIT, using a locked dependency and the upstream `getSvgPath`. The project explicitly says its output is not guaranteed to match Figma. It is not Apple's curve.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node verify.mjs
```

The four [specimens](specimens.svg) are generated directly from the upstream SVG paths, with a common 120 × 56 box magnified two times. All seven raw paths and one-sided curvature comparisons are provided in [results.json](results.json). The script checks the actual serialized output, not just documentation.

## What the open-source implementation teaches

- **A shape's transition needs space.** The upstream code caps equal corner radii by half the shortest dimension and computes the nominal transition extent as radius × (1 + smoothing). Default mode reduces smoothing when the available budget is insufficient. In this sample a radius of 12 and smoothing .6 produces a different path from a circular round; at radius 28 (half of 56), default .6 is **exactly the same emitted path** as zero smoothing. This is a mechanism, not a recommended radius.
- **Preserving smoothness is a different geometric choice.** The library's `preserveSmoothing` adjusts cubic controls when budget is exhausted. At r=28, .6 with this option changes the emitted shape. Do not assume the endpoint of this shape remains an exact semicircle; the capsule circular end-center/edge-retreat formula applies only to an actual circular capsule. Re-evaluate glyph/icon clearances using the actual contour.
- **Smooth appearance is not a proof of G2.** For r=12, s=.6, the first cubic endpoint curvature derived from serialized control points is approx .12253 per unit, while the following circular arc is .08333 per unit (ratio ≈1.47). For r=28 with preserve smoothing, the ratio is ≈1.05. These direct numerical counterexamples show this approximation is not strictly curvature-equal at that join for these cases. Exact curvature continuity is a stronger constraint than visual smoothness. Rounded four-decimal path coordinates produce small numerical error; these differences are much larger than the precision alone would plausibly account for. This test does not claim a full parametric proof, certify every join, or judge visual preference.

## Transfer decision

Prefer platform-native continuous-corner APIs where they meet the design and accessibility needs; where browser support, masks, responsive dimensions or nonuniform radii require more control, consider the open-source path implementation. Test actual browser support and rendering, border/shadow/clip/focus consistency, content clearance, and the geometric states that really occur. Use the original analytical G2 study in `kits/craft-studies/continuous-corners.html` if the job explicitly requires strict curvature continuity rather than a visually similar shape. The tutorial and test serve different purposes; neither is a universal aesthetic prescription.

The SVG is a generated geometry specimen, not a human preference or actual browser rendering claim. No independent vote, benchmark win, Apple parity, or user preference follows from these calculations.
