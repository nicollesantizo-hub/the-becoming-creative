// Draws a slide onto a canvas. The same function paints the editor preview, the slide
// thumbnails and the exported files, so what you see is exactly what you post.

import { FORMATS, logoOf, themeOf, type Frame, type Post, type Slide, type Theme } from "./types";
import type { TypeFaces } from "./fonts";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PhotoAsset {
  src: CanvasImageSource;
  w: number;
  h: number;
}

export interface Assets {
  faces: TypeFaces;
  photo: (id: string, bw: boolean) => PhotoAsset | null;
  signature: (color: string) => PhotoAsset | null;
  // color null = the logo's own colors
  logo: (color: string | null) => PhotoAsset | null;
}

export interface PaintOptions {
  scale: number;
  // Editor-only extras, never in exports.
  selectedFrame?: number | null;
  thirds?: boolean;
  gridCrop?: boolean;
  emptyHint?: boolean;
}

const M = 72;
const GAP = 16;
const FOOTER = 128;

export function dims(post: Pick<Post, "format">) {
  const f = FORMATS[post.format];
  return { W: f.w, H: f.h };
}

const NOTE_BAND = 104;

const hasNote = (s: Slide) => !!s.note?.trim();

// The content area of a slide, leaving room for its own line of text if it has one.
function slideBox(post: Post, slide: Slide): Box {
  const { W, H } = dims(post);
  const c = contentBox(W, H, post.numbers);
  if (!hasNote(slide) || isBleed(slide)) return c;
  return slide.notePlace === "top" ? { ...c, y: c.y + NOTE_BAND, h: c.h - NOTE_BAND } : { ...c, h: c.h - NOTE_BAND };
}

function contentBox(W: number, H: number, numbers: boolean): Box {
  return { x: M, y: M, w: W - 2 * M, h: H - M - (numbers ? FOOTER : M) };
}

const isBleed = (s: Slide) => s.layout === "cover" || s.layout === "full";

// Where each photo frame of a slide sits. `aspect` gives a frame's photo shape (w/h) when known.
// The one adjustable proportion of a layout: how big the photo is, or how two or three
// photos share the page. `size` on the slide overrides the layout's own default.
export function sizeRange(post: Post, slide: Slide): { min: number; max: number; value: number; def: number; label: string } | null {
  const c = slideBox(post, slide);
  const r = (min: number, max: number, def: number, label: string) => ({
    min, max, def, label, value: Math.min(max, Math.max(min, slide.size ?? def)),
  });
  switch (slide.layout) {
    case "wide":
      return r(0.3, slide.body.trim() ? (c.h - 150) / c.h : 1, Math.min(c.w * 0.72, c.h * 0.7) / c.h, "Photo size");
    case "mat":
      return r(0.55, 1.3, 1, "Photo size");
    case "stack":
      return r(0.25, 0.75, 0.5, "Balance, top to bottom");
    case "pair":
      return r(0.25, 0.75, 0.5, "Balance, left to right");
    case "trio":
      return r(0.35, 0.8, 0.58, "Lead photo size");
    case "stack3":
      return r(0.2, 0.65, 0.4, "Middle photo size");
    default:
      return null;
  }
}

