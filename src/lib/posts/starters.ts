import { emptyFrame, framesFor, type LayoutId, type PostTemplate, type Slide } from "./types";

type SlideSpec = Omit<Slide, "id">;

export function spec(layout: LayoutId, init: Partial<Omit<SlideSpec, "layout" | "frames">> = {}): SlideSpec {
  return {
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

const base = { format: "portrait", theme: "cream", type: "classic", numbers: true } as const;

// Starters everyone gets. Placeholder words are prompts, meant to be written over.
export const STARTERS: PostTemplate[] = [
  {
    ...base,
    id: "session-story",
    label: "Session story",
    blurb: "A whole session told in chapters: hook, your words, the moments, a soft close.",
    slides: [
      spec("cover", { heading: "A few quiet words." }),
      spec("text", {
        heading: "Write the feeling, *not the facts.*",
        body: "A few honest lines about this session, in your own words.\n\nWhat you noticed. What you hope they keep.",
        signature: true,
      }),
      spec("stack"),
      spec("pair"),
      spec("full"),
      spec("wide", { body: "A line in your voice, not a description of the photo." }),
      spec("pair"),
      spec("trio"),
      spec("quote", { heading: "The small moment that meant the most." }),
      spec("full"),
      spec("mat"),
      spec("closing", { heading: "Sessions are open.", body: "Link in bio" }),
    ],
  },
  {
    ...base,
    id: "short-story",
    label: "Short story",
    blurb: "Six slides. A hook, a few pairs, one line of yours.",
    slides: [
      spec("cover", { heading: "" }),
      spec("pair"),
      spec("full"),
      spec("stack"),
      spec("wide", { body: "One line, in your voice." }),
      spec("mat"),
    ],
  },
  {
    ...base,
    id: "words-first",
    label: "Words first",
    blurb: "Open with a note, then let the photos answer it.",
    slides: [
      spec("text", { heading: "Something you *believe.*", body: "Say it plainly, the way you would to a friend.", signature: true }),
      spec("full"),
      spec("pair"),
      spec("stack3"),
      spec("closing", { heading: "Come as you are.", body: "Link in bio" }),
    ],
  },
  {
    ...base,
    id: "single",
    label: "One photo",
    blurb: "A single frame, matted like a print.",
    numbers: false,
    slides: [spec("mat")],
  },
  {
    ...base,
    id: "story",
    label: "Story or reel cover",
    blurb: "Full-screen photo with a few words, sized 9:16.",
    format: "story",
    numbers: false,
    slides: [spec("cover", { heading: "A few quiet words.", place: "bottom" })],
  },
  {
    ...base,
    id: "blank",
    label: "Blank",
    blurb: "One empty slide. Build it your way.",
    slides: [spec("cover")],
  },
];
