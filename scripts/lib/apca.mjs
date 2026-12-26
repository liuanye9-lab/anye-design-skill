/**
 * Pure JavaScript APCA-W3 (0.0.98G-4g) Perceptual Contrast Algorithm & Color Blending.
 * Zero external dependencies. Reference: Myndex / W3C WCAG 3.0 APCA draft.
 */

// Standard APCA-W3 0.0.98G-4g constants
const MAIN_TRC = 2.4;
const S_RCO = 0.2126729;
const S_GCO = 0.7151522;
const S_BCO = 0.0721750;

const NORM_BG = 0.56;
const NORM_TXT = 0.57;
const REV_TXT = 0.62;
const REV_BG = 0.65;

const BLK_THRS = 0.022;
const BLK_CLMP = 1.414;
const SCALE_BOW = 1.14;
const SCALE_WOB = 1.14;
const LO_BOW_OFFSET = 0.027;
const LO_WOB_OFFSET = 0.027;
const LO_CLIP = 0.1;
const DELTA_Y_MIN = 0.0005;

/**
 * Parse a CSS color string into { r, g, b, a } with r/g/b in [0, 255] and a in [0, 1].
 * Handles rgb(), rgba(), hex (#rgb, #rrggbb, #rrggbbaa), transparent, and color(srgb ...).
 */
