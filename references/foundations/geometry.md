# Geometry & material — from contour to the whole system

## 1. A rounded vertex is a curve, not a number

A straight edge has curvature κ = 0; a circular arc of radius R has κ = 1/R (signed according to orientation). Joining them with common tangents gives geometric tangent continuity (G1); the position and direction don't jump, but the curvature does. G0 is positional continuity, G1 common tangent direction, G2 common curvature as well. Parameter-space C1/C2 are related but stronger conditions on derivatives; do not conflate them with geometric continuity.

A curvature-continuous transition gradually acquires curvature, then releases it as it joins the next edge. A line–transition–arc–transition–line construction is one possibility; another is a Bézier corner with zero curvature at both straight joins and matching curvature where its segments meet. Not every squircle, Bézier rounding or marketing label guarantees mathematically G2 seams. Apple's exact proprietary path is not established here. A circular radius remains appropriate to a real circular object, pill ends, small controls, compact masks and system-native widgets. Exact G2 is a geometric property, not a guarantee that an observer prefers a shape.

For a parametric planar curve B(t), κ = det(B′, B″)/|B′|³ where B′ is nonzero. At a straight-to-curve join, need tangent alignment and κ = 0 for a G2 continuation. Midpoint joins also require equivalent tangent direction and signed curvature. Comparing rendered silhouettes matters because a smoother curve may occupy a different visual extent at the same nominal radius.

### Original reference construction (two cubic segments)

Use two mirrored cubics for a quarter turn. In normalized coordinates with the outer vertex at (0,0), P0=(0,1), P1=(0,0.68), P2=(0,0.44), P3=(0.22,0.22). The second segment is the reverse reflected across x=y: P0=(0.22,0.22), P1=(0.44,0), P2=(0.68,0), P3=(1,0). At the straight endpoint, first three control points are collinear, providing zero curvature. By reflection and the midpoint condition P2.y=2×P3.y, the midpoint tangent agrees; symmetry supplies matching signed curvature in the original consistent path orientation. This is an original illustrative construction, not an Apple path or a constant-normal offset. 0.68 and 0.22 are chosen design parameters, not measured Apple parameters. The extent e is distance from the vertex at which the corner starts, not a circle radius. The straight-to-curve and internal join properties are independently tested in the included [module](../../scripts/lib/continuous-corner.mjs). Inspect [the curve specimen](../../kits/craft-studies/continuous-corners.html).

### Open-source implementation route (verified boundary)

