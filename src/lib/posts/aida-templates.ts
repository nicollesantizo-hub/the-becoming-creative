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
];
