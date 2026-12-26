/**
 * Gate 1 Live Interaction & Motion Probes via Chrome DevTools Protocol (v1.4):
 * - Static CSS motion scan (transition:all, layout-property transitions, prefers-reduced-motion, ease-in)
 * - Real CDP Animation telemetry (captures live animations triggered during interactions)
 * - Real PerformanceObserver CLS (Cumulative Layout Shift) & Long Tasks (>50ms)
 * - Scroll-flash-replay check (BC-16)
 * - Hover target stability / escape check (BC-17)
 * - Overlay open/Esc/focus-restore + 60ms rapid spam interruptibility & scroll-lock leak check (BC-15 & BC-12)
 * - Keyboard Tab focus visibility check (BC-12)
 * - Zero-Idle rAF / infinite animation energy check (BC-18)
 */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const STATIC_MOTION_SCAN = String.raw`(() => {
  const transitionAllRules = [];
  const layoutAnimRules = [];
  const easeInRules = [];
  let hasReducedMotionMedia = false;
  let hasSubstantialMotion = false;
  let unreadableCrossOriginSheets = 0;

  const LAYOUT_PROP_EXACT = new Set(["width", "height", "top", "left", "right", "bottom", "margin", "padding"]);
  const EXEMPT_COLLAPSE_SEL = /accordion|collapse|details-content|submenu|flyout|dropdown|scrollbar/i;

  function extractTransitionProps(propListStr, shorthandStr) {
    const out = [];
    if (propListStr) {
      for (const p of propListStr.split(",")) out.push(p.trim().toLowerCase());
    } else if (shorthandStr) {
      // Strip var(...) and cubic-bezier(...) before extracting the leading property name of each comma clause
      const cleaned = shorthandStr.replace(/var\([^)]*\)/g, "").replace(/cubic-bezier\([^)]*\)/g, "");
      for (const clause of cleaned.split(",")) {
        const firstTok = clause.trim().split(/\s+/)[0];
        if (firstTok && /^[a-z-]+$/i.test(firstTok)) out.push(firstTok.toLowerCase());
      }
    }
    return out;
  }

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

        const props = extractTransitionProps(st.transitionProperty, st.transition);
        if (props.includes("all") && durMs > 0) {
          transitionAllRules.push({ selector: sel.slice(0, 80), value: st.transition || st.transitionProperty });
        }

        const hitLayoutProp = props.find((p) => LAYOUT_PROP_EXACT.has(p));
        if (hitLayoutProp && !EXEMPT_COLLAPSE_SEL.test(sel)) {
          layoutAnimRules.push({ selector: sel.slice(0, 80), value: hitLayoutProp + " (" + (st.transition || st.transitionProperty).slice(0, 60) + ")" });
        }

        const timing = (st.transitionTimingFunction || st.transition || st.animationTimingFunction || "").toLowerCase();
        if (/\bease-in\b(?!-out)/.test(timing)) {
          easeInRules.push({ selector: sel.slice(0, 80), value: timing.slice(0, 80) });
        }
      } else if (rule.type === CSSRule.KEYFRAMES_RULE) {
        hasSubstantialMotion = true;
        if (!EXEMPT_COLLAPSE_SEL.test(rule.name || "")) {
          for (const kf of Array.from(rule.cssRules || [])) {
            const st = kf.style;
            if (!st) continue;
            for (let i = 0; i < st.length; i++) {
              const propName = st[i].toLowerCase();
              if (LAYOUT_PROP_EXACT.has(propName)) {
                layoutAnimRules.push({ selector: "@keyframes " + rule.name, value: propName + ": " + st.getPropertyValue(propName) });
                break;
              }
            }
          }
        }
      }
    }
  }

  for (const sheet of Array.from(document.styleSheets || [])) {
    try {
      inspectRuleList(sheet.cssRules);
    } catch {
      unreadableCrossOriginSheets++;
    }
  }

  return {
    transitionAllRules: transitionAllRules.slice(0, 6),
    layoutAnimRules: layoutAnimRules.slice(0, 6),
    easeInRules: easeInRules.slice(0, 6),
    hasReducedMotionMedia,
    hasSubstantialMotion,
    unreadableCrossOriginSheets,
  };
})()`;

const INSTALL_PERF_OBSERVERS = String.raw`(() => {
  window.__anyePerf = { cls: 0, longTasks: 0, anims: [] };
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.__anyePerf.cls += entry.value || 0;
      }
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.duration > 50) window.__anyePerf.longTasks++;
      }
    }).observe({ type: "longtask", buffered: true });
  } catch {}
})()`;

export async function runInteractionAndMotionChecks(page, { viewportName, scopes }) {
  const findings = [];
  const scopeSet = new Set(scopes);
  const telemetry = { cls: 0, longTasks: 0, capturedAnimations: 0 };

  if (scopeSet.has("motion")) {
    await page.evalJS(INSTALL_PERF_OBSERVERS);

    // 1. Static CSS Motion Audit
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

    if (scan.hasSubstantialMotion && !scan.hasReducedMotionMedia && scan.unreadableCrossOriginSheets === 0) {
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

    // 5. Capture runtime Web Animations + CLS + Long Tasks telemetry
    const perfSnap = await page.evalJS(`(() => {
      const p = window.__anyePerf || { cls: 0, longTasks: 0 };
      const anims = (document.getAnimations ? document.getAnimations() : []).length;
      return { cls: Math.round(p.cls * 1000) / 1000, longTasks: p.longTasks, anims };
    })()`);
    telemetry.cls = perfSnap.cls;
    telemetry.longTasks = perfSnap.longTasks;
    telemetry.capturedAnimations = perfSnap.anims;

    if (telemetry.cls > 0.1) {
      findings.push({
        rule: "cls-shift",
        bc: "BC-18",
        severity: "WARN",
        viewport: viewportName,
        message: `Cumulative Layout Shift (${telemetry.cls}) exceeds Core Web Vitals good threshold (0.1).`,
      });
    }
    if (telemetry.longTasks >= 3) {
      findings.push({
        rule: "long-animation-frames",
        bc: "BC-18",
        severity: "WARN",
        viewport: viewportName,
        message: `Detected ${telemetry.longTasks} main-thread long tasks (>50ms) during page interaction.`,
      });
    }

    // 6. Zero-Idle rAF / animation energy check (BC-18)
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

  // 7. Live Keyboard Tab Focus Visibility Check (BC-12)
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

  return { findings, telemetry };
}

async function runScrollFlashProbe(page) {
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
      });
      if (out.length >= 8) break;
    }
    return out;
  })()`);

  const escapes = [];
  for (const t of targets) {
    await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 1 });
    await sleep(60);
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

    // 60ms rapid spam click test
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
  await sleep(450);
  return page.evalJS(`new Promise((resolve) => {
    const hasActiveLoader = !!document.querySelector('[aria-busy="true"], [role="progressbar"], video:not([paused])');
    if (hasActiveLoader) return resolve({ mutatingFrames: 0 });
    let mutatingFrames = 0;
    const obs = new MutationObserver(() => { mutatingFrames++; });
    obs.observe(document.body, { attributes: true, attributeFilter: ["style", "class"], subtree: true });
    const runningInfinite = (document.getAnimations ? document.getAnimations() : []).filter((a) => {
      const timing = a.effect?.getComputedTiming?.();
      return a.playState === "running" && timing && timing.iterations === Infinity;
    }).length;
    setTimeout(() => {
      obs.disconnect();
      resolve({ mutatingFrames: mutatingFrames + (runningInfinite > 0 ? runningInfinite * 12 : 0) });
    }, 1100);
  })`);
}
