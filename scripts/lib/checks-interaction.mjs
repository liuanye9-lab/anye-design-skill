/**
 * Gate 1 Live Interaction & Motion Probes via Chrome DevTools Protocol:
 * - Static CSS motion scan (transition:all, layout-property transitions, prefers-reduced-motion, ease-in)
 * - Scroll-flash-replay check (BC-16)
 * - Hover target stability / escape check (BC-17)
 * - Overlay open/Esc/focus-restore + 60ms rapid spam interruptibility & scroll-lock leak check (BC-15 & BC-12)
 * - Keyboard Tab focus visibility check (BC-12)
 * - Zero-Idle rAF / long-frame energy check (BC-18)
 */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const STATIC_MOTION_SCAN = String.raw`(() => {
  const transitionAllRules = [];
  const layoutAnimRules = [];
  const easeInRules = [];
  let hasReducedMotionMedia = false;
  let hasSubstantialMotion = false;

  const LAYOUT_PROP_RE = /\b(width|height|top|left|right|bottom|margin|padding)\b/i;

  function parseDurationMs(str) {
    if (!str) return 0;
    const nums = str.match(/([0-9.]+)(ms|s)/g) || [];
    let max = 0;
    for (const tok of nums) {
      const m = tok.match(/([0-9.]+)(ms|s)/);
      if (!m) continue;
      const ms = m[2] === "s" ? parseFloat(m[1]) * 1000 : parseFloat(m[1]);
      if (ms > max) max = ms;
    }
    return max;
  }

  function inspectRuleList(rules, inReducedMedia = false) {
    if (!rules) return;
    for (const rule of Array.from(rules)) {
      if (rule.type === CSSRule.MEDIA_RULE) {
        const cond = (rule.conditionText || rule.media?.mediaText || "").toLowerCase();
        const isReduced = cond.includes("prefers-reduced-motion");
        if (isReduced) hasReducedMotionMedia = true;
        inspectRuleList(rule.cssRules, inReducedMedia || isReduced);
      } else if (rule.type === CSSRule.STYLE_RULE && !inReducedMedia) {
        const st = rule.style;
        const sel = rule.selectorText || "";
        const transProp = (st.transitionProperty || "").toLowerCase();
        const transShorthand = (st.transition || "").toLowerCase();
        const durMs = parseDurationMs(st.transitionDuration || st.transition || st.animationDuration || st.animation);
        if (durMs >= 150) hasSubstantialMotion = true;

        if (transProp === "all" || /\ball\b/.test(transShorthand)) {
          if (durMs > 0 || transShorthand) {
            transitionAllRules.push({ selector: sel.slice(0, 80), value: st.transition || st.transitionProperty });
          }
        }

        // Check explicit layout property transitions (exempt small local max-height/min-height collapses)
        const propText = transProp || transShorthand;
        if (propText && LAYOUT_PROP_RE.test(propText) && !/max-height|min-height/.test(propText)) {
          layoutAnimRules.push({ selector: sel.slice(0, 80), value: st.transition || transProp });
        }

        const timing = (st.transitionTimingFunction || st.transition || st.animationTimingFunction || "").toLowerCase();
        if (/\bease-in\b(?!-out)/.test(timing)) {
          easeInRules.push({ selector: sel.slice(0, 80), value: timing.slice(0, 80) });
        }
      } else if (rule.type === CSSRule.KEYFRAMES_RULE) {
        hasSubstantialMotion = true;
        for (const kf of Array.from(rule.cssRules || [])) {
          const text = kf.style?.cssText || "";
          if (LAYOUT_PROP_RE.test(text) && !/max-height|min-height/.test(text)) {
            layoutAnimRules.push({ selector: "@keyframes " + rule.name, value: text.slice(0, 80) });
            break;
          }
        }
      }
    }
  }

  for (const sheet of Array.from(document.styleSheets || [])) {
    try {
      inspectRuleList(sheet.cssRules);
    } catch {
      // Cross-origin stylesheet cannot be read
    }
  }

  return {
    transitionAllRules: transitionAllRules.slice(0, 6),
    layoutAnimRules: layoutAnimRules.slice(0, 6),
    easeInRules: easeInRules.slice(0, 6),
    hasReducedMotionMedia,
    hasSubstantialMotion,
  };
})()`;

