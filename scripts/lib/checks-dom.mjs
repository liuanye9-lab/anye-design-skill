/**
 * Gate 1 DOM Probes: Geometry, Optics (APCA & Typography), and UX Ergonomics.
 * Collects measured rendered data from the live browser, then runs deterministic analysis in Node.
 */

import { calcAPCA, compositeLayers, formatRgb, getApcaThreshold, parseCssColor } from "./apca.mjs";

const BROWSER_DOM_PROBE = String.raw`(() => {
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  const sw = document.documentElement.scrollWidth;

  function cssPath(el) {
    if (!el || el.nodeType !== 1) return "";
    if (el.id) return "#" + el.id;
    const tag = el.tagName.toLowerCase();
    const cls = typeof el.className === "string"
      ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).join(".")
      : "";
    return cls ? tag + "." + cls : tag;
  }

  function isVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    let cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.hasAttribute("hidden")) return false;
      const c = getComputedStyle(cur);
      if (c.display === "none" || c.visibility === "hidden" || parseFloat(c.opacity) <= 0.02) return false;
      cur = cur.parentElement;
    }
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    // Detect sr-only clip patterns
    if (r.width <= 1.5 && r.height <= 1.5 && cs.overflow === "hidden") return false;
    return true;
  }

  function hasVisibleBorder(cs) {
    const bw = parseFloat(cs.borderTopWidth) || parseFloat(cs.borderLeftWidth) || 0;
    if (bw <= 0 || cs.borderTopStyle === "none") return false;
    return cs.borderTopColor !== "rgba(0, 0, 0, 0)" && cs.borderTopColor !== "transparent";
  }

  function isTransparent(colorStr) {
    if (!colorStr || colorStr === "transparent" || colorStr === "rgba(0, 0, 0, 0)") return true;
    const m = colorStr.match(/rgba\([^,]+,[^,]+,[^,]+,\s*([0-9.]+)\s*\)/);
    return m ? parseFloat(m[1]) <= 0.01 : false;
  }

  const all = Array.from(document.querySelectorAll("body *")).filter(isVisible);

  // 1. Horizontal overflow + offending elements
  const overflowOffenders = [];
  if (sw > vw + 1) {
    for (const el of all) {
      const r = el.getBoundingClientRect();
      if (r.right > vw + 2) {
        overflowOffenders.push({
          selector: cssPath(el),
          right: Math.round(r.right),
          viewportWidth: vw,
        });
        if (overflowOffenders.length >= 5) break;
      }
    }
  }

  // 2. Clipped text (overflow hidden cutting text without ellipsis/scroll)
  const clippedTexts = [];
  for (const el of all) {
    const cs = getComputedStyle(el);
    if (cs.overflowX === "hidden" || cs.overflowY === "hidden") {
      const hasDirectText = Array.from(el.childNodes).some(
        (n) => n.nodeType === 3 && n.textContent.trim().length > 0
      );
      if (!hasDirectText) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) continue;
      const horizClip = el.scrollWidth > el.clientWidth + 3 && cs.textOverflow !== "ellipsis";
      const vertClip = el.scrollHeight > el.clientHeight + 4 && cs.webkitLineClamp === "none";
      if (horizClip || vertClip) {
        clippedTexts.push({
          selector: cssPath(el),
          text: el.textContent.trim().slice(0, 50),
          client: el.clientWidth + "x" + el.clientHeight,
          scroll: el.scrollWidth + "x" + el.scrollHeight,
        });
        if (clippedTexts.length >= 8) break;
      }
    }
  }

  // 3. Concentric radius audit (BC-03)
  const concentricMismatches = [];
  for (const child of all) {
    const parent = child.parentElement;
    if (!parent || parent === document.body || parent === document.documentElement) continue;
    const cCs = getComputedStyle(child);
    const pCs = getComputedStyle(parent);
    const outerR = parseFloat(pCs.borderTopLeftRadius) || 0;
    const innerR = parseFloat(cCs.borderTopLeftRadius) || 0;
    if (outerR < 6 || innerR < 4) continue;
    const cRect = child.getBoundingClientRect();
    const pRect = parent.getBoundingClientRect();
    // Skip capsule pills (radius >= half height)
    if (innerR >= Math.min(cRect.width, cRect.height) / 2 - 1) continue;
    if (outerR >= Math.min(pRect.width, pRect.height) / 2 - 1) continue;
    // Child must be visually bounded (bg different from parent, border, or media)
    const childHasSurface =
      child.tagName === "IMG" ||
      child.tagName === "VIDEO" ||
      hasVisibleBorder(cCs) ||
      (!isTransparent(cCs.backgroundColor) && cCs.backgroundColor !== pCs.backgroundColor);
    const parentHasSurface = hasVisibleBorder(pCs) || !isTransparent(pCs.backgroundColor);
    if (!childHasSurface || !parentHasSurface) continue;

    const dx = cRect.left - pRect.left - (parseFloat(pCs.borderLeftWidth) || 0);
    const dy = cRect.top - pRect.top - (parseFloat(pCs.borderTopWidth) || 0);
    // Only check children sitting near the parent's top-left corner
    if (dx < 2 || dy < 2 || dx > 36 || dy > 36 || Math.abs(dx - dy) > 8) continue;
    const pad = Math.round((dx + dy) / 2);
    const expectedInner = Math.max(0, outerR - pad);
    const delta = Math.abs(innerR - expectedInner);
    if (delta > 3) {
      concentricMismatches.push({
        parent: cssPath(parent),
        child: cssPath(child),
        outerRadius: Math.round(outerR),
        padding: pad,
        actualInnerRadius: Math.round(innerR),
        expectedInnerRadius: Math.round(expectedInner),
        delta: Math.round(delta),
      });
      if (concentricMismatches.length >= 6) break;
    }
  }

  // 4. Spacing scale compliance + dual spacing ownership (BC-01)
  const offGridSpacing = [];
  const dualOwnership = [];
  for (const el of all) {
    const cs = getComputedStyle(el);
    const isLayoutContainer =
      cs.display.includes("flex") ||
      cs.display.includes("grid") ||
      ["SECTION", "MAIN", "ARTICLE", "HEADER", "FOOTER", "ASIDE", "NAV"].includes(el.tagName);

    if (isLayoutContainer) {
      const checks = [
        ["paddingTop", parseFloat(cs.paddingTop)],
        ["paddingBottom", parseFloat(cs.paddingBottom)],
        ["paddingLeft", parseFloat(cs.paddingLeft)],
        ["paddingRight", parseFloat(cs.paddingRight)],
        ["rowGap", parseFloat(cs.rowGap)],
        ["columnGap", parseFloat(cs.columnGap)],
      ];
      for (const [prop, val] of checks) {
        if (!Number.isFinite(val) || val <= 2) continue;
        // Only check exact integer values (ignore fluid clamp() fractions)
        if (!Number.isInteger(val)) continue;
        if (val % 4 !== 0 && val !== 6) {
          offGridSpacing.push({ selector: cssPath(el), property: prop, value: val });
          if (offGridSpacing.length >= 8) break;
        }
      }
    }

    // Dual ownership: flex/grid parent with gap + child margin on same axis
    if (cs.display.includes("flex") || cs.display.includes("grid")) {
      const isCol = cs.display.includes("flex") ? cs.flexDirection.startsWith("column") : true;
      const gapVal = isCol ? parseFloat(cs.rowGap) : parseFloat(cs.columnGap);
      if (Number.isFinite(gapVal) && gapVal >= 4) {
        const children = Array.from(el.children).filter(isVisible);
        for (const ch of children) {
          const chCs = getComputedStyle(ch);
          const m1 = isCol ? parseFloat(chCs.marginTop) : parseFloat(chCs.marginLeft);
          const m2 = isCol ? parseFloat(chCs.marginBottom) : parseFloat(chCs.marginRight);
          // Skip auto margins (common for pushing nav items)
          if ((m1 >= 4 && m1 < 120) || (m2 >= 4 && m2 < 120)) {
            // Exclude headings intentionally adding extra top separation above new sections
            const isHeadingTopOnly = /^H[1-6]$/.test(ch.tagName) && m1 >= 4 && m2 < 4;
            if (!isHeadingTopOnly) {
              dualOwnership.push({
                parent: cssPath(el),
                child: cssPath(ch),
                parentGap: Math.round(gapVal),
                childMargin: Math.round(Math.max(m1, m2)),
              });
              break;
            }
          }
        }
      }
    }
    if (dualOwnership.length >= 6) break;
  }

  // 5. Heading proximity inversion (BC-01): heading closer to previous sibling than next sibling
  const headingProximityErrors = [];
  for (const h of all) {
    if (!/^H[1-6]$/.test(h.tagName)) continue;
    const prev = h.previousElementSibling;
    const next = h.nextElementSibling;
    if (!prev || !next || !isVisible(prev) || !isVisible(next)) continue;
    const hR = h.getBoundingClientRect();
    const pR = prev.getBoundingClientRect();
    const nR = next.getBoundingClientRect();
    // Ensure vertical stacking (same column)
    if (pR.bottom > hR.top + 4 || nR.top < hR.bottom - 4) continue;
    const topGap = Math.round(hR.top - pR.bottom);
    const bottomGap = Math.round(nR.top - hR.bottom);
    if (bottomGap > topGap + 2) {
      headingProximityErrors.push({
        selector: cssPath(h),
        text: h.textContent.trim().slice(0, 40),
        topGap,
        bottomGap,
      });
    }
  }

  // 6. Optics & Typography: text samples for APCA + tiny text + tight line-height + wide measure
  const textSamples = [];
  const tinyTexts = [];
  const tightLineHeights = [];
  const wideMeasures = [];
  const bodyBg = getComputedStyle(document.body).backgroundColor;
  const htmlBg = getComputedStyle(document.documentElement).backgroundColor;

  for (const el of all) {
    const directText = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent.trim())
      .join(" ")
      .trim();
    if (!directText) continue;

    const cs = getComputedStyle(el);
    const fontSize = parseFloat(cs.fontSize) || 16;
    const fontWeight = parseInt(cs.fontWeight, 10) || 400;
    const lineHeightPx = parseFloat(cs.lineHeight);
    const rect = el.getBoundingClientRect();
    const isDisabled = el.matches(":disabled, [aria-disabled='true']") || !!el.closest(":disabled, [aria-disabled='true']");

    // Collect ancestor background stack bottom-to-top for APCA
    const bgStack = [];
    let cur = el;
    let effectiveOpacity = 1;
    let hasBgImage = false;
    while (cur && cur.nodeType === 1) {
      const c = getComputedStyle(cur);
      effectiveOpacity *= parseFloat(c.opacity) || 1;
      if (c.backgroundImage && c.backgroundImage !== "none") hasBgImage = true;
      if (!isTransparent(c.backgroundColor)) {
        bgStack.unshift(c.backgroundColor);
      }
      cur = cur.parentElement;
    }
    if (!isTransparent(htmlBg)) bgStack.unshift(htmlBg);
    if (!isTransparent(bodyBg) && bgStack[0] !== bodyBg) bgStack.unshift(bodyBg);

    const isBodyCopy = ["P", "LI", "DD", "BLOCKQUOTE"].includes(el.tagName) && el.textContent.trim().length >= 40;
    // Skip intentionally dimmed inactive slides (opacity < 0.55) or elements over background photos/gradients where solid bg is unknown
    if (!isDisabled && effectiveOpacity >= 0.55 && !hasBgImage && textSamples.length < 120) {
      textSamples.push({
        selector: cssPath(el),
        text: directText.slice(0, 45),
        fg: cs.color,
        bgStack,
        opacity: effectiveOpacity,
        fontSize,
        fontWeight,
        isBodyCopy,
      });
    }

    if (fontSize < 12 && !isDisabled && tinyTexts.length < 8) {
      tinyTexts.push({
        selector: cssPath(el),
        fontSize: Math.round(fontSize * 10) / 10,
        text: directText.slice(0, 40),
      });
    }

    // Tight line-height floor (< 1.35) applies only to body-sized prose (<= 18px), never large display subheads
    if (
      ["P", "LI", "DD", "BLOCKQUOTE"].includes(el.tagName) &&
      fontSize <= 18 &&
      el.textContent.trim().length >= 40 &&
      Number.isFinite(lineHeightPx)
    ) {
      const ratio = lineHeightPx / fontSize;
      if (ratio < 1.35 && tightLineHeights.length < 6) {
        tightLineHeights.push({
          selector: cssPath(el),
          fontSize: Math.round(fontSize),
          lineHeightRatio: Math.round(ratio * 100) / 100,
          text: directText.slice(0, 40),
        });
      }
    }

    if (
      el.tagName === "P" &&
      el.textContent.trim().length >= 80 &&
      Number.isFinite(lineHeightPx) &&
      rect.height >= lineHeightPx * 1.8
    ) {
      const text = el.textContent.trim();
      const cjkCount = (text.match(/[\u4e00-\u9fff]/g) || []).length;
      const isCJK = cjkCount / text.length > 0.3;
      const estCharsPerLine = isCJK ? rect.width / fontSize : rect.width / (fontSize * 0.52);
      const limit = isCJK ? 48 : 85;
      if (estCharsPerLine > limit && wideMeasures.length < 6) {
        wideMeasures.push({
          selector: cssPath(el),
          widthPx: Math.round(rect.width),
          estCharsPerLine: Math.round(estCharsPerLine),
          limit,
          isCJK,
        });
      }
    }
  }

  // 7. Mobile input zoom (< 16px)
  const smallInputs = [];
  for (const el of all) {
    if (!el.matches("input, textarea, select")) continue;
    const type = (el.getAttribute("type") || "text").toLowerCase();
    if (["checkbox", "radio", "range", "hidden", "color", "file", "submit", "button"].includes(type)) continue;
    const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    if (fs < 16) {
      smallInputs.push({ selector: cssPath(el), fontSize: Math.round(fs * 10) / 10 });
    }
  }

  // 8. Broken images (skip below-fold lazy-loaded images not yet fetched by browser)
  const brokenImages = [];
  for (const img of document.querySelectorAll("img")) {
    if (!isVisible(img)) continue;
    const r = img.getBoundingClientRect();
    const isOffscreenLazy = (img.loading === "lazy" || img.getAttribute("loading") === "lazy") && r.top > vh * 1.4;
    if (isOffscreenLazy) continue;
    if (img.complete && img.naturalWidth === 0) {
      brokenImages.push({ selector: cssPath(img), src: (img.getAttribute("src") || "").slice(0, 80) });
    }
  }

  // 9. Emoji used as UI icons inside interactive controls
  const emojiIcons = [];
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const el of all) {
    if (!el.matches("button, a, [role='button'], [role='tab'], nav *")) continue;
    const directText = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent)
      .join("");
    if (emojiRe.test(directText)) {
      emojiIcons.push({ selector: cssPath(el), text: directText.trim().slice(0, 35) });
      if (emojiIcons.length >= 6) break;
    }
  }

  // 10. Touch targets & unlabeled controls (BC-12)
  const smallTargets = [];
  const unlabeledControls = [];
  const divClickHandlers = [];

  for (const el of all) {
    if (el.matches("button, a[href], input, select, textarea, [role='button'], [role='tab'], summary")) {
      const r = el.getBoundingClientRect();
      // Exempt pure inline text links inside prose paragraphs
      const isInlineProseLink = el.tagName === "A" && !!el.closest("p, li, dd, blockquote") && getComputedStyle(el).display === "inline";
      if (!isInlineProseLink) {
        smallTargets.push({
          selector: cssPath(el),
          width: Math.round(r.width),
          height: Math.round(r.height),
          text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30),
        });
      }

      // Accessible name check
      const ariaLabel = (el.getAttribute("aria-label") || "").trim();
      const ariaLabelledBy = (el.getAttribute("aria-labelledby") || "").trim();
      const title = (el.getAttribute("title") || "").trim();
      if (el.matches("input, select, textarea")) {
        const type = (el.getAttribute("type") || "text").toLowerCase();
        if (!["hidden", "submit", "button"].includes(type)) {
          const id = el.id;
          const hasLabel =
            (id && document.querySelector('label[for="' + CSS.escape(id) + '"]')) ||
            !!el.closest("label") ||
            !!ariaLabel ||
            !!ariaLabelledBy;
          if (!hasLabel) {
            unlabeledControls.push({ selector: cssPath(el), kind: "form-field" });
          }
        }
      } else {
        const text = (el.textContent || "").trim();
        const nestedLabel =
          el.querySelector("img[alt]")?.getAttribute("alt")?.trim() ||
          el.querySelector("[aria-label]")?.getAttribute("aria-label")?.trim() ||
          el.querySelector("svg title")?.textContent?.trim();
        if (!text && !ariaLabel && !ariaLabelledBy && !title && !nestedLabel) {
          unlabeledControls.push({ selector: cssPath(el), kind: "button-or-link" });
        }
      }
    } else if (
      (el.tagName === "DIV" || el.tagName === "SPAN") &&
      (el.hasAttribute("onclick") || (getComputedStyle(el).cursor === "pointer" && !el.closest("button, a, label, summary, [role='button'], [role='tab'], [role='link']"))) &&
      !el.hasAttribute("role")
    ) {
      divClickHandlers.push({ selector: cssPath(el), text: (el.textContent || "").trim().slice(0, 30) });
    }
  }

  // 11. Design Entropy metrics (quantifies visual unity vs AI scatter)
  const fontSizeSet = new Set();
  const colorSet = new Set();
  const radiusSet = new Set();
  const shadowSet = new Set();
  const spacingSet = new Set();
  const leftEdges = [];

  for (const el of all) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();

    const hasDirectText = Array.from(el.childNodes).some(
      (n) => n.nodeType === 3 && n.textContent.trim().length > 0
    );
    if (hasDirectText) {
      fontSizeSet.add(Math.round(parseFloat(cs.fontSize) || 16));
      colorSet.add(cs.color);
      // Only count left-aligned primary flow blocks (exclude centered text, nav bars, table cells, badges)
      const isFlowBlock = ["H1", "H2", "H3", "H4", "P", "LI", "LABEL"].includes(el.tagName);
      const isLeftAligned = cs.textAlign === "left" || cs.textAlign === "start";
      const inChrome = !!el.closest("nav, header, footer, table");
      if (isFlowBlock && isLeftAligned && !inChrome && r.left >= 0 && r.left < vw) {
        leftEdges.push(Math.round(r.left));
      }
    }
    if (!isTransparent(cs.backgroundColor)) colorSet.add(cs.backgroundColor);

    const br = Math.round(parseFloat(cs.borderTopLeftRadius) || 0);
    if (br >= 2 && br < Math.min(r.width, r.height) / 2 - 1) radiusSet.add(br);

    if (cs.boxShadow && cs.boxShadow !== "none") shadowSet.add(cs.boxShadow);

    for (const prop of ["paddingTop", "paddingLeft", "rowGap", "columnGap"]) {
      const v = parseFloat(cs[prop]);
      if (Number.isFinite(v) && v >= 4 && Number.isInteger(v)) spacingSet.add(v);
    }
  }

  // Cluster left alignment axes within 6px tolerance
  leftEdges.sort((a, b) => a - b);
  const axisClusters = [];
  for (const x of leftEdges) {
    if (axisClusters.length === 0 || x - axisClusters[axisClusters.length - 1] > 6) {
      axisClusters.push(x);
    }
  }

  const entropy = {
    distinctFontSizes: fontSizeSet.size,
    distinctColors: colorSet.size,
    distinctRadii: radiusSet.size,
    distinctShadows: shadowSet.size,
    distinctSpacings: spacingSet.size,
    textLeftAxes: axisClusters.length,
  };

  return {
    viewport: { width: vw, height: vh, scrollWidth: sw },
    entropy,
    overflowOffenders,
    clippedTexts,
    concentricMismatches,
    offGridSpacing,
    dualOwnership,
    headingProximityErrors,
    textSamples,
    tinyTexts,
    tightLineHeights,
    wideMeasures,
    smallInputs,
    brokenImages,
    emojiIcons,
    smallTargets,
    unlabeledControls,
    divClickHandlers,
  };
})()`;

