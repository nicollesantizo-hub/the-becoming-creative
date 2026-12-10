// Client Guides: a simple, visual page a photographer sends a client after booking.
// The whole guide lives in client_guides.content as one GuideContent object.

export const PALETTE_IDS = ["golden", "studio", "sage", "blush", "moody"] as const;
export type PaletteId = (typeof PALETTE_IDS)[number];
// Looks on the free plan. The rest are Pro; a free guide shows in Golden if it has one of them.
export const FREE_PALETTES: readonly PaletteId[] = ["golden", "studio"];

export const SCENE_IDS = ["beach", "forest", "lake", "mountains", "garden", "city", "meadow", "home"] as const;
export type SceneId = (typeof SCENE_IDS)[number];

// Type style: "theme" follows the look; the rest are Pro.
export const TYPE_STYLES = ["theme", "serif", "modern", "script"] as const;
export type TypeStyle = (typeof TYPE_STYLES)[number];
export const TYPE_STYLE_LABELS: Record<TypeStyle, string> = {
  theme: "Match the look",
  serif: "Classic serif",
  modern: "Modern",
  script: "Handwritten accent",
};

// The built-in sections, in their default order. Custom sections are "custom:<id>".
export const SECTION_KEYS = ["jobs", "steps", "spots", "tips", "calm", "checklist"] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];
export const SECTION_LABELS: Record<SectionKey, string> = {
  jobs: "Their jobs",
  steps: "How the day goes",
  spots: "Picking a spot",
  tips: "Tips",
  calm: "Don't worry",
  checklist: "What to send you",
};

export const ICON_IDS = ["shirt", "phone", "ring", "heart", "sun", "pin", "clock", "camera", "sparkles", "users", "mail", "coffee"] as const;
export type IconId = (typeof ICON_IDS)[number];

export interface GuideItem {
  title: string;
  body: string;
}

export interface GuideJob extends GuideItem {
  when: string;
  icon: IconId;
}

export interface GuideStep extends GuideItem {
  highlight: boolean;
}

export interface GuideSpot {
  scene: SceneId;
  title: string;
  body: string;
  // Pro: the photographer's own photo instead of the drawing.
  photo?: string;
}

// A section the photographer writes from scratch (e.g. "What to bring", "Parking").
export interface GuideCustomSection {
  id: string;
  head: GuideSectionHead;
  body: string;
  items: string[];
}

export interface GuideContact {
  phone: string;
  email: string;
  instagram: string;
  website: string;
}

export interface GuideSectionHead {
  eyebrow: string;
  title: string;
  intro: string;
}

export interface GuideContent {
  businessName: string;
  palette: PaletteId;
  hero: {
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    intro: string;
  };
  jobs: { show: boolean; head: GuideSectionHead; items: GuideJob[] };
  steps: { show: boolean; head: GuideSectionHead; items: GuideStep[] };
  spots: {
    show: boolean;
    head: GuideSectionHead;
    items: GuideSpot[];
    travel: { show: boolean; title: string; body: string };
  };
  tips: { show: boolean; head: GuideSectionHead; items: GuideItem[]; standingDiagram: boolean };
  calm: { show: boolean; head: GuideSectionHead; items: GuideItem[] };
  checklist: { show: boolean; head: GuideSectionHead; items: string[] };
  signoff: { name: string; message: string };
  custom: GuideCustomSection[];
  // Section keys in display order: SECTION_KEYS plus "custom:<id>".
  order: string[];
  contact: GuideContact;
  // Pro customizations.
  coverPhoto: string;
  brandColor: string;
  typeStyle: TypeStyle;
}

export const emptyContact = (): GuideContact => ({ phone: "", email: "", instagram: "", website: "" });
export const defaultOrder = (custom: GuideCustomSection[] = []) => [...SECTION_KEYS, ...custom.map((c) => `custom:${c.id}`)];

export interface ClientGuide {
  id?: string;
  user_id?: string;
  title: string;
  session_type: string;
  content: GuideContent;
  share_token: string;
  created_at?: string;
  updated_at?: string;
}

// A photographer's own reusable starting point (Pro). Stored in guide_templates.
export interface GuideTemplate {
  id?: string;
  user_id?: string;
  label: string;
  session_type: string;
  content: GuideContent;
  created_at?: string;
}

export interface Palette {
  label: string;
  dark: boolean;
  serif: boolean;
  bg: string;
  surface: string;
  fg: string;
  muted: string;
  accent: string;
  accentInk: string;
  line: string;
  scene: { sky: string; sun: string; sea: string; sand: string; pine: string; pine2: string; peak: string; snow: string; lake: string };
}

