// Photo handling in the browser: shrink on import, black & white on demand,
// and turning a phone photo of handwriting into a clean, transparent signature.

const MAX_EDGE = 2160; // plenty for a 1080-wide post, even zoomed in
const THUMB_EDGE = 360;

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

function toBlob(c: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't save image"))), type, quality));
}

function scaled(src: ImageBitmap, maxEdge: number) {
  const k = Math.min(1, maxEdge / Math.max(src.width, src.height));
  const c = canvas(src.width * k, src.height * k);
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

// createImageBitmap honors the camera's orientation (EXIF) in current browsers.
export async function preparePhoto(file: Blob) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const full = scaled(bmp, MAX_EDGE);
  const thumb = scaled(bmp, THUMB_EDGE);
  bmp.close();
  return {
    blob: await toBlob(full, "image/jpeg", 0.92),
    thumb: await toBlob(thumb, "image/jpeg", 0.8),
    w: full.width,
    h: full.height,
  };
}

export function exportCanvas(c: HTMLCanvasElement) {
  return toBlob(c, "image/png");
}

// Black & white by luminance. Done by hand because Safari's canvas has no filter support.
export function monochrome(src: ImageBitmap): HTMLCanvasElement {
  const c = canvas(src.width, src.height);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    d[i] = d[i + 1] = d[i + 2] = l;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

// Handwriting on paper → black ink on transparent. Evens out shadows and uneven light
// by comparing each pixel to the paper's brightness around it.
export async function cleanHandwriting(file: Blob): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const src = scaled(bmp, 1600);
  bmp.close();
  const W = src.width;
  const H = src.height;
  const ctx = src.getContext("2d")!;
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;

  const lum = new Float32Array(W * H);
  for (let i = 0, p = 0; p < lum.length; i += 4, p++) lum[p] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

  // Paper brightness: the brightest value in each block, smoothly interpolated.
  const B = 32;
  const gw = Math.ceil(W / B);
  const gh = Math.ceil(H / B);
  const grid = new Float32Array(gw * gh);
  for (let gy = 0; gy < gh; gy++) {
    for (let gx = 0; gx < gw; gx++) {
      const vals: number[] = [];
      for (let y = gy * B; y < Math.min(H, gy * B + B); y += 2) {
        for (let x = gx * B; x < Math.min(W, gx * B + B); x += 2) vals.push(lum[y * W + x]);
      }
      vals.sort((a, b) => a - b);
      grid[gy * gw + gx] = vals[Math.floor(vals.length * 0.9)] ?? 255;
    }
  }
  const paper = (x: number, y: number) => {
    const fx = Math.min(gw - 1, Math.max(0, x / B - 0.5));
    const fy = Math.min(gh - 1, Math.max(0, y / B - 0.5));
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const x1 = Math.min(gw - 1, x0 + 1);
    const y1 = Math.min(gh - 1, y0 + 1);
    const tx = fx - x0;
    const ty = fy - y0;
    const top = grid[y0 * gw + x0] * (1 - tx) + grid[y0 * gw + x1] * tx;
    const bot = grid[y1 * gw + x0] * (1 - tx) + grid[y1 * gw + x1] * tx;
    return top * (1 - ty) + bot * ty;
  };

  const alpha = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      const dark = 1 - lum[p] / Math.max(1, paper(x, y));
      // Pen ink is far darker than the paper around it; creases and soft shadows are only a
      // little darker, so they fall below the ramp and disappear.
      alpha[p] = Math.min(1, Math.max(0, (dark - 0.22) / 0.26));
    }
  }

  removeRuledLines(alpha, W, H);

  // Keep the main cluster of writing; faint specks, page edges and fingers fall away.
  const box = inkBounds(alpha, W, H);
  if (!box) throw new Error("No handwriting found");
  const [minX, minY, maxX, maxY] = box;
  dropFlecks(alpha, W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      const inside = x >= minX && x <= maxX && y >= minY && y <= maxY;
      const a = inside && alpha[p] > 0.2 ? alpha[p] : 0;
      const i = p * 4;
      d[i] = d[i + 1] = d[i + 2] = 0;
      d[i + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(img, 0, 0);

  const pad = 14;
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const out = canvas(Math.min(W, maxX + pad) - cx, Math.min(H, maxY + pad) - cy);
  out.getContext("2d")!.drawImage(src, cx, cy, out.width, out.height, 0, 0, out.width, out.height);
  return toBlob(out, "image/png");
}

// Tiny or faint islands of "ink" are paper grain and rule remnants, not pen. A real dot
// (an i, an accent) is small but solid, so it survives on its darkness.
function dropFlecks(alpha: Float32Array, W: number, H: number) {
  const minArea = Math.max(12, Math.round((W * H) / 40000));
  const seen = new Uint8Array(W * H);
  const stack: number[] = [];
  const members: number[] = [];
  for (let start = 0; start < alpha.length; start++) {
    if (seen[start] || alpha[start] <= 0.2) continue;
    members.length = 0;
    let peak = 0;
    stack.push(start);
    seen[start] = 1;
    while (stack.length) {
      const p = stack.pop()!;
      members.push(p);
      if (alpha[p] > peak) peak = alpha[p];
      const x = p % W;
      const y = (p - x) / W;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const q = ny * W + nx;
          if (!seen[q] && alpha[q] > 0.2) { seen[q] = 1; stack.push(q); }
        }
      }
    }
    if (members.length < minArea || peak < 0.6) for (const p of members) alpha[p] = 0;
  }
}

