import { spec } from "./starters";
import type { PostTemplate } from "./types";

// Aida's own post shapes. Sent only to the site owner's account by the server page.
export const AIDA_POST_TEMPLATES: PostTemplate[] = [
  {
    id: "aida-family-story",
    label: "Family session story",
    blurb: "The 20-slide family carousel: river cover, your note, each family's chapter, the cabin, a soft close.",
    format: "portrait",
    theme: "cream",
    type: "classic",
    numbers: true,
    slides: [
      spec("cover", { heading: "Before they grow out of it." }),
      spec("text", {
        heading: "Every family has *its own weather.*",
        body:
          "Nothing here was posed into being. These moments are honest, and every family carries its own essence. That is what I come to photograph. Come as you are.\n\n" +
          "I'm just there to watch the messy magic unfold: the love you can almost hold in your hands, and the small moments that end up meaning so much.\n\n" +
          "These are a few of the families I've been grateful to spend time with.",
        signature: true,
      }),
      spec("stack"),
      spec("pair"),
      spec("full"),
      spec("wide", { body: "Your family sets the pace. Sometimes that means taking a moment to warm up" }),
      spec("pair"),
      spec("full"),
      spec("trio"),
      spec("full"),
      spec("wide", { body: "Forget I am there. These moments between you, are for you." }),
      spec("quote", { heading: "The hand that reaches without thinking. The laugh right before the pose." }),
      spec("pair"),
      spec("stack"),
      spec("full"),
      spec("stack"),
      spec("full"),
      spec("stack3"),
      spec("mat"),
      spec("closing", { heading: "Family sessions are open.", body: "Begin at aidavisuals.com/begin\n@aidavisualsllc" }),
    ],
  },
  {
    // Autumn Coffee Roasting's Partner Profiles, shaped like Fire Cup (No. 01). Black and white
    // only, per Autumn's look. Words in [brackets] get swapped for the partner's own.
    id: "autumn-partner-profile",
    label: "Autumn · Partner Profile",
    blurb: "Eight slides for a shop Autumn roasts for: the cover, the place, Andrew's visit, their words, the people, where to go.",
    format: "portrait",
    theme: "custom",
    colors: { bg: "#f7f7f5", ink: "#111111", pause: "#111111" },
    type: "editorial",
    numbers: true,
    slides: [
      spec("cover", {
        heading: "[Shop name]",
        body: "Partner Profile · No. [0X]\nRoasted by Autumn · [City], OR",
        place: "bottom",
      }),
      spec("wide", { body: "[The place: what it feels like walking in.] For how it all began, head to @[their handle]." }),
      spec("cover", {
        heading: "A roaster in their corner.",
        body: "When Andrew visits [Shop], it's half coffee talk, half catching up, and always about what's next for them.",
        place: "bottom",
      }),
      spec("wide", { body: "Beyond the wholesale: the gear, the business, and the people." }),
      spec("quote", { heading: "[Their words, the first half. Use the whole blurb, split where it breathes.]" }),
      spec("quote", { heading: "[Their words, the second half.]\n\n— [Names], [Shop]" }),
      spec("cover", {
        heading: "[Names] & Andrew",
        body: "[Shop] × Autumn · since day one",
        place: "bottom",
      }),
      spec("closing", {
        heading: "Find Autumn at [Shop]",
        body: "[Street address, City, OR ZIP]\n[Hours]\n@[their handle]",
      }),
    ],
  },
];