export async function runDomChecks(page, { viewportName, isMobile, darkMode, scopes }) {
  const data = await page.evalJS(BROWSER_DOM_PROBE);
  const findings = [];
  const scopeSet = new Set(scopes);

  // --- GEOMETRY ---
  if (scopeSet.has("geometry")) {
    if (data.viewport.scrollWidth > data.viewport.width + 1) {
      findings.push({
        rule: "horizontal-overflow",
        bc: "BC-01",
        severity: "ERROR",
        viewport: viewportName,
        message: `Horizontal overflow detected: scrollWidth ${data.viewport.scrollWidth}px > viewport ${data.viewport.width}px.`,
        evidence: data.overflowOffenders,
      });
    }

    for (const clip of data.clippedTexts) {
      findings.push({
        rule: "text-clipped",
        bc: "BC-01",
        severity: "ERROR",
        viewport: viewportName,
        selector: clip.selector,
        message: `Text clipped inside overflow:hidden container (${clip.client} vs scroll ${clip.scroll}): "${clip.text}"`,
      });
    }

    for (const cm of data.concentricMismatches) {
      findings.push({
        rule: "concentric-radius-mismatch",
        bc: "BC-03",
        severity: "WARN",
        viewport: viewportName,
        selector: `${cm.parent} > ${cm.child}`,
        message: `Nested radii break concentricity: outer ${cm.outerRadius}px - padding ${cm.padding}px expects inner ~${cm.expectedInnerRadius}px, got ${cm.actualInnerRadius}px (Δ${cm.delta}px).`,
      });
    }

    if (data.offGridSpacing.length > 0) {
      const sample = data.offGridSpacing.slice(0, 4).map((x) => `${x.selector} ${x.property}:${x.value}px`).join("; ");
      findings.push({
        rule: "spacing-off-grid",
        bc: "BC-01",
        severity: "WARN",
        viewport: viewportName,
        message: `Found ${data.offGridSpacing.length} off-grid integer spacing values (outside Base-4 scale): ${sample}`,
      });
    }

    for (const d of data.dualOwnership) {
      findings.push({
        rule: "dual-spacing-ownership",
        bc: "BC-01",
        severity: "WARN",
        viewport: viewportName,
        selector: `${d.parent} > ${d.child}`,
        message: `Dual spacing ownership: parent gap (${d.parentGap}px) stacked with child margin (${d.childMargin}px) inflates visual gap.`,
      });
    }

    for (const h of data.headingProximityErrors) {
      findings.push({
        rule: "heading-proximity-inverted",
        bc: "BC-01",
        severity: "WARN",
        viewport: viewportName,
        selector: h.selector,
        message: `Heading "${h.text}" is closer to previous block (${h.topGap}px) than its own content below (${h.bottomGap}px).`,
      });
    }
  }

  // --- OPTICS (APCA + TYPOGRAPHY) ---
  if (scopeSet.has("optics")) {
    const canvasBase = darkMode ? { r: 10, g: 10, b: 12, a: 1 } : { r: 255, g: 255, b: 255, a: 1 };
    const contrastFailures = [];

    for (const sample of data.textSamples) {
      const fgParsed = parseCssColor(sample.fg);
      if (!fgParsed) continue;
      const fgWithOpacity = { ...fgParsed, a: fgParsed.a * sample.opacity };
      const bgComposited = compositeLayers(sample.bgStack, canvasBase);
      const lc = calcAPCA(fgWithOpacity, bgComposited);
      if (lc === null) continue;
      const { errorLc, minLc, category } = getApcaThreshold(sample.fontSize, sample.fontWeight, {
        isBodyCopy: sample.isBodyCopy,
      });
      const absLc = Math.abs(lc);
      if (absLc < minLc) {
        contrastFailures.push({
          selector: sample.selector,
          text: sample.text,
          lc,
          minLc,
          severity: absLc < errorLc ? "ERROR" : "WARN",
          category,
          fg: formatRgb(fgWithOpacity),
          bg: formatRgb(bgComposited),
          fontSize: Math.round(sample.fontSize),
          fontWeight: sample.fontWeight,
        });
      }
    }

    for (const cf of contrastFailures.slice(0, 8)) {
      findings.push({
        rule: "apca-contrast-fail",
        bc: "BC-06",
        severity: cf.severity,
        viewport: viewportName,
        selector: cf.selector,
        message: `APCA perceptual contrast |Lc|=${Math.abs(cf.lc)} < ${cf.minLc} (${cf.category}, ${cf.fontSize}px/${cf.fontWeight}, fg ${cf.fg} on bg ${cf.bg}): "${cf.text}"`,
      });
    }

    for (const t of data.tinyTexts) {
      findings.push({
        rule: "tiny-text",
        bc: "BC-05",
        severity: "WARN",
        viewport: viewportName,
        selector: t.selector,
        message: `Text smaller than 12px readability floor (${t.fontSize}px): "${t.text}"`,
      });
    }

    for (const lh of data.tightLineHeights) {
      findings.push({
        rule: "tight-body-line-height",
        bc: "BC-05",
        severity: "WARN",
        viewport: viewportName,
        selector: lh.selector,
        message: `Tight body line-height ratio ${lh.lineHeightRatio} (< 1.35) on ${lh.fontSize}px copy: "${lh.text}"`,
      });
    }

    for (const wm of data.wideMeasures) {
      findings.push({
        rule: "excessive-line-measure",
        bc: "BC-05",
        severity: "WARN",
        viewport: viewportName,
        selector: wm.selector,
        message: `Paragraph line measure ~${wm.estCharsPerLine} ${wm.isCJK ? "CJK chars" : "ch"} exceeds ${wm.limit} (${wm.widthPx}px wide).`,
      });
    }

    for (const bi of data.brokenImages) {
      findings.push({
        rule: "broken-image",
        bc: "BC-10",
        severity: "ERROR",
        viewport: viewportName,
        selector: bi.selector,
        message: `Broken or unloaded image (naturalWidth=0): ${bi.src}`,
      });
    }

    for (const em of data.emojiIcons) {
      findings.push({
        rule: "emoji-as-ui-icon",
        bc: "BC-03",
        severity: "WARN",
        viewport: viewportName,
        selector: em.selector,
        message: `Native Emoji used inside UI control instead of consistent SVG icon system: "${em.text}"`,
      });
    }
  }

  // --- UX ERGONOMICS & ACCESSIBILITY ---
  if (scopeSet.has("ux")) {
    if (isMobile) {
      for (const inp of data.smallInputs) {
        findings.push({
          rule: "mobile-input-zoom",
          bc: "BC-12",
          severity: "ERROR",
          viewport: viewportName,
          selector: inp.selector,
          message: `Mobile input font-size ${inp.fontSize}px < 16px triggers automatic iOS viewport zoom.`,
        });
      }
    }

    const minSize = isMobile ? 44 : 24;
    const tooSmall = data.smallTargets.filter((t) => t.width < minSize || t.height < minSize);
    for (const t of tooSmall.slice(0, 6)) {
      findings.push({
        rule: "touch-target-too-small",
        bc: "BC-12",
        severity: isMobile ? "ERROR" : "WARN",
        viewport: viewportName,
        selector: t.selector,
        message: `Interactive target ${t.width}×${t.height}px is below ${minSize}×${minSize}px ergonomic floor ("${t.text}").`,
      });
    }

    for (const u of data.unlabeledControls.slice(0, 6)) {
      findings.push({
        rule: "unlabeled-control",
        bc: "BC-12",
        severity: "ERROR",
        viewport: viewportName,
        selector: u.selector,
        message: `Interactive ${u.kind} lacks an accessible name (text, <label>, or aria-label).`,
      });
    }

    for (const d of data.divClickHandlers.slice(0, 4)) {
      findings.push({
        rule: "non-semantic-clickable",
        bc: "BC-12",
        severity: "WARN",
        viewport: viewportName,
        selector: d.selector,
        message: `Clickable <div>/<span> without semantic <button>/<a> or ARIA role ("${d.text}").`,
      });
    }
  }

  // --- DESIGN ENTROPY (Visual Unity Quantification) ---
  if (scopeSet.has("geometry") || scopeSet.has("optics") || scopeSet.has("entropy")) {
    const e = data.entropy;
    if (e.distinctFontSizes > 10) {
      findings.push({
        rule: "entropy-font-sizes",
        bc: "BC-04",
        severity: "WARN",
        viewport: viewportName,
        message: `High typographic entropy: ${e.distinctFontSizes} distinct font sizes detected (healthy system <= 7, alert > 10).`,
      });
    }
    if (e.distinctColors > 22) {
      findings.push({
        rule: "entropy-colors",
        bc: "BC-07",
        severity: "WARN",
        viewport: viewportName,
        message: `High color entropy: ${e.distinctColors} distinct text/surface colors detected (healthy <= 14, alert > 22).`,
      });
    }
    if (e.distinctRadii > 6) {
      findings.push({
        rule: "entropy-radii",
        bc: "BC-03",
        severity: "WARN",
        viewport: viewportName,
        message: `High border-radius entropy: ${e.distinctRadii} distinct non-pill corner radii detected (healthy <= 4, alert > 6).`,
      });
    }
    if (e.distinctShadows > 5) {
      findings.push({
        rule: "entropy-shadows",
        bc: "BC-02",
        severity: "WARN",
        viewport: viewportName,
        message: `High elevation entropy: ${e.distinctShadows} distinct box-shadows detected (healthy <= 3, alert > 5).`,
      });
    }
    if (e.distinctSpacings > 16) {
      findings.push({
        rule: "entropy-spacings",
        bc: "BC-01",
        severity: "WARN",
        viewport: viewportName,
        message: `High spacing entropy: ${e.distinctSpacings} distinct padding/gap values detected (healthy <= 10, alert > 16).`,
      });
    }
    if (!isMobile && e.textLeftAxes > 12) {
      findings.push({
        rule: "entropy-alignment-axes",
        bc: "BC-01",
        severity: "WARN",
        viewport: viewportName,
        message: `Scattered alignment: ${e.textLeftAxes} distinct text left-edge axes detected (healthy <= 6, alert > 12).`,
      });
    }
  }

  return { findings, entropy: data.entropy };
}