export async function runInteractionAndMotionChecks(page, { viewportName, scopes }) {
  const findings = [];
  const scopeSet = new Set(scopes);

  // 1. Static CSS Motion Audit
  if (scopeSet.has("motion")) {
    const scan = await page.evalJS(STATIC_MOTION_SCAN);

    for (const r of scan.transitionAllRules) {
      findings.push({
        rule: "transition-all",
        bc: "BC-18",
        severity: "ERROR",
        viewport: viewportName,
        selector: r.selector,
        message: `Forbidden "transition: all" (${r.value}) risks unintended layout reflows; animate explicit compositor properties instead.`,
      });
    }

    for (const r of scan.layoutAnimRules) {
      findings.push({
        rule: "layout-property-animation",
        bc: "BC-18",
        severity: "ERROR",
        viewport: viewportName,
        selector: r.selector,
        message: `Animating layout-triggering property (${r.value}) causes per-frame layout thrashing; use transform/opacity/clip-path.`,
      });
    }

    if (scan.hasSubstantialMotion && !scan.hasReducedMotionMedia) {
      findings.push({
        rule: "missing-reduced-motion",
        bc: "BC-17",
        severity: "ERROR",
        viewport: viewportName,
        message: "Page defines animations/transitions >= 150ms without any @media (prefers-reduced-motion: reduce) fallback.",
      });
    }

    for (const r of scan.easeInRules.slice(0, 3)) {
      findings.push({
        rule: "ease-in-motion",
        bc: "BC-14",
        severity: "WARN",
        viewport: viewportName,
        selector: r.selector,
        message: `Transition uses ease-in (${r.value}), which starts sluggishly; prefer ease-out or spring deceleration for UI entrances.`,
      });
    }

    // 2. Scroll-flash-replay probe (BC-16)
    const scrollFlashes = await runScrollFlashProbe(page);
    for (const sf of scrollFlashes) {
      findings.push({
        rule: "scroll-flash-replay",
        bc: "BC-16",
        severity: "ERROR",
        viewport: viewportName,
        selector: sf.selector,
        message: `Element below fold was initially visible (opacity ${sf.beforeOpacity}) then flashed invisible (opacity ${sf.afterOpacity}) upon scrolling into view.`,
      });
    }

    // 3. Hover target stability / escape probe (BC-17)
    const hoverEscapes = await runHoverStabilityProbe(page);
    for (const he of hoverEscapes) {
      findings.push({
        rule: "hover-target-escape",
        bc: "BC-17",
        severity: "ERROR",
        viewport: viewportName,
        selector: he.selector,
        message: `Hovering shifts element's own hit-box by ${he.deltaY}px (causing pointer-edge flicker). Keep outer trigger stationary and animate an inner child.`,
      });
    }

    // 4. Overlay 60ms spam interruptibility & scroll-lock leak probe (BC-15)
    const overlayFindings = await runOverlaySpamProbe(page, viewportName);
    findings.push(...overlayFindings);

    // 5. Zero-Idle rAF / animation energy check (BC-18)
    const idleResult = await runZeroIdleProbe(page);
    if (idleResult.mutatingFrames >= 10) {
      findings.push({
        rule: "idle-raf-drain",
        bc: "BC-18",
        severity: "WARN",
        viewport: viewportName,
        message: `Continuous idle animation/DOM mutation detected while user is stationary (${idleResult.mutatingFrames} active mutation bursts in 1.2s) without a loading indicator.`,
      });
    }
  }

  // 6. Live Keyboard Tab Focus Visibility Check (BC-12)
  if (scopeSet.has("ux")) {
    const focusIssues = await runKeyboardFocusProbe(page);
    for (const fi of focusIssues) {
      findings.push({
        rule: "missing-focus-visible",
        bc: "BC-12",
        severity: "ERROR",
        viewport: viewportName,
        selector: fi.selector,
        message: `Focused interactive element shows no visible focus indicator (outline, box-shadow, border, or background change) on keyboard Tab.`,
      });
    }
  }

  return findings;
}