// Where each photo frame of a slide sits. `aspect` gives a frame's photo shape (w/h) when known.
export function photoBoxes(post: Post, slide: Slide, aspect: (frame: number) => number | null): Box[] {
  const { W, H } = dims(post);
  const c = slideBox(post, slide);
  const k = sizeRange(post, slide)?.value ?? 0.5;
  switch (slide.layout) {
    case "cover":
    case "full":
      return [{ x: 0, y: 0, w: W, h: H }];
    case "stack": {
      const top = (c.h - GAP) * k;
      return [
        { x: c.x, y: c.y, w: c.w, h: top },
        { x: c.x, y: c.y + top + GAP, w: c.w, h: c.h - GAP - top },
      ];
    }
    case "stack3": {
      const mid = (c.h - 2 * GAP) * k;
      const side = (c.h - 2 * GAP - mid) / 2;
      const hs = [side, mid, side];
      let y = c.y;
      return hs.map((h) => {
        const b = { x: c.x, y, w: c.w, h };
        y += h + GAP;
        return b;
      });
    }
    case "pair": {
      const left = (c.w - GAP) * k;
      return [
        { x: c.x, y: c.y, w: left, h: c.h },
        { x: c.x + left + GAP, y: c.y, w: c.w - GAP - left, h: c.h },
      ];
    }
    case "trio": {
      const top = (c.h - GAP) * k;
      const w = (c.w - GAP) / 2;
      const bh = c.h - top - GAP;
      return [
        { x: c.x, y: c.y, w: c.w, h: top },
        { x: c.x, y: c.y + top + GAP, w, h: bh },
        { x: c.x + w + GAP, y: c.y + top + GAP, w, h: bh },
      ];
    }
    case "wide": {
      const ph = c.h * k;
      const group = ph + (slide.body.trim() ? Math.min(230, c.h - ph) : 0);
      return [{ x: c.x, y: c.y + (c.h - group) / 2, w: c.w, h: ph }];
    }
    case "mat": {
      const a = aspect(0) ?? 1.5;
      const maxW = Math.min(c.w + 2 * M - 2 * 24, (W - 2 * 120) * k);
      const maxH = Math.min(c.h, (c.h - 80) * k);
      let w = maxW;
      let h = w / a;
      if (h > maxH) {
        h = maxH;
        w = h * a;
      }
      return [{ x: (W - w) / 2, y: c.y + (c.h - h) / 2, w, h }];
    }
    default:
      return [];
  }
}

// How a photo is placed inside its frame (cover-fit, then zoom around the focus point).
export function placement(box: Box, iw: number, ih: number, f: Frame) {
  const s = Math.max(box.w / iw, box.h / ih) * f.zoom;
  const dw = iw * s;
  const dh = ih * s;
  return {
    dx: box.x + (box.w - dw) * (f.x / 100),
    dy: box.y + (box.h - dh) * (f.y / 100),
    dw,
    dh,
    overX: dw - box.w,
    overY: dh - box.h,
  };
}

