/**
 * Zero-dependency Chrome/Chromium/Edge launcher and native WebSocket CDP client (Node 22+).
 */

import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function findBrowserBinary() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }

  const byPlatform = {
    win32: [
      `${process.env.PROGRAMFILES}\\Google\\Chrome\\Application\\chrome.exe`,
      `${process.env["PROGRAMFILES(X86)"]}\\Google\\Chrome\\Application\\chrome.exe`,
      `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
      `${process.env.PROGRAMFILES}\\Microsoft\\Edge\\Application\\msedge.exe`,
      `${process.env["PROGRAMFILES(X86)"]}\\Microsoft\\Edge\\Application\\msedge.exe`,
      `${process.env.LOCALAPPDATA}\\Microsoft\\Edge\\Application\\msedge.exe`,
    ],
    darwin: [
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Chromium.app/Contents/MacOS/Chromium",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    ],
    linux: [
      "/usr/bin/google-chrome",
      "/usr/bin/google-chrome-stable",
      "/usr/bin/chromium",
      "/usr/bin/chromium-browser",
      "/usr/bin/microsoft-edge",
    ],
  };

  for (const candidate of byPlatform[process.platform] || []) {
    if (candidate && existsSync(candidate)) return candidate;
  }

  const cmd = process.platform === "win32" ? "where.exe" : "which";
  for (const name of ["chrome", "google-chrome", "google-chrome-stable", "chromium", "msedge", "microsoft-edge"]) {
    const res = spawnSync(cmd, [name], { encoding: "utf8" });
    if (res.status === 0 && res.stdout.trim()) {
      const first = res.stdout.trim().split(/\r?\n/)[0];
      if (existsSync(first)) return first;
    }
  }

  throw new Error(
    "Could not locate Chrome, Chromium, or Edge. Install one or set CHROME_PATH to the browser executable."
  );
}

export function resolveTargetUrl(target) {
  if (/^https?:\/\//i.test(target) || /^file:\/\//i.test(target)) {
    return target;
  }
  const abs = resolve(target);
  if (!existsSync(abs)) {
    throw new Error(`Target file not found: ${abs}`);
  }
  return pathToFileURL(abs).href;
}

export async function launchBrowser() {
  const binary = findBrowserBinary();
  const profileDir = mkdtempSync(join(tmpdir(), "anye-audit-"));

  const args = [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profileDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--disable-background-networking",
    "--disable-sync",
    "--metrics-recording-only",
    "--mute-audio",
    "--hide-scrollbars",
    "--allow-file-access-from-files",
    "about:blank",
  ];

  const proc = spawn(binary, args, { stdio: "ignore" });
  const portFile = join(profileDir, "DevToolsActivePort");

  for (let i = 0; i < 200 && !existsSync(portFile); i++) {
    if (proc.exitCode !== null) {
      throw new Error(`Browser exited prematurely with code ${proc.exitCode}`);
    }
    await sleep(100);
  }
  if (!existsSync(portFile)) {
    proc.kill();
    throw new Error("Timed out waiting for Chrome DevToolsActivePort (20s).");
  }

  const [port, wsPath] = readFileSync(portFile, "utf8").trim().split(/\r?\n/);
  const ws = new WebSocket(`ws://127.0.0.1:${port}${wsPath}`);

  await new Promise((ok, fail) => {
    const timer = setTimeout(() => fail(new Error("CDP WebSocket open timeout")), 10000);
    ws.addEventListener("open", () => {
      clearTimeout(timer);
      ok();
    });
    ws.addEventListener("error", (err) => {
      clearTimeout(timer);
      fail(new Error(`CDP WebSocket error: ${err.message || "connection failed"}`));
    });
  });

  let nextId = 0;
  const pending = new Map();
  const listeners = new Set();

  ws.addEventListener("message", ({ data }) => {
    const msg = JSON.parse(typeof data === "string" ? data : data.toString("utf8"));
    if (msg.id && pending.has(msg.id)) {
      const { resolve: ok, reject: fail, timer } = pending.get(msg.id);
      clearTimeout(timer);
      pending.delete(msg.id);
      if (msg.error) fail(new Error(`${msg.error.message} (${msg.error.code})`));
      else ok(msg.result);
    } else {
      for (const fn of listeners) fn(msg);
    }
  });

  function send(method, params = {}, sessionId = undefined, timeoutMs = 15000) {
    return new Promise((ok, fail) => {
      const id = ++nextId;
      const timer = setTimeout(() => {
        pending.delete(id);
        fail(new Error(`CDP timeout (${timeoutMs}ms): ${method}`));
      }, timeoutMs);
      pending.set(id, { resolve: ok, reject: fail, timer });
      const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
      ws.send(JSON.stringify(payload));
    });
  }

  async function openPage({
    width = 1440,
    height = 900,
    deviceScaleFactor = 1,
    mobile = false,
    darkMode = false,
    reducedMotion = false,
  } = {}) {
    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });

    const pageSend = (method, params = {}, timeoutMs = 15000) =>
      send(method, params, sessionId, timeoutMs);

    await pageSend("Page.enable");
    await pageSend("Runtime.enable");
    await pageSend("DOM.enable");

    await pageSend("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor,
      mobile,
    });

    if (mobile) {
      await pageSend("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    }

    const features = [];
    features.push({ name: "prefers-color-scheme", value: darkMode ? "dark" : "light" });
    features.push({ name: "prefers-reduced-motion", value: reducedMotion ? "reduce" : "no-preference" });
    await pageSend("Emulation.setEmulatedMedia", { features });

    const consoleErrors = [];
    const pageExceptions = [];

    const onEvent = (msg) => {
      if (msg.sessionId !== sessionId) return;
      if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
        const text = (msg.params.args || []).map((a) => a.value ?? a.description ?? "").join(" ");
        consoleErrors.push(text.slice(0, 240));
      }
      if (msg.method === "Runtime.exceptionThrown") {
        const ex = msg.params?.exceptionDetails;
        const text = ex?.exception?.description || ex?.text || "Uncaught exception";
        pageExceptions.push(text.slice(0, 240));
      }
    };
    listeners.add(onEvent);

    async function navigate(url) {
      let loaded = false;
      const waitLoad = new Promise((ok) => {
        const handler = (msg) => {
          if (msg.sessionId === sessionId && msg.method === "Page.loadEventFired") {
            loaded = true;
            listeners.delete(handler);
            ok();
          }
        };
        listeners.add(handler);
        setTimeout(() => {
          if (!loaded) {
            listeners.delete(handler);
            ok();
          }
        }, 12000);
      });

      await pageSend("Page.navigate", { url });
      await waitLoad;
      // Wait for fonts + 2 frames settle
      await evalJS(`(async () => {
        if (document.fonts && document.fonts.ready) {
          try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2000))]); } catch {}
        }
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      })()`);
      await sleep(250);
    }

    async function evalJS(expression) {
      const res = await pageSend("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (res.exceptionDetails) {
        const detail = res.exceptionDetails.exception?.description || res.exceptionDetails.text;
        throw new Error(`Page eval error: ${detail}`);
      }
      return res.result?.value;
    }

    async function screenshot(outPath, { fullPage = false, scale = 1 } = {}) {
      mkdirSync(dirname(outPath), { recursive: true });
      const params = { format: "png", fromSurface: true };
      if (fullPage) {
        const metrics = await pageSend("Page.getLayoutMetrics");
        const contentSize = metrics.cssContentSize || metrics.contentSize;
        const clipHeight = Math.min(Math.ceil(contentSize.height || height), 5000);
        params.clip = { x: 0, y: 0, width, height: clipHeight, scale };
        params.captureBeyondViewport = true;
      } else if (scale !== 1) {
        // Scale the existing viewport capture; keep CSS layout and media queries unchanged.
        params.clip = { x: 0, y: 0, width, height, scale };
      }
      const { data } = await pageSend("Page.captureScreenshot", params, 20000);
      writeFileSync(outPath, Buffer.from(data, "base64"));
      return outPath;
    }

    async function setMedia({ darkMode: dm, reducedMotion: rm }) {
      const feats = [];
      if (dm !== undefined) feats.push({ name: "prefers-color-scheme", value: dm ? "dark" : "light" });
      if (rm !== undefined) feats.push({ name: "prefers-reduced-motion", value: rm ? "reduce" : "no-preference" });
      await pageSend("Emulation.setEmulatedMedia", { features: feats });
      await sleep(200);
    }

    async function closePage() {
      listeners.delete(onEvent);
      try {
        await send("Target.closeTarget", { targetId });
      } catch {}
    }

    return {
      sessionId,
      send: pageSend,
      navigate,
      evalJS,
      screenshot,
      setMedia,
      close: closePage,
      getErrors: () => ({ consoleErrors: [...consoleErrors], pageExceptions: [...pageExceptions] }),
    };
  }

  async function close() {
    try {
      await Promise.race([send("Browser.close"), sleep(1500)]);
    } catch {}
    try {
      ws.close();
    } catch {}
    try {
      proc.kill();
    } catch {}
    for (let i = 0; i < 8; i++) {
      try {
        rmSync(profileDir, { recursive: true, force: true });
        break;
      } catch {
        await sleep(250);
      }
    }
  }

  return { binary, openPage, close };
}