async function runScrollFlashProbe(page) {
  // Record currently visible below-the-fold non-fixed elements
  const totalHeight = await page.evalJS(`(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const vh = window.innerHeight;
    const tracked = [];
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (cs.position === "fixed" || cs.position === "sticky" || cs.display === "none") continue;
      const r = el.getBoundingClientRect();
      if (r.top > vh + 40 && r.height >= 24 && r.width >= 40 && parseFloat(cs.opacity) > 0.8) {
        const id = "anye-sf-" + tracked.length;
        el.dataset.anyeSfId = id;
        tracked.push({ id, top: r.top, beforeOpacity: parseFloat(cs.opacity), tag: el.tagName.toLowerCase(), cls: typeof el.className === "string" ? el.className.split(/\\s+/)[0] : "" });
        if (tracked.length >= 25) break;
      }
    }
    window.__anyeTrackedSF = tracked;
    return document.documentElement.scrollHeight;
  })()`);

  if (!totalHeight || totalHeight <= 950) return [];

  const flashes = [];
  const step = 420;
  for (let y = step; y < Math.min(totalHeight, 3200); y += step) {
    await page.evalJS(`window.scrollTo({ top: ${y}, behavior: "instant" })`);
    await sleep(90);
    const hits = await page.evalJS(`(() => {
      const vh = window.innerHeight;
      const out = [];
      for (const t of (window.__anyeTrackedSF || [])) {
        const el = document.querySelector('[data-anye-sf-id="' + t.id + '"]');
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          const op = parseFloat(getComputedStyle(el).opacity);
          if (op < 0.25 && !t.flagged) {
            t.flagged = true;
            out.push({ selector: t.tag + (t.cls ? "." + t.cls : ""), beforeOpacity: t.beforeOpacity, afterOpacity: Math.round(op * 100) / 100 });
          }
        }
      }
      return out;
    })()`);
    flashes.push(...hits);
  }

  await page.evalJS(`(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    for (const el of document.querySelectorAll("[data-anye-sf-id]")) delete el.dataset.anyeSfId;
    delete window.__anyeTrackedSF;
  })()`);

  return flashes.slice(0, 4);
}

async function runHoverStabilityProbe(page) {
  const targets = await page.evalJS(`(() => {
    const out = [];
    const raw = Array.from(document.querySelectorAll("button, a.card, article, [data-hover-card], [class*='card']"));
    // Keep only outermost card/trigger wrappers (skip inner child layers like .card-surface/.card-body)
    const candidates = raw.filter((el) => {
      let p = el.parentElement;
      while (p && p !== document.body) {
        if (raw.includes(p)) return false;
        p = p.parentElement;
      }
      return true;
    });
    for (const el of candidates) {
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight || r.width < 40 || r.height < 28) continue;
      const idx = out.length;
      el.dataset.anyeHoverId = String(idx);
      out.push({
        idx,
        selector: el.id ? "#" + el.id : el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\\s+/)[0] : ""),
        x: Math.round(r.left + r.width / 2),
        y: Math.round(r.bottom - 2),
        bottom: r.bottom,
        top: r.top,
      });
      if (out.length >= 8) break;
    }
    return out;
  })()`);

  const escapes = [];
  for (const t of targets) {
    // Move away first
    await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 });
    await sleep(60);
    // Move directly onto bottom inner edge (where hover-lift causes infinite flicker if self-translated)
    await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: t.x, y: t.y });
    await sleep(220);

    const delta = await page.evalJS(`(() => {
      const el = document.querySelector('[data-anye-hover-id="${t.idx}"]');
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      return Math.round((r.bottom - ${t.bottom}) * 10) / 10;
    })()`);

    if (Math.abs(delta) >= 2) {
      escapes.push({ selector: t.selector, deltaY: delta });
    }
  }

  await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 });
  await page.evalJS(`for (const el of document.querySelectorAll("[data-anye-hover-id]")) delete el.dataset.anyeHoverId;`);
  return escapes.slice(0, 4);
}

