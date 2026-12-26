import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseCssColor, alphaBlend, compositeLayers, calcAPCA, getApcaThreshold } from "../scripts/lib/apca.mjs";

describe("APCA-W3 Perceptual Contrast Engine (Calibrated v1.4)", () => {
  it("parses hex, rgb, rgba, transparent, and srgb colors", () => {
    assert.deepEqual(parseCssColor("#ffffff"), { r: 255, g: 255, b: 255, a: 1 });
    assert.deepEqual(parseCssColor("#000"), { r: 0, g: 0, b: 0, a: 1 });
    assert.deepEqual(parseCssColor("rgb(29, 29, 31)"), { r: 29, g: 29, b: 31, a: 1 });
    assert.deepEqual(parseCssColor("rgba(0, 113, 227, 0.5)"), { r: 0, g: 113, b: 227, a: 0.5 });
    assert.deepEqual(parseCssColor("transparent"), { r: 0, g: 0, b: 0, a: 0 });
  });

  it("composites translucent layers over opaque backgrounds accurately", () => {
    const out = alphaBlend({ r: 0, g: 0, b: 0, a: 0.5 }, { r: 255, g: 255, b: 255, a: 1 });
    assert.equal(Math.round(out.r), 128);
    assert.equal(out.a, 1);

    const layered = compositeLayers(["rgba(0, 0, 0, 0.1)", "rgba(255, 255, 255, 0.8)"], { r: 255, g: 255, b: 255, a: 1 });
    assert.ok(layered.r > 240 && layered.r <= 255);
  });

  it("computes high positive Lc for dark text on light bg and high negative Lc for light text on dark bg", () => {
    const bow = calcAPCA("#1d1d1f", "#f5f5f7");
    assert.ok(bow > 90 && bow < 106, `Expected BoW Lc > 90, got ${bow}`);

    const wob = calcAPCA("#f5f5f7", "#09090b");
    assert.ok(wob < -95 && wob > -110, `Expected WoB Lc < -95, got ${wob}`);
  });

  it("flags muddy gray text on chromatic purple/blue background", () => {
    const muddy = calcAPCA("#9ca3af", "#6366f1");
    assert.ok(Math.abs(muddy) < 30, `Expected muddy gray contrast < 30, got ${muddy}`);
  });

  it("verifies Apple Precision dark secondary ink passes APCA >= 60 on elevated #202024", () => {
    const darkSecondary = calcAPCA("#bebec6", "#202024");
    assert.ok(Math.abs(darkSecondary) >= 60, `Expected |Lc| >= 60, got ${darkSecondary}`);
  });

  it("distinguishes display, fluent body copy, and UI control APCA thresholds cleanly", () => {
    assert.equal(getApcaThreshold(36, 700).minLc, 45);
    assert.equal(getApcaThreshold(16, 400, { isBodyCopy: true }).minLc, 60);
    assert.equal(getApcaThreshold(14, 400, { isBodyCopy: false }).errorLc, 45);
  });
});
