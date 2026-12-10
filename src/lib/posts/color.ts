// Color helpers for Post Maker: build a whole theme from two or three picks,
// check that words stay readable, and find palettes inside a session's photos.

export type RGB = [number, number, number];

export function hexToRgb(hex: string): RGB {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0").slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]: RGB) {
  return "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
}

export function isHex(s: string) {
  return /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s.trim());
}

export function normalizeHex(s: string) {
  const t = s.trim();
  return rgbToHex(hexToRgb(t.startsWith("#") ? t : "#" + t));
}

// a → b by t (0 = a, 1 = b)
export function mix(a: string, b: string, t: number) {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
}

function channel(v: number) {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

// WCAG contrast ratio, 1–21.
export function contrast(a: string, b: string) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// Whichever of two colors reads better on a background.
export function bestOn(bg: string, a: string, b: string) {
  return contrast(bg, a) >= contrast(bg, b) ? a : b;
}

// ---------- HSL ----------

export function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  const R = r / 255, G = g / 255, B = b / 255;
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === R ? (G - B) / d + (G < B ? 6 : 0) : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  h /= 6;
  return [h, s, l];
}

export function hslToHex(h: number, s: number, l: number) {
  if (s === 0) return rgbToHex([l * 255, l * 255, l * 255]);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return rgbToHex([f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]);
}

// Keep a color's hue, set its lightness, and keep its saturation within a calm range.
function tone(rgb: RGB, l: number, maxS: number, minS = 0) {
  const [h, s] = rgbToHsl(rgb);
  return hslToHex(h, Math.min(maxS, Math.max(minS, s)), l);
}

// ---------- palettes from photos ----------

export interface Palette {
  label: string;
  bg: string;
  ink: string;
  pause: string;
}

// A small k-means over pixels sampled from the photos: the session's main tones.
export function sessionTones(sources: CanvasImageSource[], k = 8): { rgb: RGB; weight: number }[] {
  const px: RGB[] = [];
  const c = document.createElement("canvas");
  c.width = c.height = 40;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  for (const src of sources.slice(0, 24)) {
    ctx.clearRect(0, 0, 40, 40);
    ctx.drawImage(src, 0, 0, 40, 40);
    const d = ctx.getImageData(0, 0, 40, 40).data;
    for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]);
  }
  if (!px.length) return [];
  // Start centers spread across brightness so both highlights and shadows are found.
  const sorted = [...px].sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  let centers: RGB[] = Array.from({ length: k }, (_, i) => [...sorted[Math.floor(((i + 0.5) / k) * (sorted.length - 1))]] as RGB);
  let counts = new Array(k).fill(0);
  for (let iter = 0; iter < 10; iter++) {
    const sums = centers.map(() => [0, 0, 0]);
    counts = new Array(k).fill(0);
    for (const p of px) {
      let best = 0;
      let bd = Infinity;
      centers.forEach((cn, j) => {
        const dd = (p[0] - cn[0]) ** 2 + (p[1] - cn[1]) ** 2 + (p[2] - cn[2]) ** 2;
        if (dd < bd) {
          bd = dd;
          best = j;
        }
      });
      sums[best][0] += p[0];
      sums[best][1] += p[1];
      sums[best][2] += p[2];
      counts[best]++;
    }
    centers = centers.map((cn, j) => (counts[j] ? [sums[j][0] / counts[j], sums[j][1] / counts[j], sums[j][2] / counts[j]] : cn)) as RGB[];
  }
  return centers.map((rgb, j) => ({ rgb, weight: counts[j] / px.length })).filter((t) => t.weight > 0.01);
}

// Turn a session's tones into a few quiet, readable palettes.
export function palettesFromTones(tones: { rgb: RGB; weight: number }[]): Palette[] {
  if (tones.length < 2) return [];
  const byLight = [...tones].sort((a, b) => rgbToHsl(a.rgb)[2] - rgbToHsl(b.rgb)[2]);
  const darkest = byLight[0].rgb;
  const lightest = byLight[byLight.length - 1].rgb;
  // The most colorful tone that's also well represented: the session's "color".
  const vivid = [...tones].sort((a, b) => rgbToHsl(b.rgb)[1] * Math.sqrt(b.weight) - rgbToHsl(a.rgb)[1] * Math.sqrt(a.weight))[0].rgb;

  const out: Palette[] = [
    { label: "Light", bg: tone(vivid, 0.958, 0.3, 0.14), ink: tone(darkest, 0.17, 0.3), pause: tone(vivid, 0.26, 0.4) },
    { label: "Toned", bg: tone(vivid, 0.885, 0.34, 0.16), ink: tone(darkest, 0.15, 0.3), pause: tone(darkest, 0.2, 0.3) },
    { label: "Accent", bg: tone(lightest, 0.965, 0.18, 0.06), ink: tone(darkest, 0.17, 0.3), pause: tone(vivid, 0.4, 0.62, 0.3) },
    { label: "Dark", bg: tone(darkest, 0.11, 0.22), ink: tone(lightest, 0.92, 0.25), pause: tone(vivid, 0.8, 0.35) },
  ];
  // Every palette must keep words readable.
  return out.map((p) => (contrast(p.bg, p.ink) >= 7 ? p : { ...p, ink: luminance(p.bg) > 0.4 ? "#1c1a18" : "#f4f0e8" }));
}