Prefer native or existing implementations where suitable. For SVG/clip-path shapes, [figma-squircle 1.1.0](https://github.com/phamfoo/figma-squircle) is an MIT-licensed option; our [actual package boundary experiment](../../evaluation/knowledge-studies/UI01/oss-corners/README.md) found that default smoothing becomes identical to a circular cap when the nominal radius exhausts the half-height budget. Its preserve-smoothing mode changes that shape, but one-sided cubic/arc curvature comparisons show approximate, not exact, G2 at sampled joins. Use the existing library for appropriate visual approximation; retain the analytic reference above for strict continuity. The two methods solve different problems. Do not apply circular capsule clearance formulas to a noncircular alternative without testing its actual contour.

## 2. Shape relationships: family, role, offset and hierarchy

A shape system defines more than radius tokens:

- **Semantic role:** control, content boundary, tool panel, modal, nested image, container, pill or circular avatar. Opposing roles can use different geometries; a sharp grid of records need not become rounded cards.
- **Curve family:** standard arc vs smooth transition vs fully rounded capsule. Preserve families between comparable components and across states. Set extent for the actual dimensions and clip if narrow.
- **Nested contours:** for parallel circular corners with equal inset p, Rinner = Router − p, when p ≤ Router, is exact concentricity; otherwise square or choose a new independent boundary. This avoids changing the seam thickness. Unequal inset, unrelated children, or a superelliptic/freeform contour require inspection, explicit offset or independent geometry; subtracting p from a smooth-corner extent is only an approximate visual heuristic. True normal offsets require differential geometry and must be checked, not claimed by formula.
- **Capsule:** radius = half shortest dimension for an ordinary pill; choose for appropriate role/touch, not every control. A circle reads differently from a soft rect and must serve meaning.
- **Physical context:** safe area, window corner, mask, edge-to-edge imagery, touch size, focus outline and clipping should agree. Don't make a panel visually float if it's logically attached; don't clip feedback or keyboard focus to achieve an arbitrary silhouette.

Apple describes concentric geometry and capsule sizing in [WWDC25 design system](https://developer.apple.com/videos/play/wwdc2025/356/), including keeping compact desktop controls as rounded rectangles. This is platform guidance to translate, not an instruction to force roundedness everywhere.

## 3. Platform implementation (check the actual target)

| Target | Preferred route | Fallback / truth |
|---|---|---|
| SwiftUI | `RoundedRectangle(cornerRadius: r, style: .continuous)`; native container-relative / concentric shapes when applicable on supported OS versions | System controls and native masks; do not manually copy proprietary path or claim parameter exactness across OS releases. |
| Web | `border-radius: var(--corner-extent)`; progressively enhance with `@supports (corner-shape: squircle) { ... corner-shape: squircle; }` on suitable elements. The radius property still defines the extent. Test the chosen browser and element, not just CSS syntax. | Ordinary rounded rectangle baseline. For special large illustration masks, render an owned continuous path via SVG. SVG can be sized to actual dimensions; don't stretch a square path to distorted aspect ratios. Decorative paths must not replace semantic buttons or focus. |
| Android | `androidx.graphics.shapes.CornerRounding(radius, smoothing)` in a RoundedPolygon/appropriate shape path; platform components when suitable. | Default Android/Compose RoundedCornerShape can use circular rounding; use library path explicitly if smoothing is required. Test the actual version/renderer. |

Sources: [SwiftUI RoundedRectangle](https://developer.apple.com/documentation/swiftui/roundedrectangle), [MDN corner-shape values](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/corner-shape-value) (limited availability at review; no blanket Safari/Chrome claim), [Android CornerRounding](https://developer.android.com/reference/kotlin/androidx/graphics/shapes/CornerRounding). Browser support is moving; use feature detection and screenshots. CSS squircle is a superellipse-defined shape value, not proof of equivalence to iOS or the original mathematical specimen. For HTML implementation never clip the interactive element's focus outline; if using a visual layer, keep hit target/accessible semantics on the parent. Retain borders, focus, shadows, pointer behavior, mask and reduced-motion in all fallback branches.

## 4. Material is evidence of relationships

Depth tells the user what floats, what is behind, what is manipulable, what belongs to a group. In a flat UI, a 1 px line and a change in luminance are often enough. In visual/immersive work light and occlusion can support storytelling. A shadow has direction and spread, not decorative black haze. Use one coherent model of elevation, opacity, light, edge treatment and material; transparent layers need actual contrast over real content. Add blur only if underlying context is meaningful, and have an opaque high-contrast fallback. See [Apple Materials](https://developer.apple.com/design/human-interface-guidelines/materials).

Color's role is to encode relationships and emphasis; before picking a palette assign text, background, support, semantic status and accent roles. Compare perceived lightness, not raw hue distances or arbitrary percent opacity; OKLCH is a useful control space, not automatic accessibility. When adjacent fills lack contrast, use a stronger boundary or label. Test actual composited colors and WCAG criteria. Don't use color alone for critical status; dark mode needs designed lightness and type contrast, not inversion.

## 5. Craft evidence before claiming polish

- Place comparable objects side by side with same visual extent: ordinary arc vs smooth family. Inspect true 1× and magnified silhouette, tangent seams, apparent mass and actual border/focus.
- Inspect nested corners in real render; compare edge gap with corner gap. Test narrow, large and different aspect ratios, child image clipping, corners near window edges, and keyboard focus.
- If exact G2 is claimed, verify nonzero derivatives, tangent alignment, and curvature at joins; browser appearance alone cannot prove math. If native curve path is undocumented, describe observed behavior only.
- Inspect whole screen: shape hierarchy must support the visual voice and task, not look like a collection of independent bubbles. A perfectly smooth corner cannot redeem a poor composition.


## 6. Capsule anatomy: align to geometry, then correct optically

A horizontal ordinary capsule has height H, end radius R=H/2, and two end-circle centers at (R,R) and (W−R,R). For a leading/trailing affordance intentionally located inside the circular cap (close, magnifier, arrow), put its *optical mass* around that center, not at a generic inline padding. A symmetric icon's bounding-box center may suffice; asymmetric glyphs need an optical correction. Design a dedicated end region whose inline size derives from H; keep the text lane independent, accommodate icon size, test touch targets and avoid inter-element collision. A pill with several unrelated actions or an icon that is part of a label need not use the end-circle location; preserve semantic grouping.

The visible inset at a particular height is not the rectangle padding. In a left cap with center (R,R), the inward boundary at vertical offset y from the center is:

    retreat(y) = R - sqrt(R² - y²), |y| ≤ R

If the glyph's visible half-height is a (centered), and the desired minimum horizontal clearance at its vertical extremum is g, a conservative rectangular glyph-envelope start is:

    leftInset = g + retreat(a)

For H=40 and a=12, retreat=20−sqrt(400−144)=4 px, so a desired 16 px envelope clearance produces 20 px inset. This is why a 4 px correction can be right in that specific example, not a universal 4 px rule. If the glyph isn't vertically centered, use the maximum retreat at ink top/bottom. Real glyphs aren't rectangular; use measured ink bounds, apparent space and intended relationship for final optical adjustment. For a noncircular cap, derive from actual contour x(y), not the circle formula. For a leading icon-centered cap, the text start is also constrained by the icon's right ink edge plus intended icon-label gap; choose the greater relevant constraint, not a double-counted padding. Mirror for trailing/RTL; text-only pills and icons-only circles are different roles. Dynamic type may increase H, change label lines or require a different shape.

Two concise implementation instructions:
1. Align an end-action icon to the cap's circle center, then optically calibrate actual glyph mass; derive its end slot from component height.
2. Calculate text clearance against actual curved boundary and live ink size, not bounding rectangle; account for all padding, icon gap and available width, then inspect real pixels.

Do not confuse this with copying the appearance of an Apple product. This is the shared mathematical relationship of any ordinary capsule. [Original specimen and calculator](../../kits/craft-studies/continuous-corners.html) makes the dependency on H, ink height and desired clearance explicit.

A public alternative implementation for web is the community [figma-squircle](https://github.com/phamfoo/figma-squircle), which parameterizes radius and rounding quality separately and disclaims exact Figma matching. Prefer the platform's native primitive or appropriate dependency where needed; this repo's original construction exists to demonstrate mathematical reasoning and verification, not to require one dependency or path on all surfaces.
