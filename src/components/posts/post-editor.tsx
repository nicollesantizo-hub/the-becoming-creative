"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Copy, Download, ImagePlus, Lock, Plus, Share, Trash2, Undo2, Wand2, X } from "lucide-react";
import { ProTag } from "@/components/pricing/plan-note";
import { TYPE_FACES, loadFaces } from "@/lib/posts/fonts";
import { cleanHandwriting, exportCanvas, monochrome, prepareLogo, preparePhoto, tint } from "@/lib/posts/images";
import { dims, hitFrame, paintSlide, photoBoxes, placement, signatureBoxes, sizeRange, type Assets } from "@/lib/posts/render";
import { deletePhoto, getLogo, getSignature, photosFor, savePhoto, savePost, setLogo, setSignature } from "@/lib/posts/store";
import {
  FORMATS, LAYOUTS, MAX_SLIDES, TYPE_LABELS, colorsOf, logoOf, emptyFrame, newSlide, now, uid, withLayout,
  type FormatId, type LayoutId, type Post, type TypeId,
} from "@/lib/posts/types";
import { makeZip } from "@/lib/posts/zip";
import { ColorPanel } from "./color-panel";
import { LogoPanel } from "./logo-panel";
import { SlideCanvas } from "./slide-canvas";

const ink = "var(--charcoal)";
const body = "var(--font-body)";
const accent = "#b4533f";
const labelStyle: CSSProperties = { fontFamily: body, color: ink, fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.14em", opacity: 0.45 };
const inputStyle: CSSProperties = { fontFamily: body, color: ink, backgroundColor: "white", borderColor: "var(--border)" };
const btn = "inline-flex items-center gap-1.5 text-xs uppercase tracking-wider px-3 py-2.5 border hover:opacity-70 disabled:opacity-35 disabled:cursor-not-allowed";

interface PhotoMeta {
  id: string;
  name: string;
  w: number;
  h: number;
  thumbUrl: string;
}

interface Props {
  initial: Post;
  isPro: boolean;
  studioLogoUrl: string | null;
  onSaved: (p: Post) => void;
  onSaveTemplate: (p: Post) => void;
  onClose: () => void;
}

const noop = () => () => {};
function useCanShareFiles() {
  return useSyncExternalStore(
    noop,
    () => {
      try {
        return !!navigator.canShare?.({ files: [new File([""], "a.png", { type: "image/png" })] });
      } catch {
        return false;
      }
    },
    () => false,
  );
}

export function PostEditor({ initial, isPro, studioLogoUrl, onSaved, onSaveTemplate, onClose }: Props) {
  const [post, setPost] = useState(initial);
  const [photos, setPhotos] = useState<PhotoMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [cur, setCur] = useState(0);
  const [frame, setFrame] = useState<number | null>(null);
  const [thirds, setThirds] = useState(true);
  const [gridCrop, setGridCrop] = useState(false);
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [sigUrl, setSigUrl] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [wrapW, setWrapW] = useState(0);
  const [maxH, setMaxH] = useState(800);
  const [canUndo, setCanUndo] = useState(false);
  const canShare = useCanShareFiles();

  const postRef = useRef(initial);
  const history = useRef<Post[]>([]);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cache = useRef(new Map<string, { bmp: ImageBitmap; bw: HTMLCanvasElement | null }>());
  const sig = useRef<{ bmp: ImageBitmap; tints: Map<string, HTMLCanvasElement> } | null>(null);
  const logo = useRef<{ bmp: ImageBitmap; tints: Map<string, HTMLCanvasElement> } | null>(null);
  const logoFileRef = useRef<HTMLInputElement>(null);
  const urls = useRef<string[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const sigFileRef = useRef<HTMLInputElement>(null);
  const sigDrag = useRef<{ sx: number; sy: number; cx: number; cy: number; k: number } | null>(null);
  const [overSig, setOverSig] = useState(false);
  const drag = useRef<{ frame: number; sx: number; sy: number; fx: number; fy: number; overX: number; overY: number; k: number } | null>(null);

  const slide = post.slides[Math.min(cur, post.slides.length - 1)];
  const { W, H } = dims(post);

  // ---------- loading ----------

  useEffect(() => {
    let live = true;
    const made = urls.current;
    const map = cache.current;
    (async () => {
      const recs = await photosFor(initial.id);
      const metas: PhotoMeta[] = [];
      for (const r of recs) {
        try {
          const bmp = await createImageBitmap(r.blob);
          map.set(r.id, { bmp, bw: null });
          const thumbUrl = URL.createObjectURL(r.thumb);
          made.push(thumbUrl);
          metas.push({ id: r.id, name: r.name, w: r.w, h: r.h, thumbUrl });
        } catch {
          /* a photo this browser can't decode is skipped */
        }
      }
      const s = await getSignature();
      if (s) {
        sig.current = { bmp: await createImageBitmap(s), tints: new Map() };
        const u = URL.createObjectURL(s);
        made.push(u);
        if (live) setSigUrl(u);
      }
      const lg = await getLogo();
      if (lg) {
        logo.current = { bmp: await createImageBitmap(lg), tints: new Map() };
        const u = URL.createObjectURL(lg);
        made.push(u);
        if (live) setLogoUrl(u);
      }
      if (!live) return;
      setPhotos(metas);
      setLoading(false);
      setVersion((v) => v + 1);
    })();
    return () => {
      live = false;
      made.forEach((u) => URL.revokeObjectURL(u));
      map.forEach((e) => e.bmp.close());
      map.clear();
    };
  }, [initial.id]);

  useEffect(() => {
    let live = true;
    loadFaces(post.type).then(() => live && setVersion((v) => v + 1));
    return () => {
      live = false;
    };
  }, [post.type]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setWrapW(el.clientWidth);
      setMaxH(Math.max(360, window.innerHeight * 0.66));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const assets = useCallback(
    (): Assets => ({
      faces: TYPE_FACES[post.type],
      photo: (id, bw) => {
        const e = cache.current.get(id);
        if (!e) return null;
        if (bw && !e.bw) e.bw = monochrome(e.bmp);
        return { src: bw && e.bw ? e.bw : e.bmp, w: e.bmp.width, h: e.bmp.height };
      },
      signature: (color) => {
        const s = sig.current;
        if (!s) return null;
        let t = s.tints.get(color);
        if (!t) {
          t = tint(s.bmp, color);
          s.tints.set(color, t);
        }
        return { src: t, w: t.width, h: t.height };
      },
      logo: (color) => {
        const l = logo.current;
        if (!l) return null;
        if (!color) return { src: l.bmp, w: l.bmp.width, h: l.bmp.height };
        let t = l.tints.get(color);
        if (!t) {
          t = tint(l.bmp, color);
          l.tints.set(color, t);
        }
        return { src: t, w: t.width, h: t.height };
      },
    }),
    // version: new photos or signature mean a fresh asset lookup.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [post.type, version],
  );

  // ---------- editing ----------

  const queueSave = useCallback(
    (next: Post) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        savePost(next).then(() => onSaved(next)).catch(() => setNotice("Couldn't save in this browser."));
      }, 500);
    },
    [onSaved],
  );

  function change(fn: (p: Post) => void, record = true) {
    const prev = postRef.current;
    const next = structuredClone(prev);
    fn(next);
    next.updatedAt = now();
    if (record) {
      history.current.push(prev);
      if (history.current.length > 80) history.current.shift();
      setCanUndo(true);
    }
    postRef.current = next;
    setPost(next);
    queueSave(next);
  }

  const undo = useCallback(() => {
    const prev = history.current.pop();
    if (!prev) return;
    postRef.current = prev;
    setPost(prev);
    setCanUndo(history.current.length > 0);
    setCur((c) => Math.min(c, prev.slides.length - 1));
    queueSave(prev);
  }, [queueSave]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo]);

  useEffect(
    () => () => {
      // Flush a pending save when leaving the editor.
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
        savePost(postRef.current).then(() => onSaved(postRef.current)).catch(() => {});
      }
    },
    [onSaved],
  );

  function goTo(i: number) {
    setCur(Math.max(0, Math.min(i, post.slides.length - 1)));
    setFrame(null);
    setGridCrop(false);
  }

  function addSlide(layout: LayoutId) {
    if (post.slides.length >= MAX_SLIDES) {
      setNotice(`Instagram allows ${MAX_SLIDES} slides in one post.`);
      return;
    }
    change((p) => p.slides.splice(cur + 1, 0, newSlide(layout)));
    goTo(cur + 1);
  }

  function duplicateSlide() {
    if (post.slides.length >= MAX_SLIDES) {
      setNotice(`Instagram allows ${MAX_SLIDES} slides in one post.`);
      return;
    }
    change((p) => p.slides.splice(cur + 1, 0, { ...structuredClone(p.slides[cur]), id: uid() }));
    goTo(cur + 1);
  }

  function removeSlide() {
    if (post.slides.length <= 1) return;
    change((p) => p.slides.splice(cur, 1));
    goTo(Math.min(cur, post.slides.length - 2));
  }

  function moveSlide(dir: -1 | 1) {
    const to = cur + dir;
    if (to < 0 || to >= post.slides.length) return;
    change((p) => {
      const [s] = p.slides.splice(cur, 1);
      p.slides.splice(to, 0, s);
    });
    setCur(to);
  }

  function setLayout(layout: LayoutId) {
    change((p) => {
      p.slides[cur] = withLayout(p.slides[cur], layout);
    });
    setFrame(null);
  }

  function setText(field: "heading" | "body", value: string) {
    // Typing is grouped into one undo step per field focus (see onFocus below).
    change((p) => {
      p.slides[cur][field] = value;
    }, false);
  }

  // ---------- photos ----------

  async function addFiles(list: FileList | File[]) {
    const files = [...list].filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (!files.length) return;
    let failed = 0;
    for (let i = 0; i < files.length; i++) {
      setBusy(`Adding photo ${i + 1} of ${files.length}…`);
      try {
        const prepared = await preparePhoto(files[i]);
        const rec = { id: uid(), postId: post.id, name: files[i].name, ...prepared, addedAt: now() + i };
        await savePhoto(rec);
        const bmp = await createImageBitmap(rec.blob);
        cache.current.set(rec.id, { bmp, bw: null });
        const thumbUrl = URL.createObjectURL(rec.thumb);
        urls.current.push(thumbUrl);
        setPhotos((prev) => [...prev, { id: rec.id, name: rec.name, w: rec.w, h: rec.h, thumbUrl }]);
      } catch {
        failed++;
      }
    }
    setBusy("");
    setVersion((v) => v + 1);
    if (failed) {
      setNotice(
        `${failed} ${failed === 1 ? "photo" : "photos"} couldn't open here. iPhone HEIC files open in Safari; elsewhere, export them as JPEG first.`,
      );
    }
  }

  async function removePhoto(id: string) {
    const uses = usage.get(id)?.length ?? 0;
    if (uses && !confirm(`This photo is on ${uses === 1 ? "a slide" : `${uses} slides`}. Remove it from the post?`)) return;
    await deletePhoto(id);
    cache.current.get(id)?.bmp.close();
    cache.current.delete(id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    if (uses) {
      change((p) => p.slides.forEach((s) => s.frames.forEach((f, i) => f.photoId === id && (s.frames[i] = emptyFrame()))));
    }
    setVersion((v) => v + 1);
  }

  function place(photoId: string, target: number | null = frame) {
    const frames = slide.frames;
    if (!frames.length) {
      setNotice("This slide is words only. Choose a photo layout to add photos to it.");
      return;
    }
    let t = target != null && target < frames.length ? target : frames.findIndex((f) => !f.photoId);
    if (t < 0) t = 0;
    change((p) => {
      p.slides[cur].frames[t] = { ...emptyFrame(), photoId, bw: p.slides[cur].frames[t].bw };
    });
    const nextEmpty = frames.findIndex((f, i) => i !== t && !f.photoId);
    setFrame(nextEmpty >= 0 ? nextEmpty : t);
  }

  // Fill every empty frame with unused photos, matching landscape frames to landscape photos.
  function autofill() {
    const used = new Set(post.slides.flatMap((s) => s.frames.map((f) => f.photoId)).filter(Boolean));
    const pool = photos.filter((p) => !used.has(p.id));
    if (!pool.length) {
      setNotice("Every photo is already on a slide. Add more to fill the rest.");
      return;
    }
    change((p) => {
      for (const s of p.slides) {
        const boxes = photoBoxes(p, s, () => null);
        s.frames.forEach((f, i) => {
          if (f.photoId || !pool.length) return;
          const wide = boxes[i] ? boxes[i].w >= boxes[i].h : true;
          let k = pool.findIndex((ph) => ph.w >= ph.h === wide);
          if (k < 0) k = 0;
          s.frames[i] = { ...emptyFrame(), photoId: pool[k].id };
          pool.splice(k, 1);
        });
      }
    });
  }

  const usage = new Map<string, number[]>();
  post.slides.forEach((s, i) =>
    s.frames.forEach((f) => {
      if (!f.photoId) return;
      const list = usage.get(f.photoId) ?? [];
      if (!list.includes(i + 1)) list.push(i + 1);
      usage.set(f.photoId, list);
    }),
  );

  // Photos on slides speak for the session; if none are placed yet, use them all.
  function sessionSources(): CanvasImageSource[] {
    const placed = [...usage.keys()];
    const ids = placed.length >= 3 ? placed : photos.map((p) => p.id);
    return ids.map((id) => cache.current.get(id)?.bmp).filter((b): b is ImageBitmap => !!b);
  }

  // ---------- framing on the preview ----------

  function aspectFor(i: number) {
    const id = slide.frames[i]?.photoId;
    const e = id ? cache.current.get(id) : null;
    return e ? e.bmp.width / e.bmp.height : null;
  }

  function toSlide(e: { clientX: number; clientY: number }) {
    const r = previewRef.current!.getBoundingClientRect();
    const k = W / r.width;
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k, k };
  }

  function sigAt(p: { x: number; y: number }) {
    const b = signatureBoxes.get(slide.id);
    const pad = 12;
    return b && p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad ? b : null;
  }

  function onPointerDown(e: PointerEvent<HTMLCanvasElement>) {
    const p = toSlide(e);
    const sb = sigAt(p);
    if (sb) {
      history.current.push(postRef.current);
      setCanUndo(true);
      setFrame(null);
      sigDrag.current = { sx: e.clientX, sy: e.clientY, cx: (sb.x + sb.w / 2) / W, cy: (sb.y + sb.h / 2) / H, k: p.k };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* capture is a nicety */
      }
      return;
    }
    const hit = hitFrame(post, slide, p.x, p.y, aspectFor);
    if (!hit) {
      setFrame(null);
      return;
    }
    const wasSelected = frame === hit.index;
    setFrame(hit.index);
    const f = slide.frames[hit.index];
    const entry = f.photoId ? cache.current.get(f.photoId) : null;
    if (!entry) {
      if (!photos.length) fileRef.current?.click();
      return;
    }
    // On touch screens the first tap selects, so the page can still scroll past the preview.
    if (e.pointerType !== "mouse" && !wasSelected) return;
    const pl = placement(hit.box, entry.bmp.width, entry.bmp.height, f);
    history.current.push(postRef.current);
    setCanUndo(true);
    drag.current = { frame: hit.index, sx: e.clientX, sy: e.clientY, fx: f.x, fy: f.y, overX: pl.overX, overY: pl.overY, k: p.k };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture is a nicety */
    }
  }

  function onPointerMove(e: PointerEvent<HTMLCanvasElement>) {
    const sd = sigDrag.current;
    if (sd) {
      const clamp = (v: number) => Math.max(0, Math.min(1, v));
      const x = clamp(sd.cx + ((e.clientX - sd.sx) * sd.k) / W);
      const y = clamp(sd.cy + ((e.clientY - sd.sy) * sd.k) / H);
      change((p) => void (p.slides[cur].sigAt = { x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 }), false);
      return;
    }
    if (e.pointerType === "mouse") {
      const over = !!sigAt(toSlide(e));
      if (over !== overSig) setOverSig(over);
    }
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.sx) * d.k;
    const dy = (e.clientY - d.sy) * d.k;
    const clamp = (v: number) => Math.max(0, Math.min(100, v));
    const x = d.overX > 0.5 ? clamp(d.fx - (dx / d.overX) * 100) : d.fx;
    const y = d.overY > 0.5 ? clamp(d.fy - (dy / d.overY) * 100) : d.fy;
    change((p) => {
      const f = p.slides[cur].frames[d.frame];
      f.x = Math.round(x * 10) / 10;
      f.y = Math.round(y * 10) / 10;
    }, false);
  }

  function onPointerUp() {
    drag.current = null;
    sigDrag.current = null;
  }

  function onDrop(e: React.DragEvent<HTMLCanvasElement>) {
    e.preventDefault();
    if (e.dataTransfer.files.length) {
      addFiles(e.dataTransfer.files);
      return;
    }
    const id = e.dataTransfer.getData("text/x-photo-id");
    if (!id) return;
    const p = toSlide(e);
    const hit = hitFrame(post, slide, p.x, p.y, aspectFor);
    place(id, hit ? hit.index : null);
  }

  function setFrameProp(fn: (f: Post["slides"][number]["frames"][number]) => void, record = true) {
    if (frame == null) return;
    change((p) => fn(p.slides[cur].frames[frame]), record);
  }

  // ---------- handwriting ----------

  async function addSignature(file: File) {
    setBusy("Cleaning up your handwriting…");
    try {
      const png = await cleanHandwriting(file);
      await setSignature(png);
      sig.current = { bmp: await createImageBitmap(png), tints: new Map() };
      const u = URL.createObjectURL(png);
      urls.current.push(u);
      setSigUrl(u);
      setVersion((v) => v + 1);
    } catch {
      setNotice("Couldn't find handwriting in that photo. Try dark ink on plain paper, in even light.");
    }
    setBusy("");
  }

  async function removeSignature() {
    if (!confirm("Remove your handwriting from the Post Maker?")) return;
    await setSignature(null);
    sig.current = null;
    setSigUrl(null);
    setVersion((v) => v + 1);
  }

  // ---------- logo ----------

  async function storeLogo(blob: Blob) {
    const png = await prepareLogo(blob);
    await setLogo(png);
    logo.current = { bmp: await createImageBitmap(png), tints: new Map() };
    const u = URL.createObjectURL(png);
    urls.current.push(u);
    setLogoUrl(u);
    setVersion((v) => v + 1);
    // First logo: show it on the last slide so it's seen right away.
    if (logoOf(postRef.current).show === "off") {
      change((p) => void (p.logo = { ...logoOf(p), show: "last" }));
      goTo(post.slides.length - 1);
    }
  }

  async function addLogo(file: File) {
    setBusy("Preparing your logo…");
    try {
      await storeLogo(file);
    } catch {
      setNotice("That logo couldn't open here. Try a PNG or JPG.");
    }
    setBusy("");
  }

  async function useStudioLogo() {
    if (!studioLogoUrl) return;
    setBusy("Bringing in your Studio logo…");
    try {
      const res = await fetch(studioLogoUrl);
      if (!res.ok) throw new Error();
      await storeLogo(await res.blob());
    } catch {
      setNotice("Couldn't load your Studio logo. Download it and add it here instead.");
    }
    setBusy("");
  }

  async function removeLogo() {
    if (!confirm("Remove your logo from the Post Maker?")) return;
    await setLogo(null);
    logo.current = null;
    setLogoUrl(null);
    setVersion((v) => v + 1);
  }

  // ---------- export ----------

  const emptyFrames = post.slides.reduce((n, s) => n + s.frames.filter((f) => !f.photoId).length, 0);
  const fileBase = (post.title.trim() || "post").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "post";
  const fileName = (i: number) => `${fileBase}-${String(i + 1).padStart(2, "0")}.png`;

  async function renderSlide(i: number) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    paintSlide(c.getContext("2d")!, post, i, assets(), { scale: 1 });
    return exportCanvas(c);
  }

  function download(blob: Blob, name: string) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  function okToExport() {
    if (!emptyFrames) return true;
    return confirm(`${emptyFrames} ${emptyFrames === 1 ? "frame is" : "frames are"} still empty. Export anyway?`);
  }

  async function exportAll(mode: "zip" | "share") {
    if (!okToExport()) return;
    try {
      const files: { name: string; blob: Blob }[] = [];
      for (let i = 0; i < post.slides.length; i++) {
        setBusy(`Preparing slide ${i + 1} of ${post.slides.length}…`);
        files.push({ name: fileName(i), blob: await renderSlide(i) });
      }
      if (mode === "share") {
        setBusy("");
        await navigator.share({ files: files.map((f) => new File([f.blob], f.name, { type: "image/png" })) });
      } else {
        setBusy("Bundling…");
        const single = files.length === 1;
        download(single ? files[0].blob : await makeZip(files), single ? files[0].name : `${fileBase}.zip`);
        setNotice(
          single
            ? `Saved ${files[0].name} to your downloads.`
            : `Saved ${fileBase}.zip to your downloads: ${files.length} PNGs, numbered in posting order.`,
        );
      }
    } catch (err) {
      if ((err as Error)?.name !== "AbortError") setNotice("Export didn't finish. Try again?");
    }
    setBusy("");
  }

  async function exportOne() {
    download(await renderSlide(cur), fileName(cur));
  }

  // ---------- render ----------

  const previewW = Math.max(0, Math.min(wrapW, (maxH * W) / H));
  const selected = frame != null ? slide.frames[frame] : null;
  const layoutInfo = LAYOUTS.find((l) => l.id === slide.layout)!;
  const sizing = sizeRange(post, slide);
  const firstSlide = cur === 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onClose} className="text-xs uppercase tracking-widest opacity-40 hover:opacity-70 mr-auto" style={{ color: ink, fontFamily: body }}>
          ← All posts
        </button>
        <button onClick={undo} disabled={!canUndo} className={btn} style={{ color: ink, fontFamily: body, borderColor: "var(--border)" }} title="Undo (⌘Z)">
          <Undo2 className="w-3.5 h-3.5" /> Undo
        </button>
        <button
          onClick={() => isPro && onSaveTemplate(postRef.current)}
          disabled={!isPro}
          className={btn}
          style={{ color: ink, fontFamily: body, borderColor: "var(--border)" }}
        >
          {!isPro && <Lock className="w-3 h-3" />} Save as template
        </button>
        {!isPro && <ProTag />}
        <button onClick={exportOne} disabled={!!busy} className={btn} style={{ color: ink, fontFamily: body, borderColor: "var(--border)" }}>
          <Download className="w-3.5 h-3.5" /> This slide
        </button>
        {canShare && (
          <button onClick={() => exportAll("share")} disabled={!!busy} className={btn} style={{ color: ink, fontFamily: body, borderColor: "var(--border)" }}>
            <Share className="w-3.5 h-3.5" /> Save to phone
          </button>
        )}
        <button
          onClick={() => exportAll("zip")}
          disabled={!!busy}
          className={btn}
          style={{ color: "var(--paper)", backgroundColor: "var(--ink)", borderColor: "var(--ink)", fontFamily: body }}
        >
          <Download className="w-3.5 h-3.5" /> Export all {post.slides.length > 1 && `(${post.slides.length})`}
        </button>
      </div>

      <input
        value={post.title}
        onChange={(e) => change((p) => void (p.title = e.target.value), false)}
        placeholder="Name this post, just for you"
        className="text-3xl md:text-4xl font-light italic bg-transparent outline-none border-b pb-2"
        style={{ fontFamily: "var(--font-heading)", color: ink, borderColor: "var(--border)" }}
      />

      {(busy || notice) && (
        <div className="flex items-start gap-3 px-4 py-3 text-sm border-l-2" style={{ fontFamily: body, color: ink, borderColor: busy ? "var(--ink)" : "var(--clay)", backgroundColor: "var(--sand, #f5f5f0)" }}>
          <span className="flex-1 opacity-75">{busy || notice}</span>
          {!busy && (
            <button onClick={() => setNotice("")} aria-label="Dismiss" className="opacity-40 hover:opacity-80">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)_300px] xl:grid-cols-[240px_minmax(0,1fr)_320px]">
        {/* Photos */}
        <section
          className="order-2 lg:order-1 flex flex-col gap-3 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] min-w-0"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
          }}
        >
          <div className="flex flex-wrap lg:flex-col lg:items-stretch items-center gap-2">
            <p className="mr-auto" style={labelStyle}>Your photos {photos.length > 0 && `· ${photos.length}`}</p>
            <button onClick={() => fileRef.current?.click()} disabled={!!busy} className={btn + " justify-center"} style={{ color: ink, fontFamily: body, borderColor: "var(--border)" }}>
              <ImagePlus className="w-3.5 h-3.5" /> Add photos
            </button>
            {photos.length > 0 && emptyFrames > 0 && (
              <button onClick={autofill} className={btn + " justify-center"} style={{ color: ink, fontFamily: body, borderColor: "var(--border)" }} title="Landscape frames get landscape photos, portrait frames get portrait ones">
                <Wand2 className="w-3.5 h-3.5" /> Fill empty frames
              </button>
            )}
          </div>
          {photos.length === 0 ? (
            <button
              onClick={() => fileRef.current?.click()}
              className="border border-dashed py-10 px-4 text-sm opacity-60 hover:opacity-90 leading-relaxed"
              style={{ fontFamily: body, color: ink, borderColor: "var(--dust)" }}
            >
              {loading ? "Opening your photos…" : "Add the photos for this post, or drop them here."}
            </button>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-2 lg:overflow-x-visible lg:overflow-y-auto lg:pb-0 lg:pr-1 min-h-0">
              {photos.map((ph) => {
                const on = usage.get(ph.id);
                return (
                  <div key={ph.id} className="relative group shrink-0 w-20 lg:w-auto">
                    <button
                      onClick={() => place(ph.id)}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData("text/x-photo-id", ph.id)}
                      className="block w-full aspect-square overflow-hidden cursor-grab"
                      style={{ outline: on ? "none" : "1px solid var(--border)", opacity: on ? 0.55 : 1 }}
                      title={`${ph.name}: tap to place, or drag onto a frame`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={ph.thumbUrl} alt={ph.name} className="w-full h-full object-cover" draggable={false} />
                    </button>
                    {on && (
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 text-[10px] pointer-events-none" style={{ backgroundColor: "var(--ink)", color: "var(--paper)", fontFamily: body }}>
                        {on.join(", ")}
                      </span>
                    )}
                    <button
                      onClick={() => removePhoto(ph.id)}
                      aria-label={`Remove ${ph.name}`}
                      className="absolute top-1 right-1 p-1 opacity-0 group-hover:opacity-100 focus:opacity-100"
                      style={{ backgroundColor: "rgba(255,255,255,0.9)", color: ink }}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          <p className="text-[11px] opacity-40 leading-relaxed" style={{ fontFamily: body, color: ink }}>
            Numbers show which slides a photo is on. Photos stay on this device.
          </p>
        </section>

        {/* Preview */}
        <div className="order-1 lg:order-2 flex flex-col items-center gap-3 min-w-0">
          <div ref={wrapRef} className="w-full flex justify-center">
            {loading ? (
              <div style={{ width: previewW || 300, height: ((previewW || 300) * H) / W, backgroundColor: colorsOf(post).bg }} />
            ) : (
              <SlideCanvas
                canvasRef={previewRef}
                post={post}
                index={cur}
                width={previewW}
                assets={assets}
                version={version}
                selectedFrame={frame}
                thirds={thirds && !!selected?.photoId}
                gridCrop={gridCrop && firstSlide}
                emptyHint
                style={{ cursor: overSig ? "move" : slide.frames.length ? "grab" : "default", touchAction: selected?.photoId || (slide.signature && sigUrl) ? "none" : "auto", boxShadow: "0 1px 18px rgba(0,0,0,0.08)" }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs" style={{ fontFamily: body, color: ink }}>
            <span className="opacity-45">
              {slide.frames.length ? "Tap a frame, then a photo. Drag a chosen photo to reframe it." : layoutInfo.hint}
            </span>
            <Toggle checked={thirds} onChange={setThirds}>Thirds</Toggle>
            {firstSlide && (
              <Toggle checked={gridCrop} onChange={setGridCrop}>Profile grid crop</Toggle>
            )}
            {logoUrl && logoOf(post).show === "all" && (
              <Toggle checked={!slide.hideLogo} onChange={(v) => change((p) => void (p.slides[cur].hideLogo = !v))}>Logo on this slide</Toggle>
            )}
          </div>
          <div className="flex items-center gap-2">
            <IconBtn label="Move slide earlier" onClick={() => moveSlide(-1)} disabled={cur === 0}><ArrowLeft className="w-4 h-4" /></IconBtn>
            <span className="text-xs tracking-widest opacity-50 w-20 text-center" style={{ fontFamily: body, color: ink }}>
              {String(cur + 1).padStart(2, "0")} / {String(post.slides.length).padStart(2, "0")}
            </span>
            <IconBtn label="Move slide later" onClick={() => moveSlide(1)} disabled={cur === post.slides.length - 1}><ArrowRight className="w-4 h-4" /></IconBtn>
            <IconBtn label="Duplicate slide" onClick={duplicateSlide}><Copy className="w-4 h-4" /></IconBtn>
            <IconBtn label="Delete slide" onClick={removeSlide} disabled={post.slides.length <= 1}><Trash2 className="w-4 h-4" /></IconBtn>
          </div>
          <div className="w-full flex items-start gap-3 pt-2">
            <div className="flex-1 min-w-0 flex gap-3 overflow-x-auto pb-2">
              {post.slides.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => goTo(i)}
                  className="shrink-0 flex flex-col items-start gap-1"
                  aria-label={`Slide ${i + 1}`}
                  aria-current={i === cur}
                >
                  <span className="block" style={{ outline: i === cur ? `2px solid ${accent}` : "1px solid var(--border)", outlineOffset: 2 }}>
                    <SlideCanvas post={post} index={i} width={72} assets={assets} version={version} />
                  </span>
                  <span className="text-[10px] tracking-widest opacity-45" style={{ fontFamily: body, color: ink }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </button>
              ))}
            </div>
            <AddSlide onAdd={addSlide} disabled={post.slides.length >= MAX_SLIDES} />
          </div>
        </div>


        {/* Panel */}
        <div className="order-3 flex flex-col gap-7">
          <Section title="Layout">
            <div className="grid grid-cols-4 gap-2">
              {LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLayout(l.id)}
                  title={l.hint}
                  className="flex flex-col items-center gap-1 p-1.5 border"
                  style={{ borderColor: l.id === slide.layout ? "var(--ink)" : "var(--border)", backgroundColor: l.id === slide.layout ? "white" : "transparent" }}
                >
                  <LayoutGlyph post={post} layout={l.id} />
                  <span className="text-[10px] leading-tight text-center opacity-70" style={{ fontFamily: body, color: ink }}>{l.label}</span>
                </button>
              ))}
            </div>
          </Section>

          {slide.frames.length > 0 && (
            <Section title={slide.frames.length > 1 ? "Photos on this slide" : "Photo"}>
              {sizing && (
                <label className="flex flex-col gap-1.5">
                  <span className="flex items-center text-xs" style={{ fontFamily: body, color: ink }}>
                    <span className="opacity-60">{sizing.label}</span>
                    {Math.abs(sizing.value - sizing.def) > 0.005 && (
                      <button
                        type="button"
                        onClick={() => change((p) => void (p.slides[cur].size = undefined))}
                        className="ml-auto underline opacity-50 hover:opacity-90"
                      >
                        Reset
                      </button>
                    )}
                  </span>
                  <input
                    type="range"
                    min={Math.round(sizing.min * 1000)}
                    max={Math.round(sizing.max * 1000)}
                    value={Math.round(sizing.value * 1000)}
                    onPointerDown={() => {
                      history.current.push(postRef.current);
                      setCanUndo(true);
                    }}
                    onChange={(e) => change((p) => void (p.slides[cur].size = Number(e.target.value) / 1000), false)}
                    style={{ accentColor: accent }}
                  />
                </label>
              )}
              {slide.frames.length > 1 && (
                <div className="flex gap-2">
                  {slide.frames.map((f, i) => (
                    <button
                      key={i}
                      onClick={() => setFrame(i)}
                      className="text-xs px-3 py-1.5 border"
                      style={{ fontFamily: body, color: ink, borderColor: frame === i ? "var(--ink)" : "var(--border)", opacity: f.photoId ? 1 : 0.55 }}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => change((p) => void p.slides[cur].frames.reverse())}
                    className="text-xs px-3 py-1.5 border ml-auto hover:opacity-70"
                    style={{ fontFamily: body, color: ink, borderColor: "var(--border)" }}
                  >
                    {slide.frames.length === 2 ? "Swap" : "Reverse"}
                  </button>
                </div>
              )}
              {selected ? (
                selected.photoId ? (
                  <div className="flex flex-col gap-3">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs opacity-60" style={{ fontFamily: body, color: ink }}>Closer · {Math.round(selected.zoom * 100)}%</span>
                      <input
                        type="range"
                        min={100}
                        max={300}
                        value={Math.round(selected.zoom * 100)}
                        onPointerDown={() => {
                          history.current.push(postRef.current);
                          setCanUndo(true);
                        }}
                        onChange={(e) => setFrameProp((f) => void (f.zoom = Number(e.target.value) / 100), false)}
                        style={{ accentColor: accent }}
                      />
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <Toggle checked={selected.bw} onChange={(v) => setFrameProp((f) => void (f.bw = v))}>Black & white</Toggle>
                      <button onClick={() => setFrameProp((f) => Object.assign(f, { x: 50, y: 50, zoom: 1 }))} className="text-xs underline opacity-60 hover:opacity-90 ml-auto" style={{ fontFamily: body, color: ink }}>
                        Reset framing
                      </button>
                      <button onClick={() => setFrameProp((f) => Object.assign(f, emptyFrame()))} className="text-xs underline opacity-60 hover:opacity-90" style={{ fontFamily: body, color: ink }}>
                        Clear
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm opacity-55" style={{ fontFamily: body, color: ink }}>Choose a photo from your photos below.</p>
                )
              ) : (
                <p className="text-sm opacity-55" style={{ fontFamily: body, color: ink }}>Tap a frame on the slide to frame or change it.</p>
              )}
            </Section>
          )}

          <SlideWords slide={slide} onText={setText} onStartTyping={() => {
            history.current.push(postRef.current);
            setCanUndo(true);
          }} onChange={(fn) => change((p) => fn(p.slides[cur]))} onLive={(fn) => change((p) => fn(p.slides[cur]), false)} hasSignature={!!sigUrl} />

          <Section title="A line of your own">
            <div className="flex flex-col gap-3">
              <textarea
                value={slide.note ?? ""}
                rows={2}
                placeholder="Optional. A few words on this slide, in your voice."
                onFocus={() => {
                  history.current.push(postRef.current);
                  setCanUndo(true);
                }}
                onChange={(e) => change((p) => void (p.slides[cur].note = e.target.value), false)}
                className="px-3 py-2 border text-sm resize-y"
                style={{ fontFamily: body, color: ink, backgroundColor: "white", borderColor: "var(--border)" }}
              />
              {!!slide.note?.trim() && (
                <>
                  <Choice
                    options={[{ id: "top", label: "Top" }, { id: "bottom", label: "Bottom" }]}
                    value={slide.notePlace ?? "bottom"}
                    onChange={(v) => change((p) => void (p.slides[cur].notePlace = v))}
                  />
                  {slide.layout === "full" && (
                    <Choice
                      options={[{ id: "light", label: "Light words" }, { id: "dark", label: "Dark words" }]}
                      value={slide.tone}
                      onChange={(v) => change((p) => void (p.slides[cur].tone = v))}
                    />
                  )}
                </>
              )}
            </div>
          </Section>

          <Section title="Whole post">
            <div className="flex flex-col gap-4">
              <Choice
                options={(Object.keys(FORMATS) as FormatId[]).map((id) => ({ id, label: FORMATS[id].label }))}
                value={post.format}
                onChange={(v) => change((p) => void (p.format = v))}
              />
              <ColorPanel
                theme={post.theme}
                colors={colorsOf(post)}
                isPro={isPro}
                hasPhotos={photos.length > 0}
                onPreset={(id) => change((p) => void (p.theme = id))}
                onStart={() => {
                  history.current.push(postRef.current);
                  setCanUndo(true);
                }}
                onColors={(c, record) =>
                  change((p) => {
                    p.theme = "custom";
                    p.colors = c;
                  }, record)
                }
                photoSources={sessionSources}
              />
              <Choice
                options={(Object.keys(TYPE_LABELS) as TypeId[]).map((id) => ({ id, label: TYPE_LABELS[id].label, title: TYPE_LABELS[id].hint }))}
                value={post.type}
                onChange={(v) => change((p) => void (p.type = v))}
              />
              <Toggle checked={post.numbers} onChange={(v) => change((p) => void (p.numbers = v))}>Page numbers</Toggle>
            </div>
          </Section>

          <Section title="Your logo">
            <LogoPanel
              logoUrl={logoUrl}
              studioLogoUrl={studioLogoUrl}
              settings={logoOf(post)}
              isPro={isPro}
              onPick={() => logoFileRef.current?.click()}
              onUseStudio={useStudioLogo}
              onRemove={removeLogo}
              onStart={() => {
                history.current.push(postRef.current);
                setCanUndo(true);
              }}
              onChange={(patch, record) => change((p) => void (p.logo = { ...logoOf(p), ...patch }), record)}
            />
          </Section>

          <Section title="Your handwriting">
            {sigUrl ? (
              <div className="flex flex-col gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sigUrl} alt="Your handwriting" className="max-h-20 w-auto self-start" style={{ filter: "none" }} />
                <div className="flex gap-4">
                  <button onClick={() => sigFileRef.current?.click()} className="text-xs underline opacity-60 hover:opacity-90" style={{ fontFamily: body, color: ink }}>Replace</button>
                  <button onClick={removeSignature} className="text-xs underline opacity-60 hover:opacity-90" style={{ fontFamily: body, color: ink }}>Remove</button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <p className="text-sm opacity-60 leading-relaxed" style={{ fontFamily: body, color: ink }}>
                  Sign a note on plain paper (“with love, your name”), take a photo in soft light, and it becomes a clean signature for your words slides.
                </p>
                <button onClick={() => sigFileRef.current?.click()} className={btn + " self-start"} style={{ color: ink, fontFamily: body, borderColor: "var(--border)" }}>
                  <Plus className="w-3.5 h-3.5" /> Add handwriting
                </button>
              </div>
            )}
          </Section>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*,.heic,.heif"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={logoFileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) addLogo(f);
          e.target.value = "";
        }}
      />
      <input
        ref={sigFileRef}
        type="file"
        accept="image/*,.heic,.heif"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) addSignature(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

// ---------- pieces ----------

function SlideWords({
  slide, onText, onStartTyping, onChange, onLive, hasSignature,
}: {
  slide: Post["slides"][number];
  onText: (field: "heading" | "body", v: string) => void;
  onStartTyping: () => void;
  onChange: (fn: (s: Post["slides"][number]) => void) => void;
  onLive: (fn: (s: Post["slides"][number]) => void) => void;
  hasSignature: boolean;
}) {
  const fields: Partial<Record<LayoutId, { heading?: string; body?: string; place?: boolean; tone?: boolean; signature?: boolean }>> = {
    cover: { heading: "A few words (or none)", place: true, tone: true },
    text: { heading: "Heading", body: "Your words", signature: true },
    wide: { body: "Your line beneath the photo" },
    quote: { heading: "One line" },
    closing: { heading: "Closing line", body: "Where to find you", signature: true },
  };
  const f = fields[slide.layout];
  if (!f) return null;
  return (
    <Section title="Words">
      <div className="flex flex-col gap-3">
        {f.heading && (
          <label className="flex flex-col gap-1.5">
            <span className="text-xs opacity-60" style={{ fontFamily: body, color: ink }}>{f.heading}</span>
            <textarea
              value={slide.heading}
              rows={slide.layout === "cover" ? 1 : 2}
              onFocus={onStartTyping}
              onChange={(e) => onText("heading", e.target.value)}
              className="px-3 py-2 border text-sm resize-y"
              style={inputStyle}
            />
          </label>
        )}
        {f.body && (
          <label className="flex flex-col gap-1.5">
            <span className="text-xs opacity-60" style={{ fontFamily: body, color: ink }}>{f.body}</span>
            <textarea
              value={slide.body}
              rows={slide.layout === "text" ? 7 : 3}
              onFocus={onStartTyping}
              onChange={(e) => onText("body", e.target.value)}
              className="px-3 py-2 border text-sm resize-y leading-relaxed"
              style={inputStyle}
            />
          </label>
        )}
        {f.place && (
          <Choice
            options={[{ id: "top", label: "Top" }, { id: "middle", label: "Middle" }, { id: "bottom", label: "Bottom" }]}
            value={slide.place}
            onChange={(v) => onChange((s) => void (s.place = v))}
          />
        )}
        {f.tone && (
          <Choice
            options={[{ id: "light", label: "Light words" }, { id: "dark", label: "Dark words" }]}
            value={slide.tone}
            onChange={(v) => onChange((s) => void (s.tone = v))}
          />
        )}
        {f.signature && (
          <Toggle checked={slide.signature} onChange={(v) => onChange((s) => void (s.signature = v))}>
            Sign with your handwriting{!hasSignature && slide.signature ? " (add it below)" : ""}
          </Toggle>
        )}
        {f.signature && slide.signature && hasSignature && (
          <div className="flex flex-col gap-1.5 pl-1">
            <span className="text-xs flex items-center gap-2" style={{ fontFamily: body, color: ink }}>
              <span className="opacity-60">Signature size</span>
              {(slide.sigAt || (slide.sigSize ?? 1) !== 1) && (
                <button
                  type="button"
                  onClick={() => onChange((s) => { delete s.sigAt; delete s.sigSize; })}
                  className="ml-auto underline opacity-50 hover:opacity-90"
                >
                  Put it back
                </button>
              )}
            </span>
            <input
              type="range"
              min={50}
              max={180}
              value={Math.round((slide.sigSize ?? 1) * 100)}
              onPointerDown={onStartTyping}
              onChange={(e) => onLive((s) => void (s.sigSize = Number(e.target.value) / 100))}
              style={{ accentColor: accent }}
            />
            <span className="text-[11px] opacity-40" style={{ fontFamily: body, color: ink }}>
              Drag your signature on the slide to place it anywhere.
            </span>
          </div>
        )}
        <p className="text-[11px] opacity-40" style={{ fontFamily: body, color: ink }}>
          Wrap words in *asterisks* for italic. A blank line starts a new paragraph.
        </p>
      </div>
    </Section>
  );
}

function AddSlide({ onAdd, disabled }: { onAdd: (l: LayoutId) => void; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative shrink-0">
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={disabled}
        className="w-[72px] h-[90px] border border-dashed flex flex-col items-center justify-center gap-1 hover:opacity-70 disabled:opacity-30"
        style={{ borderColor: "var(--dust)", color: ink, fontFamily: body }}
        title={disabled ? "Instagram allows 20 slides" : "Add a slide after this one"}
      >
        <Plus className="w-4 h-4 opacity-60" />
        <span className="text-[10px] uppercase tracking-widest opacity-50">Slide</span>
      </button>
      {open && (
        <div className="absolute z-20 right-0 bottom-full mb-2 w-48 border shadow-md py-1" style={{ backgroundColor: "white", borderColor: "var(--border)" }}>
          {LAYOUTS.map((l) => (
            <button
              key={l.id}
              onClick={() => {
                setOpen(false);
                onAdd(l.id);
              }}
              className="block w-full text-left px-3 py-1.5 text-sm hover:bg-black/5"
              style={{ fontFamily: body, color: ink }}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// A small drawing of a layout, from the same geometry the slides use.
function LayoutGlyph({ post, layout }: { post: Post; layout: LayoutId }) {
  const w = 40;
  const { W, H } = dims(post);
  const k = w / W;
  const s = newSlide(layout, { body: layout === "wide" ? "x" : "" });
  const boxes = photoBoxes(post, s, () => null);
  const dark = layout === "quote";
  const lines: Record<string, number[][]> = {
    text: [[0.15, 0.36, 0.6], [0.15, 0.46, 0.5], [0.15, 0.56, 0.62], [0.15, 0.62, 0.55]],
    quote: [[0.2, 0.45, 0.6], [0.25, 0.53, 0.5]],
    closing: [[0.25, 0.45, 0.5], [0.33, 0.55, 0.34]],
    cover: [[0.08, 0.08, 0.45]],
    wide: [[0.25, 0.8, 0.5]],
  };
  return (
    <span className="relative block" style={{ width: w, height: (H * w) / W, backgroundColor: dark ? "#3d3a36" : "#f4f1ec", border: "1px solid rgba(0,0,0,0.08)" }}>
      {boxes.map((b, i) => (
        <span key={i} className="absolute" style={{ left: b.x * k, top: b.y * k, width: b.w * k, height: b.h * k, backgroundColor: "#bdb4a7" }} />
      ))}
      {(lines[layout] ?? []).map(([x, y, lw], i) => (
        <span key={`l${i}`} className="absolute" style={{ left: x * w, top: (y * H * w) / W, width: lw * w, height: 1.5, backgroundColor: dark || layout === "cover" ? "#fff" : "#7a6f62" }} />
      ))}
    </span>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <p style={labelStyle}>{title}</p>
      {children}
    </section>
  );
}

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none" style={{ fontFamily: body, color: ink }}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ accentColor: accent }} />
      <span className="opacity-70">{children}</span>
    </label>
  );
}

function Choice<T extends string>({ options, value, onChange }: { options: { id: T; label: string; title?: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex border" style={{ borderColor: "var(--border)" }}>
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          title={o.title}
          className="flex-1 text-xs py-2 px-2"
          style={{ fontFamily: body, backgroundColor: value === o.id ? "var(--ink)" : "transparent", color: value === o.id ? "var(--paper)" : ink }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label} title={label} className="p-2 border hover:opacity-70 disabled:opacity-25" style={{ borderColor: "var(--border)", color: ink }}>
      {children}
    </button>
  );
}
