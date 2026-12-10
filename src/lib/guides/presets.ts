import { defaultOrder, emptyContact, type GuideContent, type GuideItem, type GuideJob, type GuideSectionHead, type GuideSpot, type GuideStep } from "./types";

// Free starter guides, plus the small helpers the Pro starters (pro-presets.ts) build on.
// Written in a warm first-person voice the photographer can keep or rewrite.

export const head = (eyebrow: string, title: string, intro = ""): GuideSectionHead => ({ eyebrow, title, intro });
export const items = (pairs: [string, string][]): GuideItem[] => pairs.map(([title, body]) => ({ title, body }));
export const steps = (rows: [string, string, boolean?][]): GuideStep[] =>
  rows.map(([title, body, highlight]) => ({ title, body, highlight: !!highlight }));

export const scenicSpots: GuideSpot[] = [
  { scene: "beach", title: "Beach", body: "Big skies, soft sand, sunset over the water" },
  { scene: "forest", title: "Forest", body: "Tall trees, quiet trails, dreamy light" },
  { scene: "lake", title: "Lake & waterfall", body: "Still water, mist, calm and private" },
  { scene: "mountains", title: "Mountains", body: "Sweeping views and wildflowers" },
  { scene: "garden", title: "Gardens", body: "Blooms, arches, a little romance" },
  { scene: "city", title: "City views", body: "Rooftops, bridges, a sparkling skyline" },
];

interface Parts {
  eyebrow: string;
  headline: string;
  headlineAccent: string;
  intro: string;
  jobs: GuideJob[];
  jobsTitle?: string;
  stepsHead?: GuideSectionHead;
  steps: GuideStep[];
  tipsHead?: GuideSectionHead;
  tips: GuideItem[];
  standingDiagram?: boolean;
  calm: GuideItem[];
  checklistHead?: GuideSectionHead;
  checklist: string[];
  spots?: GuideSpot[] | false;
  spotsHead?: GuideSectionHead;
  travel?: boolean;
  signoffMessage?: string;
}

// Assemble a full guide from the parts that differ between session types.
export function buildGuide(businessName: string, p: Parts): GuideContent {
  const named = businessName ? `${businessName} · ` : "";
  return {
    businessName,
    palette: "golden",
    hero: { eyebrow: `${named}${p.eyebrow}`, headline: p.headline, headlineAccent: p.headlineAccent, intro: p.intro },
    jobs: { show: true, head: head("Your only jobs", p.jobsTitle ?? "Just three things"), items: p.jobs },
    steps: { show: true, head: p.stepsHead ?? head("The day at a glance", "How it all goes"), items: p.steps },
    spots: {
      show: p.spots !== false,
      head: p.spotsHead ?? head("Picking your spot", "Somewhere that feels like you", "Already have a meaningful place? Perfect. Want something beautiful? Pick a feeling and I'll suggest a few spots."),
      items: p.spots === false ? [] : p.spots ?? scenicSpots,
      travel: {
        show: p.travel ?? true,
        title: "Traveling, or staying somewhere new?",
        body: "Tell me where you're staying and what kind of scenery you love. I'll send you a short list of beautiful spots nearby.",
      },
    },
    tips: { show: true, standingDiagram: !!p.standingDiagram, head: p.tipsHead ?? head("Easy wins", "A few easy tips"), items: p.tips },
    calm: { show: true, head: head("Don't worry", "I've got you covered"), items: p.calm },
    checklist: { show: true, head: p.checklistHead ?? head("Before our session", "Send me these", "Tap each one as you send it."), items: p.checklist },
    signoff: {
      name: businessName ? `With love, ${businessName}` : "With love",
      message: p.signoffMessage ?? "Any question at all, just text me. I can't wait.",
    },
    custom: [],
    order: defaultOrder(),
    contact: emptyContact(),
    coverPhoto: "",
    brandColor: "",
    typeStyle: "theme",
  };
}

export type FreeStarterId = "couples" | "family" | "portrait" | "custom";

