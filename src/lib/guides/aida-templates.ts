import { defaultOrder, emptyContact, type GuideContent } from "./types";

// Aida's own client guides. Server-only: imported by /studio/guides/page.tsx and
// passed to the builder ONLY when the signed-in user is the admin, so this text
// never reaches anyone else's browser. Never import it from a "use client" file.

export const AIDA_TEMPLATES: { id: string; label: string; sessionType: string; content: GuideContent }[] = [
  {
    id: "aida-proposal",
    label: "Surprise Proposal · Aida Visuals",
    sessionType: "proposal",
    content: {
      businessName: "Aida Visuals",
      palette: "golden",
      hero: {
        eyebrow: "Aida Visuals · Surprise Proposal",
        headline: "You bring the ring.",
        headlineAccent: "I'll handle the rest.",
        intro: "Everything you need for the big day, on one page. Short, simple, and nothing to stress about.",
      },
      jobs: {
        show: true,
        head: { eyebrow: "Your only jobs", title: "Just three things", intro: "" },
        items: [
          { icon: "shirt", when: "Morning of", title: "Text me your outfit", body: "A quick photo before you head out, so I spot you the second you walk in." },
          { icon: "phone", when: "At the spot", title: "Take a selfie together", body: "That's my signal it's about to happen. Then give me a few seconds." },
          { icon: "ring", when: "The moment", title: "Ask the question", body: "Slow down, breathe, and forget I'm there. I've got every second." },
        ],
      },
      steps: {
        show: true,
        head: { eyebrow: "The day at a glance", title: "How it all goes", intro: "" },
        items: [
          { title: "I get there early", body: "About 30 minutes before you. I find my hiding spot and text you \"I'm here.\"", highlight: false },
          { title: "You walk in together", body: "Act normal. Don't look for me. I'm already capturing you two.", highlight: false },
          { title: "Selfie at the spot", body: "My signal. I get ready while you snap it.", highlight: true },
          { title: "You ask", body: "The kneel, the ring, their face, the hug. All of it.", highlight: true },
          { title: "I come say hi", body: "Then a little portrait session together, while the joy is still fresh.", highlight: false },
        ],
      },
      spots: {
        show: true,
        head: {
          eyebrow: "Picking your spot",
          title: "Somewhere that takes your breath away",
          intro: "Already have a meaningful place? Perfect. Want something stunning? The Pacific Northwest has it all, and I'll help you choose.",
        },
        items: [
          { scene: "beach", title: "Beach", body: "Sea stacks, big skies, sunset over the water" },
          { scene: "forest", title: "Forest", body: "Mossy trails, tall evergreens, soft light" },
          { scene: "lake", title: "Lake & waterfall", body: "Still water, mist, quiet and private" },
          { scene: "mountains", title: "Mountains", body: "Sweeping views, wildflowers, golden hour" },
          { scene: "garden", title: "Gardens", body: "Blooms, arches, a little romance" },
          { scene: "city", title: "City views", body: "Rooftops, bridges, a sparkling skyline" },
        ],
        travel: {
          show: true,
          title: "Traveling, or staying at an Airbnb?",
          body: "Tell me where you're staying and what kind of scenery you love. I'll send you a link with beautiful spots near you, so you can pick your favorite.",
        },
      },
      tips: {
        show: true,
        standingDiagram: true,
        head: {
          eyebrow: "The moment",
          title: "A few easy tips",
          intro: "Before the day, I'll tell you which direction I'll be in. Here's how to stand so I see both your faces.",
        },
        items: [
          { title: "Open the box toward them", body: "Not toward you. Nerves make everyone forget." },
          { title: "Pause after the yes", body: "Stay down a heartbeat longer. Their face is the photo." },
          { title: "Hold the hug", body: "Count to ten. Then pull back and look at each other." },
          { title: "Show off the ring", body: "Slip it on slowly. Hold hands. Let it be seen." },
        ],
      },
      calm: {
        show: true,
        head: { eyebrow: "Don't worry", title: "I've got you covered", intro: "" },
        items: [
          { title: "They won't see me", body: "I blend in, and for open spots I can rent a 200–500mm zoom lens to shoot from far away." },
          { title: "Rain happens", body: "We'll pick a covered backup spot ahead of time. Umbrella proposals are magic." },
          { title: "Running late?", body: "Just text me. I'll stay put and wait for you." },
          { title: "Too crowded?", body: "Walk a few steps somewhere quieter. I'll follow your lead." },
        ],
      },
      checklist: {
        show: true,
        head: { eyebrow: "One week before", title: "Send me these", intro: "Tap each one as you send it." },
        items: [
          "Your partner's name and a recent photo",
          "Your spot, or \"help me pick one\"",
          "Where you're staying, if you're traveling",
          "The time you'll arrive",
          "Your cover story, so I don't blow it",
        ],
      },
      signoff: {
        name: "With love, Aida",
        message: "Any question at all, just text me. You've already found your person. I'll take care of remembering the moment.",
      },
      custom: [],
      order: defaultOrder(),
      contact: emptyContact(),
      coverPhoto: "",
      brandColor: "",
      typeStyle: "theme",
    },
  },
];