export const PALETTES: Record<PaletteId, Palette> = {
  golden: {
    label: "Golden",
    dark: false,
    serif: true,
    bg: "#faf8f4", surface: "#f2ece2", fg: "#3d2f1f", muted: "#8a7560", accent: "#c4a882", accentInk: "#9c7f57", line: "#e4dacb",
    scene: { sky: "#efe3cf", sun: "#e9c690", sea: "#9fb3ad", sand: "#e8d6b8", pine: "#5d6b52", pine2: "#7d8a6d", peak: "#9a8d7e", snow: "#fbf7f0", lake: "#a9bcc0" },
  },
  studio: {
    label: "Studio",
    dark: false,
    serif: false,
    bg: "#ffffff", surface: "#f3f3f1", fg: "#141414", muted: "#6b6b6b", accent: "#141414", accentInk: "#141414", line: "#e2e2df",
    scene: { sky: "#ececea", sun: "#c9c9c6", sea: "#a3a3a0", sand: "#dcdcd8", pine: "#4a4a48", pine2: "#777774", peak: "#94948f", snow: "#fafaf8", lake: "#b4b4b0" },
  },
  sage: {
    label: "Sage",
    dark: false,
    serif: true,
    bg: "#f6f7f2", surface: "#e9ece1", fg: "#2c3328", muted: "#6f7a66", accent: "#9aab88", accentInk: "#5f7150", line: "#dde2d3",
    scene: { sky: "#e6eadb", sun: "#e3d6a4", sea: "#93aaa3", sand: "#e2dcc4", pine: "#4f6046", pine2: "#748562", peak: "#8f9384", snow: "#f8f9f3", lake: "#a3b8b4" },
  },
  blush: {
    label: "Blush",
    dark: false,
    serif: true,
    bg: "#fbf6f4", surface: "#f3e7e2", fg: "#3e2a2a", muted: "#93726e", accent: "#d9a79c", accentInk: "#b0776b", line: "#ead9d3",
    scene: { sky: "#f4e3dc", sun: "#eec1a8", sea: "#a9b5b6", sand: "#ecd8cc", pine: "#5f6a58", pine2: "#83907a", peak: "#a8928c", snow: "#fdf8f6", lake: "#b2c0c2" },
  },
  moody: {
    label: "Moody",
    dark: true,
    serif: true,
    bg: "#1d1a18", surface: "#2a2623", fg: "#f0e9e1", muted: "#b3a698", accent: "#c9a27a", accentInk: "#d9b48c", line: "#3a342f",
    scene: { sky: "#3a2f25", sun: "#b48e5a", sea: "#4f6560", sand: "#6b5a44", pine: "#3c4836", pine2: "#55624a", peak: "#6e6355", snow: "#cfc4b4", lake: "#4c6266" },
  },
};

export const SCENE_LABELS: Record<SceneId, string> = {
  beach: "Beach",
  forest: "Forest",
  lake: "Lake & waterfall",
  mountains: "Mountains",
  garden: "Gardens",
  city: "City views",
  meadow: "Fields & meadows",
  home: "At home",
};

export const ICON_LABELS: Record<IconId, string> = {
  shirt: "Outfit",
  phone: "Phone",
  ring: "Ring",
  heart: "Heart",
  sun: "Sun",
  pin: "Location",
  clock: "Time",
  camera: "Camera",
  sparkles: "Sparkle",
  users: "People",
  mail: "Message",
  coffee: "Coffee",
};

const pick = <T,>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback;
const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

function head(v: unknown, fb: GuideSectionHead): GuideSectionHead {
  const o = obj(v);
  return { eyebrow: str(o.eyebrow, fb.eyebrow), title: str(o.title, fb.title), intro: str(o.intro, fb.intro) };
}

const httpsUrl = (v: unknown) => (typeof v === "string" && /^https:\/\/\S+$/.test(v) ? v : "");
const hex = (v: unknown) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : "");

const item = (v: unknown): GuideItem => {
  const o = obj(v);
  return { title: str(o.title), body: str(o.body) };
};