async function runOverlaySpamProbe(page, viewportName) {
  const triggers = await page.evalJS(`(() => {
    const out = [];
    const nodes = document.querySelectorAll('[aria-haspopup="dialog"], [data-modal-open], [data-drawer-open], button[aria-controls]');
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      if (r.width < 10 || r.height < 10 || r.top < 0 || r.bottom > window.innerHeight) continue;
      const idx = out.length;
      el.dataset.anyeTrigId = String(idx);
      out.push({
        idx,
        selector: el.id ? "#" + el.id : el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\\s+/)[0] : ""),
        x: Math.round(r.left + r.width / 2),
        y: Math.round(r.top + r.height / 2),
      });
      if (out.length >= 2) break;
    }
    return out;
  })()`);

  const findings = [];
  for (const trig of triggers) {
    // Open via real click
    await page.send("Input.dispatchMouseEvent", { type: "mousePressed", x: trig.x, y: trig.y, button: "left", clickCount: 1 });
    await page.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: trig.x, y: trig.y, button: "left", clickCount: 1 });
    await sleep(320);

    const openState = await page.evalJS(`(() => {
      const dlg = document.querySelector('[role="dialog"]:not([hidden]), dialog[open], .modal.open, .drawer.open, [data-open="true"]');
      if (!dlg) return { opened: false };
      const cs = getComputedStyle(dlg);
      const visible = cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity) > 0.1;
      const focusInside = dlg.contains(document.activeElement);
      return { opened: visible, focusInside };
    })()`);

    if (!openState.opened) continue;

    if (!openState.focusInside) {
      findings.push({
        rule: "dialog-focus-not-moved",
        bc: "BC-12",
        severity: "WARN",
        viewport: viewportName,
        selector: trig.selector,
        message: "Opening dialog did not move keyboard focus inside the dialog container.",
      });
    }

    // Close via Escape key
    await page.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await page.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await sleep(350);

    const afterEsc = await page.evalJS(`(() => {
      const dlg = document.querySelector('[role="dialog"]:not([hidden]), dialog[open], .modal.open, .drawer.open, [data-open="true"]');
      const stillOpen = dlg ? (getComputedStyle(dlg).display !== "none" && getComputedStyle(dlg).visibility !== "hidden" && parseFloat(getComputedStyle(dlg).opacity) > 0.1) : false;
      const bodyLocked = getComputedStyle(document.body).overflow === "hidden" || getComputedStyle(document.documentElement).overflow === "hidden";
      const trigEl = document.querySelector('[data-anye-trig-id="${trig.idx}"]');
      const focusReturned = document.activeElement === trigEl;
      return { stillOpen, bodyLocked, focusReturned };
    })()`);

    if (afterEsc.stillOpen) {
      findings.push({
        rule: "dialog-escape-failed",
        bc: "BC-12",
        severity: "ERROR",
        viewport: viewportName,
        selector: trig.selector,
        message: "Pressing Escape did not dismiss the opened dialog/drawer.",
      });
    } else {
      if (afterEsc.bodyLocked) {
        findings.push({
          rule: "scroll-lock-leak",
          bc: "BC-15",
          severity: "ERROR",
          viewport: viewportName,
          selector: trig.selector,
          message: "Body scroll-lock (overflow: hidden) remained stuck after dismissing dialog.",
        });
      }
      if (!afterEsc.focusReturned) {
        findings.push({
          rule: "dialog-focus-not-restored",
          bc: "BC-12",
          severity: "WARN",
          viewport: viewportName,
          selector: trig.selector,
          message: "Closing dialog via Escape did not restore focus back to the triggering button.",
        });
      }
    }

    // Rapid 60ms spam click test (5 clicks + Escape cleanup)
    for (let i = 0; i < 5; i++) {
      await page.send("Input.dispatchMouseEvent", { type: "mousePressed", x: trig.x, y: trig.y, button: "left", clickCount: 1 });
      await page.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: trig.x, y: trig.y, button: "left", clickCount: 1 });
      await sleep(60);
    }
    await sleep(120);
    await page.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await page.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await sleep(400);

    const afterSpam = await page.evalJS(`(() => {
      const dlg = document.querySelector('[role="dialog"]:not([hidden]), dialog[open], .modal.open, .drawer.open, [data-open="true"]');
      const stuckOpen = dlg ? (getComputedStyle(dlg).display !== "none" && getComputedStyle(dlg).visibility !== "hidden" && parseFloat(getComputedStyle(dlg).opacity) > 0.1) : false;
      const bodyLocked = getComputedStyle(document.body).overflow === "hidden" || getComputedStyle(document.documentElement).overflow === "hidden";
      return { stuckOpen, bodyLocked };
    })()`);

    if (afterSpam.stuckOpen || afterSpam.bodyLocked) {
      findings.push({
        rule: "overlay-spam-lockup",
        bc: "BC-15",
        severity: "ERROR",
        viewport: viewportName,
        selector: trig.selector,
        message: `60ms rapid spam clicks left overlay in broken state (stuckOpen=${afterSpam.stuckOpen}, scrollLockLeak=${afterSpam.bodyLocked}).`,
      });
    }
  }

  await page.evalJS(`for (const el of document.querySelectorAll("[data-anye-trig-id]")) delete el.dataset.anyeTrigId;`);
  return findings;
}

