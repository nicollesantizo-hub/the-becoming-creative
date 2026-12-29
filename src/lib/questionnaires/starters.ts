// Starting points for questionnaires, one per kind of session. Every starter is
// free to use and fully editable; Pro is about volume and saved templates.
import { field, section, type QContent } from "./types";

export const Q_STARTERS = [
  { id: "wedding", label: "Wedding + engagement", blurb: "The couple, the day, the moments, and their engagement session" },
  { id: "engagement", label: "Engagement", blurb: "Their story, a place that feels like them, how they'll use the photos" },
  { id: "elopement", label: "Elopement", blurb: "Where, who's there, and how adventurous they want to be" },
  { id: "family", label: "Family", blurb: "Who's coming, little ones' personalities, what home feels like" },
  { id: "portrait", label: "Portrait", blurb: "Solo sessions, headshots, and how they want to be seen" },
  { id: "senior", label: "Senior", blurb: "Their interests, their style, what makes them them" },
  { id: "maternity", label: "Maternity + newborn", blurb: "Due dates, comfort, and the story of this little one" },
  { id: "branding", label: "Branding", blurb: "Their business, their people, and where the photos will live" },
  { id: "inquiry", label: "General inquiry", blurb: "A short hello for your website, any kind of session" },
  { id: "custom", label: "Start blank", blurb: "Just the bones, your questions" },
] as const;

export type QStarterId = (typeof Q_STARTERS)[number]["id"];

export const qStarterLabel = (id: string) => Q_STARTERS.find((s) => s.id === id)?.label ?? "Custom";

const base = (businessName: string): Omit<QContent, "sections" | "eyebrow" | "heading" | "intro"> => ({
  businessName,
  details: [],
  askPhone: true,
  submitLabel: "Send it over",
  thanksHeading: "Thank you for letting me in.",
  thanksBody: "I'll read every word and write back to you personally, usually within a couple of days. There's nothing you need to prepare until then.",
  signoff: businessName,
});

const howFound = () => field("short", "How did you find me?", { placeholder: "A friend, Instagram, a search…" });
const anythingElse = () => field("long", "Anything else you'd like me to know?");
const camera = () =>
  field("long", "How do you feel in front of a camera?", { hint: "Most people tell me \"awkward.\" That's my favorite place to start." });
const inspo = () =>
  field("short", "Photos you love", { hint: "A Pinterest board, an Instagram account, or a few words about what draws you in.", placeholder: "A link or a few words" });

function engagementSection(title = "Your engagement session", lede = "A slower, quieter chance to get comfortable together before the big day.") {
  return section(title, lede, [
    field("single", "When would you like to have it?", { options: ["Spring", "Summer", "Early fall", "As soon as we can", "Not sure yet"] }),
    field("multi", "What kind of place feels like you?", {
      options: ["Forest or waterfall", "The coast", "City streets and cafés", "Open fields at golden hour", "At home, cozy and real", "Somewhere that means something to us"],
    }),
    field("short", "A place that holds a memory for you two", {
      hint: "Where you had your first date, where you got engaged, a spot you always go back to.",
      placeholder: "Anywhere at all",
    }),
    field("short", "Anyone joining you?", { hint: "A dog, a kiddo, a car you love. Bring what's part of your life.", placeholder: "Pets, kids, something special…" }),
    field("multi", "How might you use these photos?", {
      options: ["Save-the-dates", "Our wedding website", "Guest book or signage", "Prints for our home", "Just for us"],
    }),
  ]);
}