// The densest run of rows (and then columns) with real ink, allowing small gaps
// between lines of writing.
function inkBounds(alpha: Float32Array, W: number, H: number): [number, number, number, number] | null {
  const profile = (len: number, count: (i: number) => number) => {
    const v = Array.from({ length: len }, (_, i) => count(i));
    const peak = v.indexOf(Math.max(...v));
    if (v[peak] < 3) return null;
    const gap = Math.round(Math.max(W, H) / 22);
    const solid = (i: number) => v[i] >= 2;
    let lo = peak;
    let hi = peak;
    for (let i = peak, miss = 0; i >= 0 && miss <= gap; i--) {
      if (solid(i)) { lo = i; miss = 0; } else miss++;
    }
    for (let i = peak, miss = 0; i < len && miss <= gap; i++) {
      if (solid(i)) { hi = i; miss = 0; } else miss++;
    }
    return [lo, hi] as const;
  };
  const rows = profile(H, (y) => {
    let n = 0;
    for (let x = 0; x < W; x++) if (alpha[y * W + x] > 0.5) n++;
    return n;
  });
  if (!rows) return null;
  const cols = profile(W, (x) => {
    let n = 0;
    for (let y = rows[0]; y <= rows[1]; y++) if (alpha[y * W + x] > 0.5) n++;
    return n;
  });
  if (!cols) return null;
  return [cols[0], rows[0], cols[1], rows[1]];
}

// Notebook paper: erase the printed rules but keep the pen strokes that cross them.
// Works in narrow vertical strips so a slightly tilted photo still finds each line.
function removeRuledLines(alpha: Float32Array, W: number, H: number) {
  const STRIP = 80;
  const maxThick = Math.max(8, Math.round(H / 70));
  const ink = (x: number, y: number) => x >= 0 && x < W && y >= 0 && y < H && alpha[y * W + x] > 0.3;
  for (let x0 = 0; x0 < W; x0 += STRIP) {
    const x1 = Math.min(W, x0 + STRIP);
    const span = x1 - x0;
    const isRule = new Uint8Array(H);
    for (let y = 0; y < H; y++) {
      let n = 0;
      for (let x = x0; x < x1; x++) if (alpha[y * W + x] > 0.2) n++;
      if (n > span * 0.6) isRule[y] = 1;
    }
    for (let y = 0; y < H; y++) {
      if (!isRule[y]) continue;
      let end = y;
      while (end + 1 < H && isRule[end + 1]) end++;
      if (end - y > maxThick) {
        y = end; // too thick to be a printed rule
        continue;
      }
      const top = Math.max(0, y - 2);
      const bot = Math.min(H - 1, end + 2);
      for (let x = x0; x < x1; x++) {
        // Keep the rule only where a pen stroke truly crosses it (ink above AND below, allowing
        // a slant) or lands right on it (ink directly above or below). Everything else is rule.
        const near = (y: number, reach: number) => {
          for (let dx = -reach; dx <= reach; dx++) if (ink(x + dx, y)) return true;
          return false;
        };
        const crosses = (near(top - 3, 3) || near(top - 5, 3)) && (near(bot + 3, 3) || near(bot + 5, 3));
        const touches = near(top - 1, 0) || near(bot + 1, 0);
        if (crosses || touches) continue;
        for (let yy = top; yy <= bot; yy++) alpha[yy * W + x] = 0;
      }
      y = end;
    }
  }
}

// The signature, recolored to match the slide's ink.
export function tint(src: ImageBitmap, color: string) {
  const c = canvas(src.width, src.height);
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

// A logo: keep transparency; if it arrives on a solid white background (a JPG, say),
// clear the white so it can sit on photos. Trimmed to its edges.
export async function prepareLogo(file: Blob): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const src = scaled(bmp, 1200);
  bmp.close();
  const W = src.width;
  const H = src.height;
  const ctx = src.getContext("2d", { willReadFrequently: true })!;
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;

  let transparent = false;
  for (let i = 3; i < d.length; i += 16) {
    if (d[i] < 250) {
      transparent = true;
      break;
    }
  }
  const corner = (x: number, y: number) => {
    const i = (y * W + x) * 4;
    return Math.min(d[i], d[i + 1], d[i + 2]);
  };
  const whiteBackground = !transparent && [corner(0, 0), corner(W - 1, 0), corner(0, H - 1), corner(W - 1, H - 1)].every((v) => v > 236);
  if (whiteBackground) {
    for (let i = 0; i < d.length; i += 4) {
      // How far from white, in the strongest channel: soft edges stay soft.
      const away = 255 - Math.min(d[i], d[i + 1], d[i + 2]);
      const a = Math.min(1, Math.max(0, (away - 12) / 60));
      if (a < 1) {
        // Un-blend from white so edges don't keep a pale fringe.
        for (let c = 0; c < 3; c++) d[i + c] = a > 0 ? Math.max(0, Math.min(255, (d[i + c] - 255 * (1 - a)) / a)) : 0;
      }
      d[i + 3] = Math.round(a * 255);
    }
    ctx.putImageData(img, 0, 0);
  }

  // Trim empty edges.
  let minX = W, minY = H, maxX = -1, maxY = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX) throw new Error("That image looks empty");
  const out = canvas(maxX - minX + 1, maxY - minY + 1);
  out.getContext("2d")!.drawImage(src, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  return toBlob(out, "image/png");
}
