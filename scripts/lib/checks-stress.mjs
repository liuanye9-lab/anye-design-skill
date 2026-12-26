/**
 * Automated 4-Scenario UI Stress Tester (v1.3):
 * 1. Pseudo-localization 1.4x text expansion
 * 2. 50-char long-name / token stress
 * 3. 200% computed-text-size simulation (not full WCAG conformance)
 * 4. System font-fallback stress
 */

const CHECK_OVERFLOW_AND_CLIP = String.raw`(() => {
  const vw = document.documentElement.clientWidth;
  const sw = document.documentElement.scrollWidth;
  const overflow = sw > vw + 2;
  let clippedCount = 0;
  const clippedSamples = [];

  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) <= 0.02) continue;
    if (cs.overflowX === "hidden" || cs.overflowY === "hidden") {
      const hasDirectText = Array.from(el.childNodes).some(
        (n) => n.nodeType === 3 && n.textContent.trim().length > 0
      );
      if (!hasDirectText) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) continue;
      const horizClip = el.scrollWidth > el.clientWidth + 4 && cs.textOverflow !== "ellipsis";
      const vertClip = el.scrollHeight > el.clientHeight + 5 && cs.webkitLineClamp === "none";
      if (horizClip || vertClip) {
        clippedCount++;
        if (clippedSamples.length < 3) {
          clippedSamples.push(el.tagName.toLowerCase() + ": " + el.textContent.trim().slice(0, 32));
        }
      }
    }
  }
  return { overflow, scrollWidth: sw, viewportWidth: vw, clippedCount, clippedSamples };
})()`;

const STRESS_MUTATORS = [
  {
    scenario: "pseudo-l10n-1.4x",
    label: "1.4× 伪本地化文案膨胀",
    apply: String.raw`(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) {
        const p = n.parentElement;
        if (!p || ["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "CODE"].includes(p.tagName)) continue;
        const txt = n.textContent.trim();
        if (txt.length >= 4 && txt.length <= 120) nodes.push(n);
      }
      for (const node of nodes.slice(0, 60)) {
        const t = node.textContent;
        const pad = t.trim().slice(0, Math.max(2, Math.round(t.trim().length * 0.4)));
        node.textContent = t.trimEnd() + " " + pad;
      }
    })()`,
  },
  {
    scenario: "long-token-50ch",
    label: "50 字超长边界名称",
    apply: String.raw`(() => {
      const targets = document.querySelectorAll("h2, h3, .anye-list-item span:first-child, td:first-child");
      let count = 0;
      for (const el of targets) {
        if (el.children.length > 0) continue;
        if (el.textContent.trim().length < 2) continue;
        el.textContent = el.textContent.trim() + " — 超长边界业务实体名称测试字符串用于检验容器换行与截断保护";
        if (++count >= 4) break;
      }
    })()`,
  },
  {
    scenario: "text-zoom-200",
    label: "200% 文本字号模拟（非完整 WCAG 认证）",
    apply: String.raw`(() => {
      // Snapshot computed sizes first: changing only root rem misses px-based text.
      const nodes = Array.from(document.querySelectorAll("body, body *"))
        .filter(el => el instanceof HTMLElement && !["SCRIPT","STYLE","NOSCRIPT"].includes(el.tagName))
        .map(el => [el, parseFloat(getComputedStyle(el).fontSize)]);
      for (const [el,size] of nodes) if (Number.isFinite(size) && size > 0) el.style.setProperty("font-size", size * 2 + "px", "important");
    })()`,
  },
  {
    scenario: "font-fallback",
    label: "强制系统字体回退",
    apply: String.raw`(() => {
      const st = document.createElement("style");
      st.id = "__anye-stress-font";
      st.textContent = "* { font-family: Arial, sans-serif !important; }";
      document.head.appendChild(st);
    })()`,
  },
];

export async function runStressChecks(browser, { resolvedUrl, viewport, viewportName }) {
  const findings = [];
  const summary = [];

  for (const mut of STRESS_MUTATORS) {
    const page = await browser.openPage({ ...viewport, darkMode: false, reducedMotion: false });
    try {
      await page.navigate(resolvedUrl);
      const baseline = await page.evalJS(CHECK_OVERFLOW_AND_CLIP);
      await page.evalJS(mut.apply);
      await page.evalJS(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
      const res = await page.evalJS(CHECK_OVERFLOW_AND_CLIP);
      const passed = !res.overflow && res.clippedCount === 0;
      const overflowRegression = res.overflow && (!baseline.overflow || res.scrollWidth - baseline.scrollWidth > 2);
      const clippingRegression = res.clippedCount > baseline.clippedCount;
      summary.push({
        scenario: mut.label,
        id: mut.scenario,
        overflow: res.overflow,
        clippedCount: res.clippedCount,
        baselineOverflow: baseline.overflow,
        baselineClippedCount: baseline.clippedCount,
        regression: overflowRegression || clippingRegression,
        passed,
      });

      if (res.overflow) {
        findings.push({
          rule: `stress-overflow-${mut.scenario}`,
          bc: "BC-10",
          severity: overflowRegression ? "ERROR" : "WARN",
          viewport: `${viewportName}/stress`,
          message: `Stress [${mut.label}] ${overflowRegression ? "introduced/worsened" : "retained"} horizontal overflow (${res.scrollWidth}px > ${res.viewportWidth}px).`,
        });
      }
      if (res.clippedCount > 0) {
        findings.push({
          rule: `stress-clipped-${mut.scenario}`,
          bc: "BC-10",
          severity: clippingRegression ? "ERROR" : "WARN",
          viewport: `${viewportName}/stress`,
          message: `Stress [${mut.label}] ${clippingRegression ? "introduced additional" : "retained"} clipped ${res.clippedCount} text elements (${res.clippedSamples.join("; ")}).`,
        });
      }
    } finally {
      await page.close();
    }
  }

  return { findings, summary };
}