export function qStarter(id: QStarterId, businessName = ""): QContent {
  const b = base(businessName);
  switch (id) {
    case "wedding":
      return {
        ...b,
        eyebrow: "Your wedding",
        heading: "Tell me about the two of you.",
        intro:
          "Thank you for thinking of me for your day. These questions help me understand the people behind it, not just the timeline. Answer as much or as little as feels right. \"Not sure yet\" is a perfectly good answer. It takes about ten minutes.",
        submitLabel: "Send it over",
        sections: [
          section("The two of you", "The people at the heart of all this.", [
            field("short", "Your partner's name", { placeholder: "First and last" }),
            field("long", "How did you two find each other?", { hint: "The short version is perfect. I just love knowing where it started." }),
            field("long", "What do you love most about each other?"),
          ]),
          section("The day", "Whatever you know so far.", [
            field("short", "Wedding date"),
            field("short", "Venue"),
            field("single", "Ceremony and reception", { options: ["Both at the same place", "Ceremony somewhere else", "Not sure yet"] }),
            field("short", "Ceremony time", { placeholder: "Roughly is fine" }),
            field("short", "Guest count", { placeholder: "An estimate" }),
            field("short", "Where will you be getting ready?", { placeholder: "A hotel, a home, the venue…" }),
            field("short", "Planner or coordinator", { hint: "If you have one, I'd love to connect with them.", placeholder: "Name and contact" }),
          ]),
          section("The moments", "The parts of the day you most want to remember.", [
            field("multi", "Which moments matter most to you?", {
              options: ["Getting ready", "Details: dress, rings, florals", "A first look", "The ceremony", "Family photos", "Time just the two of us", "Toasts", "First dance", "Dancing and candids", "The send-off"],
            }),
            field("single", "How much of the day would you like me there for?", {
              options: ["About 4 hours", "About 6 hours", "About 8 hours", "Start to finish", "Not sure yet, help me decide"],
            }),
            field("multi", "Anything else on your mind?", { options: ["A second photographer", "A printed album", "The rehearsal dinner"] }),
          ]),
          engagementSection(),
          section("The feeling", "This is the part I care about most.", [
            field("short", "Three words for how you want your day to feel", { placeholder: "Warm, wild, unhurried…" }),
            field("long", "Twenty years from now, what do you hope these photos remind you of?"),
            camera(),
            inspo(),
            field("long", "People I should know about", {
              hint: "A grandparent you want lots of photos with, a family situation to be gentle around, a best friend who'll make everyone laugh.",
            }),
          ]),
          section("The practical part", "So I can shape something that fits.", [
            field("single", "What are you hoping to invest in photography?", {
              hint: "A rough range helps me suggest the right coverage. There's no wrong answer.",
              options: ["Under $3,000", "$3,000–$5,000", "$5,000–$7,000", "$7,000 and up", "Not sure yet"],
            }),
            howFound(),
            anythingElse(),
          ]),
        ],
      };
    case "engagement":
      return {
        ...b,
        eyebrow: "Your engagement session",
        heading: "Tell me about the two of you.",
        intro: "A few questions so I can plan a session that feels like you, not a photoshoot. Answer as much or as little as you like.",
        sections: [
          section("The two of you", "Where it all started.", [
            field("short", "Your partner's name", { placeholder: "First and last" }),
            field("long", "How did you two find each other?", { hint: "The short version is perfect." }),
            field("long", "How did the proposal happen?"),
            field("short", "Wedding date, if you have one", { placeholder: "Or \"not yet\"" }),
          ]),
          engagementSection("The session", "Where, when, and what feels right."),
          section("The feeling", "", [camera(), inspo(), howFound(), anythingElse()]),
        ],
      };
    case "elopement":
      return {
        ...b,
        eyebrow: "Your elopement",
        heading: "Let's plan something that's only yours.",
        intro: "No rules here. Tell me what you're dreaming of, even if it's only a feeling so far.",
        sections: [
          section("The two of you", "", [
            field("short", "Your partner's name", { placeholder: "First and last" }),
            field("long", "Why elope?", { hint: "What drew you to something small and just yours?" }),
          ]),
          section("The day", "Whatever you know so far.", [
            field("short", "Date or season", { placeholder: "A date, a month, a season" }),
            field("multi", "Where are you dreaming of?", { options: ["Mountains", "The coast", "Forest", "Desert", "A city", "Somewhere meaningful to us", "Help me choose"] }),
            field("single", "How adventurous are you?", { options: ["Short walks only", "A real hike", "Let's go anywhere", "Not sure yet"] }),
            field("short", "Who'll be there?", { placeholder: "Just us, a few loved ones, a dog…" }),
            field("single", "How long would you like me there?", { options: ["A couple of hours", "Half a day", "Sunrise to sunset", "Not sure yet"] }),
          ]),
          section("The feeling", "", [
            field("short", "Three words for how you want it to feel", { placeholder: "Quiet, wild, joyful…" }),
            camera(),
            inspo(),
            howFound(),
            anythingElse(),
          ]),
        ],
      };
    case "family":
      return {
        ...b,
        eyebrow: "Your family session",
        heading: "Tell me about your people.",
        intro: "A few questions so I can plan around your family, not the other way around. Real and a little messy is exactly what I love.",
        sections: [
          section("Your family", "Who's coming along.", [
            field("long", "Who'll be in the photos?", { hint: "Names and ages for the little ones, and any pets.", }),
            field("long", "Tell me about each kiddo's personality", { hint: "The shy one, the one who never stops moving. It helps me meet them where they are." }),
            field("long", "What does a normal day together look like?"),
          ]),
          section("The session", "", [
            field("multi", "Where would feel like you?", { options: ["At home", "A park or field", "The coast", "Forest", "Somewhere meaningful to us", "Help me choose"] }),
            field("short", "Timing that works best", { hint: "Around naps, school, golden hour…", placeholder: "Mornings, evenings, weekends" }),
            field("long", "Any moments or combinations you'd love?", { hint: "Just the kids, grandparents, one with each parent…" }),
          ]),
          section("A few last things", "", [inspo(), howFound(), anythingElse()]),
        ],
      };
    case "portrait":
      return {
        ...b,
        eyebrow: "Your portrait session",
        heading: "Tell me how you want to be seen.",
        intro: "A few questions so your session feels like you on a good day. There are no wrong answers.",
        sections: [
          section("About you", "", [
            field("long", "What's bringing you to a session right now?", { hint: "A new chapter, a new job, a birthday, simply wanting to see yourself." }),
            field("multi", "What are the photos for?", { options: ["Just for me", "Headshots for work", "Social media", "A gift", "Dating profile", "Something else"] }),
            field("short", "Three words you'd love people to feel looking at them", { placeholder: "Confident, soft, bold…" }),
          ]),
          section("The session", "", [
            field("multi", "Where would feel right?", { options: ["In studio", "Outdoors", "Somewhere in the city", "At home", "Help me choose"] }),
            camera(),
            inspo(),
          ]),
          section("A few last things", "", [howFound(), anythingElse()]),
        ],
      };
    case "senior":
      return {
        ...b,
        eyebrow: "Your senior session",
        heading: "Tell me what makes you, you.",
        intro: "This is your session. A few questions so the photos feel like you, not a yearbook.",
        sections: [
          section("About you", "", [
            field("short", "Your school", { placeholder: "And graduation year" }),
            field("long", "What do you love doing?", { hint: "Sports, music, art, cars, your dog. We can bring it into the session." }),
            field("short", "Three words your best friend would use for you"),
          ]),
          section("The session", "", [
            field("multi", "Where would feel like you?", { options: ["Downtown", "Nature", "The coast", "Your school or field", "Somewhere meaningful", "Help me choose"] }),
            field("short", "How many outfits are you thinking?", { placeholder: "One, two, three…" }),
            camera(),
            inspo(),
          ]),
          section("For a parent or guardian", "If someone else is helping plan.", [
            field("short", "Parent or guardian name and email", { placeholder: "Optional" }),
            howFound(),
            anythingElse(),
          ]),
        ],
      };
    case "maternity":
      return {
        ...b,
        eyebrow: "Your session",
        heading: "Tell me about this little one.",
        intro: "A few gentle questions so I can plan around you, your comfort, and your timing.",
        sections: [
          section("You and your family", "", [
            field("short", "Due date or baby's birthday"),
            field("long", "Who'll be in the photos?", { hint: "Partner, siblings, pets." }),
            field("long", "Anything you'd love me to know about this season?", { hint: "The story of this pregnancy or birth, as much or as little as you'd like to share." }),
          ]),
          section("The session", "", [
            field("multi", "What are you hoping for?", { options: ["Maternity", "Newborn at home", "Both", "Not sure yet"] }),
            field("multi", "Where would feel comfortable?", { options: ["At home", "Outdoors", "In studio", "Help me choose"] }),
            field("long", "Anything that would help you feel comfortable?", { hint: "Breaks, a chair nearby, music, keeping it short." }),
            inspo(),
          ]),
          section("A few last things", "", [howFound(), anythingElse()]),
        ],
      };
    case "branding":
      return {
        ...b,
        eyebrow: "Your branding session",
        heading: "Tell me about your work.",
        intro: "A few questions so the photos feel like your business and the people it serves.",
        sections: [
          section("Your business", "", [
            field("short", "Business name and website"),
            field("long", "What do you do, and who do you do it for?"),
            field("short", "Three words for how your brand should feel", { placeholder: "Warm, polished, playful…" }),
          ]),
          section("The photos", "", [
            field("multi", "Where will they live?", { options: ["Website", "Instagram", "Press and speaking", "Ads", "Print", "Something else"] }),
            field("long", "What should we capture?", { hint: "You at work, your space, products, your team, details." }),
            field("short", "Where should we shoot?", { placeholder: "Your studio, shop, office, outdoors" }),
            inspo(),
          ]),
          section("A few last things", "", [howFound(), anythingElse()]),
        ],
      };
    case "inquiry":
      return {
        ...b,
        eyebrow: "Say hello",
        heading: "Tell me a little about what you're dreaming of.",
        intro: "A few quick questions so I can write back with something helpful. It takes about two minutes.",
        sections: [
          section("", "", [
            field("single", "What kind of session?", { options: ["Wedding", "Engagement", "Elopement", "Family", "Portrait", "Senior", "Maternity or newborn", "Branding", "Something else"] }),
            field("short", "Date or season you have in mind", { placeholder: "A date, a month, or \"flexible\"" }),
            field("long", "Tell me about it", { hint: "Who it's for, what it's for, how you want it to feel." }),
            howFound(),
          ]),
        ],
      };
    case "custom":
    default:
      return {
        ...b,
        eyebrow: "A few questions",
        heading: "Tell me a little about you.",
        intro: "Answer as much or as little as feels right.",
        sections: [section("About you", "", [field("long", "What would you like me to know?")])],
      };
  }
}

export function blankQuestionnaire(businessName = ""): QContent {
  return qStarter("custom", businessName);
}