export function hitFrame(post: Post, slide: Slide, x: number, y: number, aspect: (frame: number) => number | null) {
  const boxes = photoBoxes(post, slide, aspect);
  const i = boxes.findIndex((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  return i >= 0 ? { index: i, box: boxes[i] } : null;
}

// ---------- text ----------

interface Run {
  text: string;
  italic: boolean;
  w: number;
}
interface Line {
  runs: Run[];
  w: number;
}

function font(italic: boolean, weight: number, size: number, family: string) {
  return `${italic ? "italic " : ""}${weight} ${size}px ${family}`;
}

// Wrap text to a width. *Asterisks* switch to italic, single newlines force a break.
function wrap(ctx: CanvasRenderingContext2D, text: string, size: number, family: string, weight: number, maxW: number, italicBase: boolean): Line[] {
  const lines: Line[] = [];
  let italic = italicBase;
  for (const hard of text.split("\n")) {
    let line: Line = { runs: [], w: 0 };
    const words = hard.split(/(\s+)/).filter((t) => t.length > 0);
    for (const token of words) {
      if (/^\s+$/.test(token)) {
        if (line.runs.length) {
          ctx.font = font(italic, weight, size, family);
          const w = ctx.measureText(" ").width;
          line.runs.push({ text: " ", italic, w });
          line.w += w;
        }
        continue;
      }
      // A word may contain *, which toggles italic mid-word.
      const pieces: Run[] = [];
      let buf = "";
      for (const ch of token) {
        if (ch === "*") {
          if (buf) pieces.push({ text: buf, italic, w: 0 });
          buf = "";
          italic = !italic;
        } else buf += ch;
      }
      if (buf) pieces.push({ text: buf, italic, w: 0 });
      let ww = 0;
      for (const p of pieces) {
        ctx.font = font(p.italic, weight, size, family);
        p.w = ctx.measureText(p.text).width;
        ww += p.w;
      }
      if (!pieces.length) continue;
      if (line.w + ww > maxW && line.runs.some((r) => r.text.trim())) {
        while (line.runs.length && line.runs[line.runs.length - 1].text === " ") line.w -= line.runs.pop()!.w;
        lines.push(line);
        line = { runs: [], w: 0 };
      }
      line.runs.push(...pieces);
      line.w += ww;
    }
    while (line.runs.length && line.runs[line.runs.length - 1].text === " ") line.w -= line.runs.pop()!.w;
    lines.push(line);
  }
  return lines;
}

interface TextItem {
  kind: "text";
  text: string;
  family: string;
  weight: number;
  size: number;
  lh: number;
  italic: boolean;
  color: string;
  gap: number;
}
interface SigItem {
  kind: "sig";
  width: number;
  gap: number;
  asset: PhotoAsset;
}
type Item = TextItem | SigItem;

interface Laid {
  item: Item;
  lines: Line[];
  size: number;
  h: number;
  gap: number;
  sigW: number;
}

// Where each slide's signature was last painted (slide units), so the editor can grab it.
export const signatureBoxes = new Map<string, Box>();

// Lay out a column of text (and maybe a signature), shrinking it until it fits.
function compose(ctx: CanvasRenderingContext2D, items: Item[], maxW: number, maxH: number) {
  for (let k = 1; k >= 0.5; k -= 0.05) {
    let total = 0;
    const laid: Laid[] = items.map((it, i) => {
      const gap = i === 0 ? 0 : it.gap * k;
      if (it.kind === "sig") {
        const w = Math.min(it.width * k, maxW);
        const h = (w * it.asset.h) / it.asset.w;
        total += gap + h;
        return { item: it, lines: [], size: 0, h, gap, sigW: w };
      }
      const size = it.size * k;
      const lines = wrap(ctx, it.text, size, it.family, it.weight, maxW, it.italic);
      const h = lines.length * size * it.lh;
      total += gap + h;
      return { item: it, lines, size, h, gap, sigW: 0 };
    });
    if (total <= maxH || k <= 0.51) return { laid, total };
  }
  return { laid: [] as Laid[], total: 0 };
}

function paintColumn(
  ctx: CanvasRenderingContext2D,
  items: Item[],
  box: Box,
  align: "left" | "center",
  valign: "top" | "middle" | "bottom",
  onSig?: (b: Box) => void,
) {
  const { laid, total } = compose(ctx, items, box.w, box.h);
  let y = valign === "top" ? box.y : valign === "bottom" ? box.y + box.h - total : box.y + (box.h - total) / 2;
  ctx.textBaseline = "alphabetic";
  for (const l of laid) {
    y += l.gap;
    if (l.item.kind === "sig") {
      const x = align === "center" ? box.x + (box.w - l.sigW) / 2 : box.x;
      ctx.drawImage(l.item.asset.src, x, y, l.sigW, l.h);
      onSig?.({ x, y, w: l.sigW, h: l.h });
      y += l.h;
      continue;
    }
    const it = l.item;
    const lineH = l.size * it.lh;
    ctx.fillStyle = it.color;
    for (const line of l.lines) {
      let x = align === "center" ? box.x + (box.w - line.w) / 2 : box.x;
      // Baseline sits about 78% down the line box for these faces.
      const base = y + lineH / 2 + l.size * 0.34;
      for (const r of line.runs) {
        ctx.font = font(r.italic, it.weight, l.size, it.family);
        ctx.fillText(r.text, x, base);
        x += r.w;
      }
      y += lineH;
    }
  }
}

function paragraphs(body: string) {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function spaced(ctx: CanvasRenderingContext2D, text: string, rightX: number, baseY: number, tracking: number) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
  let x = rightX - total;
  chars.forEach((c, i) => {
    ctx.fillText(c, x, baseY);
    x += widths[i] + tracking;
  });
}

// ---------- painting ----------

function paintPhoto(ctx: CanvasRenderingContext2D, box: Box, frame: Frame, assets: Assets, theme: Theme, opts: PaintOptions) {
  ctx.fillStyle = theme.empty;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  const asset = frame.photoId ? assets.photo(frame.photoId, frame.bw) : null;
  if (!asset) {
    if (opts.emptyHint) {
      ctx.fillStyle = theme.soft;
      ctx.font = font(false, 400, 26, assets.faces.text);
      const t = "Add a photo";
      ctx.fillText(t, box.x + (box.w - ctx.measureText(t).width) / 2, box.y + box.h / 2 + 9);
    }
    return;
  }
  const p = placement(box, asset.w, asset.h, frame);
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(asset.src, p.dx, p.dy, p.dw, p.dh);
  ctx.restore();
}

export function logoShownOn(post: Post, index: number) {
  const l = logoOf(post);
  if (post.slides[index]?.hideLogo) return false;
  if (l.show === "all") return true;
  if (l.show === "cover") return index === 0;
  if (l.show === "last") return index === post.slides.length - 1;
  return false;
}

function paintLogo(ctx: CanvasRenderingContext2D, post: Post, index: number, assets: Assets, theme: Theme, s: number): Box | null {
  if (!logoShownOn(post, index)) return null;
  const l = logoOf(post);
  const slide = post.slides[index];
  const bleed = isBleed(slide);
  const pause = slide.layout === "quote";
  const color =
    l.tone === "original" ? null
    : l.tone === "light" ? "#faf8f4"
    : l.tone === "dark" ? theme.ink
    : bleed ? "#faf8f4" : pause ? theme.pauseInk : theme.ink;
  const a = assets.logo(color);
  if (!a) return null;
  const { W, H } = dims(post);
  // On a page the logo lives in the margin band (or the footer row); on photos it floats.
  const top = l.corner === "tl" || l.corner === "tr";
  const maxW = l.size;
  const maxH = bleed ? l.size * 0.5 : Math.min(46, l.size * 0.45);
  const k = Math.min(maxW / a.w, maxH / a.h);
  const w = a.w * k;
  const h = a.h * k;
  const inset = bleed ? 56 : M;
  const x = l.corner === "tl" || l.corner === "bl" ? inset : l.corner === "bc" ? (W - w) / 2 : W - inset - w;
  let y: number;
  if (bleed) y = top ? inset : H - inset - h;
  else if (top) y = (M - h) / 2;
  else y = (post.numbers ? H - 62 : H - M / 2) - h / 2;
  ctx.save();
  ctx.globalAlpha = l.opacity;
  if (bleed && color) {
    ctx.shadowColor = "rgba(0,0,0,0.3)";
    ctx.shadowBlur = 12 * s;
  }
  ctx.drawImage(a.src, x, y, w, h);
  ctx.restore();
  return { x, y, w, h };
}

export function paintSlide(ctx: CanvasRenderingContext2D, post: Post, index: number, assets: Assets, opts: PaintOptions) {
  const slide = post.slides[index];
  if (!slide) return;
  const { W, H } = dims(post);
  const theme = themeOf(post);
  const f = assets.faces;
  const dark = slide.layout === "quote";
  const s = opts.scale;

  ctx.save();
  ctx.setTransform(s, 0, 0, s, 0, 0);
  ctx.fillStyle = dark ? theme.pause : theme.bg;
  ctx.fillRect(0, 0, W, H);

  const aspect = (i: number) => {
    const id = slide.frames[i]?.photoId;
    const a = id ? assets.photo(id, false) : null;
    return a ? a.w / a.h : null;
  };
  const boxes = photoBoxes(post, slide, aspect);
  boxes.forEach((b, i) => paintPhoto(ctx, b, slide.frames[i], assets, theme, opts));

  const c = slideBox(post, slide);
  signatureBoxes.delete(slide.id);
  const keepSig = (b: Box) => signatureBoxes.set(slide.id, b);
  let freeSig: { color: string; width: number } | null = null;
  const sig = (color: string, width: number, gap: number): Item[] => {
    const a = slide.signature ? assets.signature(color) : null;
    if (!a) return [];
    width *= slide.sigSize ?? 1;
    // Moved by hand: painted on its own, after the words.
    if (slide.sigAt) {
      freeSig = { color, width };
      return [];
    }
    return [{ kind: "sig", asset: a, width, gap }];
  };
  const display = (text: string, size: number, color: string, gap = 0, italic = false, lh = 1.12): TextItem => ({
    kind: "text", text, family: f.display, weight: f.displayWeight, size, lh, italic, color, gap,
  });
  const prose = (text: string, size: number, color: string, gap: number, lh = 1.6): TextItem => ({
    kind: "text", text, family: f.text, weight: f.textWeight, size, lh, italic: false, color, gap,
  });

  switch (slide.layout) {
    case "cover": {
      const light = slide.tone === "light";
      const items: Item[] = [];
      if (slide.heading.trim()) items.push(display(slide.heading, 50, light ? "#faf8f4" : "#2a2420", 0, true, 1.15));
      if (slide.body.trim()) items.push(prose(slide.body, 24, light ? "#faf8f4" : "#2a2420", 18, 1.5));
      if (items.length) {
        ctx.save();
        if (light) {
          ctx.shadowColor = "rgba(0,0,0,0.32)";
          ctx.shadowBlur = 16 * s;
        }
        const bottomPad = post.numbers ? 120 : M;
        paintColumn(ctx, items, { x: 68, y: 64, w: W * 0.62, h: H - 64 - bottomPad }, "left", slide.place);
        ctx.restore();
      }
      break;
    }
    case "wide": {
      if (slide.body.trim() && boxes[0]) {
        const b = boxes[0];
        const room = Math.min(230, c.h - b.h); // shrinks as the photo grows
        paintColumn(ctx, [display(slide.body, 34, theme.ink, 0, false, 1.3)], { x: c.x + c.w * 0.1, y: b.y + b.h + 36, w: c.w * 0.8, h: room - 56 }, "center", "middle");
      }
      break;
    }
    case "text": {
      const items: Item[] = [];
      if (slide.heading.trim()) items.push(display(slide.heading, 76, theme.ink));
      paragraphs(slide.body).forEach((p) => items.push(prose(p, 30, theme.muted, 26)));
      if (items[1]) items[1].gap = 48;
      items.push(...sig(theme.muted, 280, 48));
      paintColumn(ctx, items, { x: c.x + 24, y: c.y, w: c.w - 48, h: c.h }, "left", "middle", keepSig);
      break;
    }
    case "quote": {
      if (slide.heading.trim()) {
        paintColumn(ctx, [display(slide.heading, 58, theme.pauseInk, 0, true, 1.25)], { x: 130, y: c.y, w: W - 260, h: c.h }, "center", "middle");
      }
      break;
    }
    case "closing": {
      const items: Item[] = [];
      if (slide.heading.trim()) items.push(display(slide.heading, 72, theme.ink));
      paragraphs(slide.body).forEach((p, i) => items.push(prose(p, 28, theme.soft, i === 0 ? 36 : 18, 1.55)));
      items.push(...sig(theme.muted, 240, 44));
      paintColumn(ctx, items, { x: c.x + 40, y: c.y, w: c.w - 80, h: c.h }, "center", "middle", keepSig);
      break;
    }
  }

  // A signature placed by hand.
  const fs = freeSig as { color: string; width: number } | null;
  if (fs && slide.sigAt) {
    const a = assets.signature(fs.color);
    if (a) {
      const w = Math.min(fs.width, W * 0.9);
      const h = (w * a.h) / a.w;
      const x = Math.max(0, Math.min(W - w, slide.sigAt.x * W - w / 2));
      const y = Math.max(0, Math.min(H - h, slide.sigAt.y * H - h / 2));
      ctx.drawImage(a.src, x, y, w, h);
      keepSig({ x, y, w, h });
    }
  }

  // The slide's own line.
  if (hasNote(slide)) {
    const top = slide.notePlace === "top";
    if (isBleed(slide)) {
      const light = slide.tone !== "dark";
      ctx.save();
      if (light) {
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = 16 * s;
      }
      const bottomPad = post.numbers ? 112 : 64;
      paintColumn(
        ctx,
        [display(slide.note!, 36, light ? "#faf8f4" : "#2a2420", 0, true, 1.3)],
        { x: 96, y: 64, w: W - 192, h: H - 64 - bottomPad },
        "center",
        top ? "top" : "bottom",
      );
      ctx.restore();
    } else {
      const band = top ? { x: c.x, y: c.y - NOTE_BAND + 8, w: c.w, h: NOTE_BAND - 24 } : { x: c.x, y: c.y + c.h + 16, w: c.w, h: NOTE_BAND - 24 };
      paintColumn(ctx, [display(slide.note!, 32, dark ? theme.pauseInk : theme.ink, 0, true, 1.3)], { ...band, x: band.x + band.w * 0.06, w: band.w * 0.88 }, "center", "middle");
    }
  }

  // Logo, then the page number beside it (never underneath).
  const logoBox = paintLogo(ctx, post, index, assets, theme, s);
  let numberRight = W - M;
  if (logoBox && logoBox.x + logoBox.w > W - M - 160 && logoBox.y > H / 2) numberRight = logoBox.x - 28;

  // Page number.
  if (post.numbers && post.slides.length > 1) {
    const label = `${String(index + 1).padStart(2, "0")} / ${String(post.slides.length).padStart(2, "0")}`;
    ctx.font = font(false, 400, 16, f.text);
    if (isBleed(slide)) {
      ctx.save();
      ctx.fillStyle = "rgba(250,248,244,0.9)";
      ctx.shadowColor = "rgba(0,0,0,0.35)";
      ctx.shadowBlur = 10 * s;
      spaced(ctx, label, numberRight, H - 56, 4.5);
      ctx.restore();
    } else {
      ctx.fillStyle = dark ? theme.pauseInk : theme.rule;
      ctx.globalAlpha = dark ? 0.25 : 1;
      ctx.fillRect(M, H - 98, W - 2 * M, 1);
      ctx.globalAlpha = dark ? 0.7 : 1;
      ctx.fillStyle = dark ? theme.pauseInk : theme.soft;
      spaced(ctx, label, numberRight, H - 56, 4.5);
      ctx.globalAlpha = 1;
    }
  }

  // Editor guides.
  if (opts.selectedFrame != null && boxes[opts.selectedFrame]) {
    const b = boxes[opts.selectedFrame];
    if (opts.thirds) {
      ctx.strokeStyle = "rgba(255,255,255,0.7)";
      ctx.lineWidth = 1.5 / s;
      ctx.beginPath();
      for (const t of [1 / 3, 2 / 3]) {
        ctx.moveTo(b.x + b.w * t, b.y);
        ctx.lineTo(b.x + b.w * t, b.y + b.h);
        ctx.moveTo(b.x, b.y + b.h * t);
        ctx.lineTo(b.x + b.w, b.y + b.h * t);
      }
      ctx.stroke();
    }
    if (boxes.length > 1) {
      ctx.strokeStyle = "#b4533f";
      ctx.lineWidth = 3 / s;
      ctx.strokeRect(b.x + 1.5 / s, b.y + 1.5 / s, b.w - 3 / s, b.h - 3 / s);
    }
  }

  // How the profile grid will crop it (3:4).
  if (opts.gridCrop) {
    ctx.fillStyle = "rgba(20,18,16,0.55)";
    if (W / H > 0.75) {
      const vis = H * 0.75;
      const side = (W - vis) / 2;
      ctx.fillRect(0, 0, side, H);
      ctx.fillRect(W - side, 0, side, H);
    } else {
      const vis = W / 0.75;
      const side = (H - vis) / 2;
      ctx.fillRect(0, 0, W, side);
      ctx.fillRect(0, H - side, W, side);
    }
  }

  ctx.restore();
}