export function freePreset(id: FreeStarterId, businessName = ""): GuideContent {
  switch (id) {
    case "couples":
      return buildGuide(businessName, {
        eyebrow: "Couples Session",
        headline: "Just be you two.",
        headlineAccent: "I'll find the magic.",
        intro: "No modeling experience needed. Here's everything to know before our time together.",
        jobs: [
          { icon: "shirt", when: "This week", title: "Plan your outfits", body: "Coordinate, don't match. Solid colors and soft textures photograph beautifully." },
          { icon: "clock", when: "Day of", title: "Arrive relaxed", body: "Give yourselves extra time. Rushing shows up in photos." },
          { icon: "heart", when: "During", title: "Focus on each other", body: "Talk, laugh, be silly. I'll guide you the whole way." },
        ],
        steps: steps([
          ["We say hi", "A few minutes to chat and shake off the nerves."],
          ["Warm-up", "Easy, natural moments while you get comfortable."],
          ["The good stuff", "Walking, snuggling, laughing. My favorite part.", true],
          ["Golden light", "We save the prettiest light for the end.", true],
          ["Sneak peek", "A few favorites in your inbox soon after."],
        ]),
        tipsHead: head("Look your best", "A few easy tips"),
        tips: items([
          ["Skip big logos", "Busy prints and logos pull focus from your faces."],
          ["Bring a second look", "One casual, one dressy gives your gallery variety."],
          ["Plan something fun after", "A dinner or a drink keeps the date-night feeling going."],
          ["Drink water, eat first", "Happy and hydrated always looks better."],
        ]),
        calm: items([
          ["Feel awkward?", "Everyone does for the first ten minutes. It passes."],
          ["Weather changes?", "We'll reschedule or find covered spots together."],
          ["Running late?", "Text me. We'll make it work."],
          ["Don't know how to pose?", "You don't need to. I'll guide every moment."],
        ]),
        checklist: ["Your outfit ideas", "Any spot that means something to you", "Anything you're nervous about", "Fun props or pets you'd like to bring"],
      });

    case "family":
      return buildGuide(businessName, {
        eyebrow: "Family Session",
        headline: "Come as you are.",
        headlineAccent: "Messy is welcome.",
        intro: "The best family photos happen when everyone's having fun. Here's how we'll make that easy.",
        jobs: [
          { icon: "shirt", when: "This week", title: "Pick a color palette", body: "Two or three colors everyone wears pieces of. No need to match." },
          { icon: "coffee", when: "Day of", title: "Feed the little ones", body: "Snacks and a nap before we start. Bring a few extras too." },
          { icon: "users", when: "During", title: "Let them be kids", body: "No need to say cheese. I'll get the real smiles." },
        ],
        steps: steps([
          ["We play first", "I make friends with the kids before the camera comes out."],
          ["Whole family", "We grab the classic shot early, while everyone's fresh.", true],
          ["Little groupings", "Siblings, parents, each kiddo on their own."],
          ["Free play", "Running, tickling, cuddles. The ones you'll frame.", true],
          ["Done before meltdowns", "We wrap while it's still fun."],
        ]),
        tips: items([
          ["Comfy shoes", "We'll walk and play. Uncomfortable kids look it."],
          ["Skip characters", "Cartoon shirts and logos date photos fast."],
          ["Bring a bribe", "A small treat for after works wonders."],
          ["Relax, parents", "If you're having fun, they will too."],
        ]),
        calm: items([
          ["Tantrums happen", "We pause, regroup and keep going. I'm patient."],
          ["Weather changes?", "We'll find a new date together."],
          ["Running late?", "Text me. Kids run on their own clock."],
          ["Shy kids?", "I go slow and let them warm up."],
        ]),
        checklist: ["Names and ages of everyone", "Your outfit plan or color palette", "Any must-have shots", "Anything I should know about the kids"],
      });

    case "portrait":
      return buildGuide(businessName, {
        eyebrow: "Portrait Session",
        headline: "This one's for you.",
        headlineAccent: "Let's show who you are.",
        intro: "Never been comfortable on camera? That's exactly who I love working with.",
        jobs: [
          { icon: "shirt", when: "This week", title: "Pick outfits you love", body: "Wear what makes you feel like yourself. Bring a backup." },
          { icon: "sparkles", when: "Day of", title: "Come rested", body: "Sleep well, drink water, and give yourself time." },
          { icon: "camera", when: "During", title: "Trust the process", body: "I'll guide every pose and tell you when it looks great." },
        ],
        stepsHead: head("The session at a glance", "How it all goes"),
        steps: steps([
          ["We chat first", "What you want these photos to say."],
          ["Warm-up", "Easy shots while you settle in."],
          ["Your best angles", "Guided posing that feels natural.", true],
          ["Outfit change", "A second look for variety."],
          ["Favorites preview", "A peek at the back of the camera.", true],
        ]),
        tipsHead: head("Look your best", "A few easy tips"),
        tips: items([
          ["Solid colors", "They keep the focus on you."],
          ["Steam your clothes", "Wrinkles show more than you'd think."],
          ["Bring a playlist", "Music relaxes everyone."],
          ["Skip new haircuts", "Give a fresh cut a week to settle."],
        ]),
        calm: items([
          ["Hate photos of yourself?", "Most of my clients say that. Then they love them."],
          ["Don't know how to pose?", "I'll show you every step."],
          ["Running late?", "Text me. We'll adjust."],
          ["Bad hair day?", "We'll work with it, or reschedule."],
        ]),
        checklist: ["What the photos are for", "Your outfit options", "Photos you love for inspiration", "Anything you're self-conscious about"],
      });

    case "custom":
    default:
      return buildGuide(businessName, {
        eyebrow: "Your session",
        headline: "Your session guide.",
        headlineAccent: "Everything in one place.",
        intro: "A short intro for your client.",
        jobs: [
          { icon: "shirt", when: "Before", title: "First thing", body: "What they need to do." },
          { icon: "clock", when: "Day of", title: "Second thing", body: "What they need to do." },
          { icon: "heart", when: "During", title: "Third thing", body: "What they need to do." },
        ],
        stepsHead: head("At a glance", "How it all goes"),
        steps: steps([["First step", "What happens."], ["Second step", "What happens.", true], ["Third step", "What happens."]]),
        tips: items([["A tip", "Why it helps."]]),
        calm: items([["A worry", "How you handle it."]]),
        checklist: ["Something you need from them"],
      });
  }
}

// Fallback used when reading a stored guide that's missing fields.
export const blankGuide = (businessName = "") => freePreset("custom", businessName);