// Whatever is stored, hand the renderer a complete, well-typed guide.
export function normalizeGuide(raw: unknown, fallback: GuideContent): GuideContent {
  const c = obj(raw);
  const hero = obj(c.hero);
  const jobs = obj(c.jobs);
  const steps = obj(c.steps);
  const spots = obj(c.spots);
  const travel = obj(spots.travel);
  const tips = obj(c.tips);
  const calm = obj(c.calm);
  const checklist = obj(c.checklist);
  const signoff = obj(c.signoff);
  const contact = obj(c.contact);

  const custom: GuideCustomSection[] = arr(c.custom)
    .slice(0, 12)
    .map((v) => {
      const o = obj(v);
      return {
        id: str(o.id).replace(/[^a-zA-Z0-9-]/g, "").slice(0, 40) || Math.random().toString(36).slice(2, 10),
        head: head(o.head, { eyebrow: "", title: "", intro: "" }),
        body: str(o.body),
        items: arr(o.items).filter((x): x is string => typeof x === "string"),
      };
    });
  // Keep the saved order, drop anything unknown, and add any section it's missing.
  const valid = new Set(defaultOrder(custom));
  const saved = arr(c.order).filter((k): k is string => typeof k === "string" && valid.has(k));
  const order = [...new Set([...saved, ...defaultOrder(custom)])];

  return {
    businessName: str(c.businessName, fallback.businessName),
    palette: pick(c.palette, PALETTE_IDS, fallback.palette),
    hero: {
      eyebrow: str(hero.eyebrow, fallback.hero.eyebrow),
      headline: str(hero.headline, fallback.hero.headline),
      headlineAccent: str(hero.headlineAccent, fallback.hero.headlineAccent),
      intro: str(hero.intro, fallback.hero.intro),
    },
    jobs: {
      show: bool(jobs.show, fallback.jobs.show),
      head: head(jobs.head, fallback.jobs.head),
      items: arr(jobs.items).map((v) => {
        const o = obj(v);
        return { ...item(v), when: str(o.when), icon: pick(o.icon, ICON_IDS, "heart") };
      }),
    },
    steps: {
      show: bool(steps.show, fallback.steps.show),
      head: head(steps.head, fallback.steps.head),
      items: arr(steps.items).map((v) => ({ ...item(v), highlight: bool(obj(v).highlight, false) })),
    },
    spots: {
      show: bool(spots.show, fallback.spots.show),
      head: head(spots.head, fallback.spots.head),
      items: arr(spots.items).map((v) => {
        const o = obj(v);
        return { scene: pick(o.scene, SCENE_IDS, "meadow"), title: str(o.title), body: str(o.body), photo: httpsUrl(o.photo) };
      }),
      travel: {
        show: bool(travel.show, fallback.spots.travel.show),
        title: str(travel.title, fallback.spots.travel.title),
        body: str(travel.body, fallback.spots.travel.body),
      },
    },
    tips: {
      show: bool(tips.show, fallback.tips.show),
      head: head(tips.head, fallback.tips.head),
      items: arr(tips.items).map(item),
      standingDiagram: bool(tips.standingDiagram, fallback.tips.standingDiagram),
    },
    calm: { show: bool(calm.show, fallback.calm.show), head: head(calm.head, fallback.calm.head), items: arr(calm.items).map(item) },
    checklist: {
      show: bool(checklist.show, fallback.checklist.show),
      head: head(checklist.head, fallback.checklist.head),
      items: arr(checklist.items).filter((v): v is string => typeof v === "string"),
    },
    signoff: { name: str(signoff.name, fallback.signoff.name), message: str(signoff.message, fallback.signoff.message) },
    custom,
    order,
    contact: {
      phone: str(contact.phone).slice(0, 40),
      email: str(contact.email).slice(0, 120),
      instagram: str(contact.instagram).replace(/^@/, "").slice(0, 60),
      website: str(contact.website).slice(0, 200),
    },
    coverPhoto: httpsUrl(c.coverPhoto),
    brandColor: hex(c.brandColor),
    typeStyle: pick(c.typeStyle, TYPE_STYLES, "theme"),
  };
}

// What a free account's guide shows: Pro customizations fall back to the defaults,
// and only the first custom section stays. Used on the public page and the preview.
export function limitToFree(content: GuideContent, freeCustomSections: number): GuideContent {
  const custom = content.custom.slice(0, freeCustomSections);
  return {
    ...content,
    palette: FREE_PALETTES.includes(content.palette) ? content.palette : "golden",
    coverPhoto: "",
    brandColor: "",
    typeStyle: "theme",
    spots: { ...content.spots, items: content.spots.items.map((s) => ({ ...s, photo: "" })) },
    custom,
    order: defaultOrder(custom),
  };
}