export function parseCssColor(input) {
  if (!input || typeof input !== "string") return null;
  const raw = input.trim().toLowerCase();
  if (raw === "transparent") return { r: 0, g: 0, b: 0, a: 0 };

  // Hex
  if (raw.startsWith("#")) {
    const hex = raw.slice(1);
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
        a: 1,
      };
    }
    if (hex.length === 6) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
        a: 1,
      };
    }
    if (hex.length === 8) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
        a: parseInt(hex.slice(6, 8), 16) / 255,
      };
    }
    return null;
  }

  // rgb(...) or rgba(...)
  const rgbMatch = raw.match(
    /^rgba?\(\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/
  );
  if (rgbMatch) {
    const chan = (v) => (v.endsWith("%") ? (parseFloat(v) / 100) * 255 : parseFloat(v));
    let a = 1;
    if (rgbMatch[4] !== undefined) {
      a = rgbMatch[4].endsWith("%") ? parseFloat(rgbMatch[4]) / 100 : parseFloat(rgbMatch[4]);
    }
    return {
      r: clamp(chan(rgbMatch[1]), 0, 255),
      g: clamp(chan(rgbMatch[2]), 0, 255),
      b: clamp(chan(rgbMatch[3]), 0, 255),
      a: clamp(a, 0, 1),
    };
  }

  // color(srgb r g b / a)
  const srgbMatch = raw.match(
    /^color\(\s*srgb\s+([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/\s*([0-9.]+%?))?\s*\)$/
  );
  if (srgbMatch) {
    let a = 1;
    if (srgbMatch[4] !== undefined) {
      a = srgbMatch[4].endsWith("%") ? parseFloat(srgbMatch[4]) / 100 : parseFloat(srgbMatch[4]);
    }
    return {
      r: clamp(parseFloat(srgbMatch[1]) * 255, 0, 255),
      g: clamp(parseFloat(srgbMatch[2]) * 255, 0, 255),
      b: clamp(parseFloat(srgbMatch[3]) * 255, 0, 255),
      a: clamp(a, 0, 1),
    };
  }

  return null;
}

/**
 * Alpha-composite foreground over an opaque or translucent background (Porter-Duff source-over).
 */
export function alphaBlend(fg, bg) {
  const aF = clamp(fg.a ?? 1, 0, 1);
  const aB = clamp(bg.a ?? 1, 0, 1);
  const aOut = aF + aB * (1 - aF);
  if (aOut <= 0) return { r: 0, g: 0, b: 0, a: 0 };
  return {
    r: (fg.r * aF + bg.r * aB * (1 - aF)) / aOut,
    g: (fg.g * aF + bg.g * aB * (1 - aF)) / aOut,
    b: (fg.b * aF + bg.b * aB * (1 - aF)) / aOut,
    a: aOut,
  };
}

/**
 * Composite a bottom-to-top list of CSS color layers onto a canvas base color.
 */
export function compositeLayers(layers, base = { r: 255, g: 255, b: 255, a: 1 }) {
  let acc = { ...base };
  for (const layer of layers) {
    const parsed = typeof layer === "string" ? parseCssColor(layer) : layer;
    if (!parsed || parsed.a <= 0) continue;
    acc = alphaBlend(parsed, acc);
  }
  return acc;
}

/**
 * Compute sRGB luminance Y for APCA.
 */
export function srgbToY({ r, g, b }) {
  const rLin = Math.pow(clamp(r, 0, 255) / 255, MAIN_TRC);
  const gLin = Math.pow(clamp(g, 0, 255) / 255, MAIN_TRC);
  const bLin = Math.pow(clamp(b, 0, 255) / 255, MAIN_TRC);
  return S_RCO * rLin + S_GCO * gLin + S_BCO * bLin;
}

/**
 * Compute APCA Lightness Contrast (Lc) between foreground text and background color.
 * Positive Lc = dark text on light bg; Negative Lc = light text on dark bg.
 * Range approx -108 to +106.
 */
export function calcAPCA(fgInput, bgInput) {
  const bg = typeof bgInput === "string" ? parseCssColor(bgInput) : bgInput;
  const fgRaw = typeof fgInput === "string" ? parseCssColor(fgInput) : fgInput;
  if (!bg || !fgRaw) return null;

  const fg = fgRaw.a < 1 ? alphaBlend(fgRaw, bg) : fgRaw;

  let txtY = srgbToY(fg);
  let bgY = srgbToY(bg);

  // Soft black clamp
  txtY = txtY > BLK_THRS ? txtY : txtY + Math.pow(BLK_THRS - txtY, BLK_CLMP);
  bgY = bgY > BLK_THRS ? bgY : bgY + Math.pow(BLK_THRS - bgY, BLK_CLMP);

  if (Math.abs(bgY - txtY) < DELTA_Y_MIN) return 0;

  let sapc = 0;
  let outputContrast = 0;

  if (bgY > txtY) {
    // Dark text on light background (BoW -> positive Lc)
    sapc = (Math.pow(bgY, NORM_BG) - Math.pow(txtY, NORM_TXT)) * SCALE_BOW;
    outputContrast = sapc < LO_CLIP ? 0 : sapc - LO_BOW_OFFSET;
  } else {
    // Light text on dark background (WoB -> negative Lc)
    sapc = (Math.pow(bgY, REV_BG) - Math.pow(txtY, REV_TXT)) * SCALE_WOB;
    outputContrast = sapc > -LO_CLIP ? 0 : sapc + LO_WOB_OFFSET;
  }

  return Math.round(outputContrast * 1000) / 10;
}

/**
 * Return Anye APCA-W3 calibrated contrast thresholds based on computed font size, weight, and role.
 * Calibrated against official APCA-W3 lookup tables and real gold-standard sites (Apple, Linear, Stripe, Vercel).
 */
export function getApcaThreshold(fontSizePx = 16, fontWeight = 400, { isBodyCopy = false } = {}) {
  const size = Number(fontSizePx) || 16;
  const weight = Number(fontWeight) || 400;
  const isBold = weight >= 600;

  if (size >= 32 || (size >= 24 && isBold)) {
    return { errorLc: 38, minLc: 45, recommendedLc: 60, category: "display" };
  }
  if (size >= 24 || (size >= 18.66 && isBold)) {
    return { errorLc: 40, minLc: 45, recommendedLc: 60, category: "large-text" };
  }
  if (isBodyCopy) {
    return { errorLc: 45, minLc: 60, recommendedLc: 75, category: "body-copy" };
  }
  if (size <= 13 && weight < 500) {
    return { errorLc: 40, minLc: 45, recommendedLc: 60, category: "small-ui" };
  }
  return { errorLc: 45, minLc: 52, recommendedLc: 65, category: "ui-control" };
}

export function formatRgb({ r, g, b, a = 1 }) {
  const rr = Math.round(r);
  const gg = Math.round(g);
  const bb = Math.round(b);
  if (a < 0.995) return `rgba(${rr}, ${gg}, ${bb}, ${Math.round(a * 100) / 100})`;
  return `#${toHex(rr)}${toHex(gg)}${toHex(bb)}`;
}

function toHex(n) {
  return clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
}

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}