async function runKeyboardFocusProbe(page) {
  await page.evalJS(`if (document.activeElement && document.activeElement.blur) document.activeElement.blur();`);
  const missing = [];
  const seen = new Set();

  for (let i = 0; i < 5; i++) {
    await page.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
    await page.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
    await sleep(50);

    const info = await page.evalJS(`(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el === document.documentElement) return null;
      const cs = getComputedStyle(el);
      const outlineW = parseFloat(cs.outlineWidth) || 0;
      const hasOutline = cs.outlineStyle !== "none" && outlineW > 0 && cs.outlineColor !== "rgba(0, 0, 0, 0)";
      const hasShadow = cs.boxShadow && cs.boxShadow !== "none";
      const selector = el.id ? "#" + el.id : el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\\s+/)[0] : "");
      return { selector, hasOutline, hasShadow };
    })()`);

    if (!info || seen.has(info.selector)) continue;
    seen.add(info.selector);
    if (!info.hasOutline && !info.hasShadow) {
      missing.push({ selector: info.selector });
    }
  }

  return missing.slice(0, 3);
}

async function runZeroIdleProbe(page) {
  await sleep(500);
  return page.evalJS(`new Promise((resolve) => {
    const hasActiveLoader = !!document.querySelector('[aria-busy="true"], [role="progressbar"], video:not([paused])');
    if (hasActiveLoader) return resolve({ mutatingFrames: 0 });
    let mutatingFrames = 0;
    const obs = new MutationObserver(() => { mutatingFrames++; });
    obs.observe(document.body, { attributes: true, attributeFilter: ["style", "class"], subtree: true });
    // Also detect continuously running infinite CSS animations while idle
    const runningInfinite = (document.getAnimations ? document.getAnimations() : []).filter((a) => {
      const timing = a.effect?.getComputedTiming?.();
      return a.playState === "running" && timing && timing.iterations === Infinity;
    }).length;
    setTimeout(() => {
      obs.disconnect();
      resolve({ mutatingFrames: mutatingFrames + (runningInfinite > 0 ? runningInfinite * 12 : 0) });
    }, 1200);
  })`);
}
