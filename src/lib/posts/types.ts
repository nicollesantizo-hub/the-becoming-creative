// Post Maker: carousel posts built from a photographer's own session photos.
// Everything here is plain data so a post can be saved, copied into a template, and drawn
// the same way on screen and in the exported files.

export type FormatId = "portrait" | "square" | "story";

export const FORMATS: Record<FormatId, { w: number; h: number; label: string; hint: string }> = {
  portrait: { w: 1080, h: 1350, label: "Feed 4:5", hint: "The tallest a feed post can be" },
  square: { w: 1080, h: 1080, label: "Square 1:1", hint: "Classic feed square" },
  story: { w: 1080, h: 1920, label: "Story 9:16", hint: "Stories and reel covers" },
};

export type LayoutId =
  | "cover"
  | "full"
  | "stack"
  | "stack3"
  | "pair"
  | "trio"
  | "wide"
  | "mat"
  | "text"
  | "quote"
  | "closing";

export const LAYOUTS: { id: LayoutId; label: string; frames: number; hint: string }[] = [
  { id: "cover", label: "Cover", frames: 1, hint: "Full photo with a few quiet words. Made for slide one." },
  { id: "full", label: "Full bleed", frames: 1, hint: "One photo, edge to edge." },
  { id: "mat", label: "Matted", frames: 1, hint: "One photo in its own shape, with room to breathe." },
  { id: "wide", label: "Photo + words", frames: 1, hint: "A photo with a line of yours beneath it." },
  { id: "stack", label: "Stacked", frames: 2, hint: "Two landscape frames, one above the other." },
  { id: "pair", label: "Side by side", frames: 2, hint: "Two portrait frames together." },
  { id: "stack3", label: "Three stacked", frames: 3, hint: "Details in the middle, a little taller." },
  { id: "trio", label: "One + two", frames: 3, hint: "A lead photo with two beneath it." },
  { id: "text", label: "Your words", frames: 0, hint: "A heading and a few honest paragraphs." },
  { id: "quote", label: "Pause", frames: 0, hint: "One line on a dark page, a breath between chapters." },
  { id: "closing", label: "Closing", frames: 0, hint: "A soft ending and where to find you." },
];

export function framesFor(layout: LayoutId) {
  return LAYOUTS.find((l) => l.id === layout)?.frames ?? 0;
}

export type ThemeId = "cream" | "paper" | "stone" | "moody";

export interface Theme {
  label: string;
  bg: string;
  ink: string;
  muted: string;
  soft: string;
  rule: string;
  empty: string;
}

export const THEMES: Record<ThemeId, Theme> = {
  cream: { label: "Cream", bg: "#faf8f4", ink: "#3d2f1f", muted: "#5c4a36", soft: "#7a6550", rule: "#e3d9cb", empty: "#e8e0d4" },
  paper: { label: "Paper", bg: "#ffffff", ink: "#161615", muted: "#3a3a38", soft: "#6b6b68", rule: "#e4e4e1", empty: "#ececea" },
  stone: { label: "Stone", bg: "#ebe8e2", ink: "#2a2926", muted: "#4a4844", soft: "#6f6c66", rule: "#d5d1c9", empty: "#dbd7cf" },
  moody: { label: "Moody", bg: "#1d1b19", ink: "#efe9df", muted: "#d3cabc", soft: "#a39a8c", rule: "#3b3733", empty: "#2c2926" },
};

export type TypeId = "classic" | "editorial" | "modern";

export const TYPE_LABELS: Record<TypeId, { label: string; hint: string }> = {
  classic: { label: "Classic", hint: "Cormorant Garamond + Inter" },
  editorial: { label: "Editorial", hint: "Playfair Display + DM Sans" },
  modern: { label: "Modern", hint: "Space Grotesk + DM Sans" },
};

// How a photo sits in its frame. x/y are the focus point in percent (like CSS object-position),
// zoom is 1 = just fills the frame.
export interface Frame {
  photoId: string | null;
  x: number;
  y: number;
  zoom: number;
  bw: boolean;
}

export type TextPlace = "top" | "middle" | "bottom";

export interface Slide {
  id: string;
  layout: LayoutId;
  frames: Frame[];
  heading: string;
  body: string;
  place: TextPlace;
  tone: "light" | "dark";
  signature: boolean;
}

export interface Post {
  id: string;
  title: string;
  format: FormatId;
  theme: ThemeId;
  type: TypeId;
  numbers: boolean;
  slides: Slide[];
  createdAt: number;
  updatedAt: number;
}

// A reusable post shape: slides with their words, never their photos.
export interface PostTemplate {
  id: string;
  label: string;
  blurb: string;
  format: FormatId;
  theme: ThemeId;
  type: TypeId;
  numbers: boolean;
  slides: Omit<Slide, "id">[];
}

export const MAX_SLIDES = 20; // Instagram's carousel limit

// Kept out of components so React's purity lint doesn't mistake handlers for render code.
export function now() {
  return Date.now();
}

export function uid() {
  return crypto.randomUUID();
}

export function emptyFrame(): Frame {
  return { photoId: null, x: 50, y: 50, zoom: 1, bw: false };
}

export function newSlide(layout: LayoutId, init: Partial<Omit<Slide, "id" | "layout">> = {}): Slide {
  return {
    id: uid(),
    layout,
    frames: Array.from({ length: framesFor(layout) }, emptyFrame),
    heading: "",
    body: "",
    place: "top",
    tone: "light",
    signature: false,
    ...init,
  };
}

// Change a slide's layout, keeping the photos it already had (in order).
export function withLayout(slide: Slide, layout: LayoutId): Slide {
  const n = framesFor(layout);
  const frames = Array.from({ length: n }, (_, i) => slide.frames[i] ?? emptyFrame());
  const dropped = slide.frames.slice(n).filter((f) => f.photoId);
  // Keep photos from dropped frames by moving them into any empty frame left.
  for (const f of dropped) {
    const slot = frames.findIndex((x) => !x.photoId);
    if (slot >= 0) frames[slot] = { ...f };
  }
  return { ...slide, layout, frames };
}

export function postFromTemplate(t: PostTemplate, title: string): Post {
  const now = Date.now();
  return {
    id: uid(),
    title,
    format: t.format,
    theme: t.theme,
    type: t.type,
    numbers: t.numbers,
    slides: t.slides.map((s) => ({ ...structuredClone(s), id: uid(), frames: s.frames.map(() => emptyFrame()) })),
    createdAt: now,
    updatedAt: now,
  };
}

export function templateFromPost(post: Post, label: string): PostTemplate {
  return {
    id: uid(),
    label,
    blurb: `${post.slides.length} slides`,
    format: post.format,
    theme: post.theme,
    type: post.type,
    numbers: post.numbers,
    slides: post.slides.map((s) => {
      const copy: Omit<Slide, "id"> & { id?: string } = structuredClone(s);
      delete copy.id;
      return { ...copy, frames: copy.frames.map(() => emptyFrame()) };
    }),
  };
}
