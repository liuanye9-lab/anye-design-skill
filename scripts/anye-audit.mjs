#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
/**
 * Anye Design Skill — Gate 1 Zero-Dependency CDP Audit CLI (v2.0, Node 22+).
 *
 * Usage:
 *   node scripts/anye-audit.mjs <url-or-html-file> [options]
 *
 * Options:
 *   --viewports desktop,mobile          Viewports to audit (default: desktop,mobile)
 *   --only geometry,optics,ux,motion    Subset of audit scopes
 *   --stress                            Run 4-scenario stress tests (1.4x l10n, 50ch, 200% zoom, font fallback)
 *   --out <dir>                         Output directory for reports & evidence pack (default: .anye-audit)
 *   --no-screenshots                    Skip capturing PNG evidence pack
 *   --json                              Print JSON report to stdout
 *   --help                              Show usage
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launchBrowser, resolveTargetUrl } from "./lib/cdp.mjs";
import { runDomChecks } from "./lib/checks-dom.mjs";
import { runInteractionAndMotionChecks } from "./lib/checks-interaction.mjs";
import { runStressChecks } from "./lib/checks-stress.mjs";
import { buildAuditReport, formatMarkdownReport } from "./lib/reporter.mjs";

const ALL_SCOPES = ["geometry", "optics", "ux", "motion"];
const VIEWPORT_PRESETS = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false },
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, mobile: true },
};

function parseArgs(argv) {
  const opts = {
    target: null,
    viewports: ["desktop", "mobile"],
    scopes: [...ALL_SCOPES],
    stress: false,
    outDir: ".anye-audit",
    screenshots: true,
    json: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--no-screenshots") {
      opts.screenshots = false;
    } else if (arg === "--stress") {
      opts.stress = true;
    } else if (arg === "--json") {
      opts.json = true;
    } else if (arg === "--out" && argv[i + 1]) {
      opts.outDir = argv[++i];
    } else if (arg === "--viewports" && argv[i + 1]) {
      opts.viewports = argv[++i].split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    } else if (arg === "--only" && argv[i + 1]) {
      opts.scopes = argv[++i].split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    } else if (!arg.startsWith("-") && !opts.target) {
      opts.target = arg;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

export async function runAudit(opts) {
  const startTime = Date.now();
  const resolvedUrl = resolveTargetUrl(opts.target);
  const outRoot = resolve(opts.outDir || ".anye-audit");
  const evidenceDir = join(outRoot, "evidence");
  mkdirSync(outRoot, { recursive: true });

  const browser = await launchBrowser();
  const findings = [];
  const entropy = {};
  const screenshots = {};
  let motionTelemetry = null;
  let stressSummary = null;
  const coverage = { dom: [], liveSample: [], stressViewport: null, darkProbe: "not-run", squint: "not-run" };

  try {
    for (const vpName of opts.viewports) {
      const vp = VIEWPORT_PRESETS[vpName];
      if (!vp) throw new Error(`Unknown viewport "${vpName}". Use: desktop, mobile`);

      const page = await browser.openPage({ ...vp, darkMode: false, reducedMotion: false });
      try {
        await page.navigate(resolvedUrl);

        if (opts.screenshots) {
          const lightShot = join(evidenceDir, `${vpName}-light.png`);
          await page.screenshot(lightShot, { fullPage: false });
          screenshots[`${vpName}-light`] = lightShot;
          if (vpName === "desktop") {
            const squintShot = join(evidenceDir, "squint-480.png");
            await page.screenshot(squintShot, { fullPage: false, scale: 480 / vp.width });
            screenshots["squint-480"] = squintShot;
            coverage.squint = "same desktop viewport scaled to 480px";
          }
        }

        const lightCanvasBg = await page.evalJS(`getComputedStyle(document.body).backgroundColor`);

        // Run DOM probes (Geometry, Optics, UX, Design Entropy)
        const domRes = await runDomChecks(page, {
          viewportName: vpName,
          isMobile: vp.mobile,
          darkMode: false,
          scopes: opts.scopes,
        });
        findings.push(...domRes.findings);
        coverage.dom.push(vpName);
        entropy[vpName] = domRes.entropy;

        // Run Live Interaction & Motion probes on primary desktop viewport
        const runLiveOnThis = vpName === "desktop" || !opts.viewports.includes("desktop");
        if (runLiveOnThis) {
          const liveRes = await runInteractionAndMotionChecks(page, {
            viewportName: vpName,
            scopes: opts.scopes,
          });
          findings.push(...liveRes.findings);
          coverage.liveSample.push(vpName);
          if (opts.scopes.includes("motion")) motionTelemetry = liveRes.telemetry;
        }

        // Runtime console/exception errors
        const errs = page.getErrors();
        for (const msg of [...errs.consoleErrors, ...errs.pageExceptions].slice(0, 5)) {
          findings.push({
            rule: "runtime-error",
            bc: "BC-10",
            severity: "ERROR",
            viewport: vpName,
            message: `Browser runtime/console error: ${msg}`,
          });
        }

        // Dual Dark-Mode Probe on Desktop: supports BOTH prefers-color-scheme AND .dark / [data-theme="dark"]
        if (vpName === "desktop") {
          await page.setMedia({ darkMode: true, reducedMotion: false });
          let darkCanvasBg = await page.evalJS(`getComputedStyle(document.body).backgroundColor`);

          // If media query alone did not change theme, try class/attribute dark mode toggle
          if (darkCanvasBg === lightCanvasBg) {
            await page.evalJS(`(() => {
              document.documentElement.classList.add("dark");
              document.documentElement.setAttribute("data-theme", "dark");
            })()`);
            await page.evalJS(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
            darkCanvasBg = await page.evalJS(`getComputedStyle(document.body).backgroundColor`);
          }

          coverage.darkProbe = darkCanvasBg !== lightCanvasBg ? "body-background-changed" : "body-background-unchanged; theme support not established";
          if (opts.screenshots) {
            const darkShot = join(evidenceDir, "desktop-dark.png");
            await page.screenshot(darkShot, { fullPage: false });
            screenshots["desktop-dark"] = darkShot;
          }

          // Only run dark-polarity APCA if page actually entered dark mode (or already was dark)
          if (opts.scopes.includes("optics") && darkCanvasBg !== lightCanvasBg) {
            const darkDom = await runDomChecks(page, {
              viewportName: "desktop-dark",
              isMobile: false,
              darkMode: true,
              scopes: ["optics"],
            });
            findings.push(...darkDom.findings.filter((f) => f.rule === "apca-contrast-fail"));
          }
        }
      } finally {
        await page.close();
      }
    }

    // Optional 4-scenario stress test (1.4x l10n, 50ch, 200% zoom, font fallback)
    if (opts.stress) {
      const stressVpName = opts.viewports.includes("mobile") ? "mobile" : opts.viewports[0];
      coverage.stressViewport = stressVpName;
      const stressRes = await runStressChecks(browser, {
        resolvedUrl,
        viewport: VIEWPORT_PRESETS[stressVpName],
        viewportName: stressVpName,
      });
      findings.push(...stressRes.findings);
      stressSummary = stressRes.summary;
    }

  } finally {
    await browser.close();
  }

  const report = buildAuditReport({
    target: opts.target,
    resolvedUrl,
    viewports: opts.viewports,
    scopes: opts.scopes,
    findings,
    entropy,
    motionTelemetry,
    stressSummary,
    coverage,
    screenshots,
    durationMs: Date.now() - startTime,
  });

  const md = formatMarkdownReport(report);
  writeFileSync(join(outRoot, "report.json"), JSON.stringify(report, null, 2), "utf8");
  writeFileSync(join(outRoot, "report.md"), md, "utf8");

  return { report, markdown: md, outRoot };
}

const isMain =
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isMain) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help || !opts.target) {
      console.log(`Anye Design Skill — Gate 1 CDP Audit CLI (v2.0)

Usage:
  node scripts/anye-audit.mjs <url-or-html-file> [options]

Options:
  --viewports desktop,mobile         Viewports to check (default: desktop,mobile)
  --only geometry,optics,ux,motion   Run specific scopes only
  --stress                           Run 4-scenario stress test (1.4x l10n, 50ch, 200% zoom, font fallback)
  --out <dir>                        Report & screenshot output folder (default: .anye-audit)
  --no-screenshots                   Skip capturing evidence PNGs
  --json                             Print JSON report to stdout
`);
      process.exit(opts.help ? 0 : 2);
    }

    const { report, markdown, outRoot } = await runAudit(opts);
    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(markdown);
      console.log(`Saved report to: ${join(outRoot, "report.md")}`);
    }
    process.exit(report.summary.exitCode);
  } catch (err) {
    console.error(`[anye-audit] Fatal error: ${err.message}`);
    process.exit(2);
  }
}
