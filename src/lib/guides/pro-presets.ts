import type { GuideContent } from "./types";
import { buildGuide, head, items, steps } from "./presets";

// Pro starter guides. Server-only: /studio/guides/page.tsx hands these to Pro accounts
// only, so free accounts never download the text. Never import from a "use client" file.

export type ProStarterId = "proposal" | "engagement" | "extended-family" | "senior" | "maternity" | "newborn" | "elopement" | "branding";

export function proPreset(id: ProStarterId, businessName = ""): GuideContent {
  switch (id) {
    case "proposal":
      return buildGuide(businessName, {
        eyebrow: "Surprise Proposal",
        headline: "You bring the ring.",
        headlineAccent: "I'll handle the rest.",
        intro: "Everything you need for the big day, on one page. Short, simple, and nothing to stress about.",
        jobs: [
          { icon: "shirt", when: "Morning of", title: "Text me your outfit", body: "A quick photo before you head out, so I spot you the second you walk in." },
          { icon: "phone", when: "At the spot", title: "Take a selfie together", body: "That's my signal it's about to happen. Then give me a few seconds." },
          { icon: "ring", when: "The moment", title: "Ask the question", body: "Slow down, breathe, and forget I'm there. I've got every second." },
        ],
        steps: steps([
          ["I get there early", "I find my hiding spot and text you \"I'm here.\""],
          ["You walk in together", "Act normal. Don't look for me. I'm already capturing you two."],
          ["Selfie at the spot", "My signal. I get ready while you snap it.", true],
          ["You ask", "The kneel, the ring, their face, the hug. All of it.", true],
          ["I come say hi", "Then a few portraits together, while the joy is still fresh."],
        ]),
        spotsHead: head("Picking your spot", "Somewhere that takes their breath away", "Already have a meaningful place? Perfect. Want something stunning? I'll help you choose."),
        tipsHead: head("The moment", "A few easy tips", "Before the day, I'll tell you which direction I'll be in. Here's how to stand so I see both your faces."),
        standingDiagram: true,
        tips: items([
          ["Open the box toward them", "Not toward you. Nerves make everyone forget."],
          ["Pause after the yes", "Stay down a heartbeat longer. Their face is the photo."],
          ["Hold the hug", "Count to ten. Then pull back and look at each other."],
          ["Show off the ring", "Slip it on slowly. Hold hands. Let it be seen."],
        ]),
        calm: items([
          ["They won't see me", "I blend in and keep my distance, so the surprise stays a surprise."],
          ["Rain happens", "We'll pick a covered backup spot ahead of time."],
          ["Running late?", "Just text me. I'll stay put and wait for you."],
          ["Too crowded?", "Walk a few steps somewhere quieter. I'll follow your lead."],
        ]),
        checklistHead: head("One week before", "Send me these", "Tap each one as you send it."),
        checklist: [
          "Your partner's name and a recent photo",
          "Your spot, or \"help me pick one\"",
          "Where you're staying, if you're traveling",
          "The time you'll arrive",
          "Your cover story, so I don't blow it",
        ],
        signoffMessage: "Any question at all, just text me. You've already found your person. I'll take care of remembering the moment.",
      });

    case "engagement":
      return buildGuide(businessName, {
        eyebrow: "Engagement Session",
        headline: "You said yes.",
        headlineAccent: "Now let's celebrate it.",
        intro: "Photos for your save-the-dates, your walls, and the story of you two. Here's how to get ready.",
        jobs: [
          { icon: "ring", when: "This week", title: "Get the ring sparkling", body: "A quick clean makes a big difference in close-ups." },
          { icon: "shirt", when: "This week", title: "Plan two looks", body: "One casual, one dressy. Coordinate, don't match." },
          { icon: "heart", when: "During", title: "Tell me your story", body: "How you met, the proposal, your inside jokes. It all helps." },
        ],
        steps: steps([
          ["We catch up", "You tell me the proposal story. I listen and plan."],
          ["Easy warm-up", "Walking, holding hands, settling in."],
          ["Ring details", "Close-ups of hands, the ring, little touches.", true],
          ["Outfit change", "Your second look, a new feeling."],
          ["Save-the-date shot", "One clean, simple frame made for an announcement.", true],
        ]),
        tipsHead: head("Look your best", "A few easy tips"),
        tips: items([
          ["Fresh nails", "Hands are in a lot of ring photos."],
          ["Think about your walls", "Pick colors that fit your home."],
          ["Bring something personal", "A pet, a guitar, the coffee cups you always use."],
          ["Skip big logos", "They date photos and pull focus."],
        ]),
        calm: items([
          ["Never been photographed together?", "Most couples haven't. I guide every moment."],
          ["Weather changes?", "We'll reschedule or find covered spots together."],
          ["Running late?", "Text me. We'll make it work."],
          ["Need a vertical for invites?", "Tell me. I'll make sure we get it."],
        ]),
        checklist: ["Your wedding date, if you have one", "Your outfit ideas", "A spot that means something to you", "Any save-the-date layout you're using"],
      });

    case "extended-family":
      return buildGuide(businessName, {
        eyebrow: "Extended Family Session",
        headline: "Everyone, together.",
        headlineAccent: "Finally in one photo.",
        intro: "Big groups take a little planning. Here's how we'll keep it easy, fast, and fun for every generation.",
        jobs: [
          { icon: "users", when: "This week", title: "Send me the list", body: "Every family group and who's in it, so nothing gets missed." },
          { icon: "shirt", when: "This week", title: "Share a color palette", body: "Send everyone the same two or three colors. No need to match." },
          { icon: "clock", when: "Day of", title: "Arrive 15 minutes early", body: "Big groups always need a little extra time to gather." },
        ],
        steps: steps([
          ["Everyone arrives", "Hugs, hellos, I meet the whole crew."],
          ["The big group", "All of you, first, while everyone's fresh.", true],
          ["Family by family", "Each household on its own, quick and smooth."],
          ["Grandparents' turn", "With the grandkids, with their kids, just the two of them.", true],
          ["Free time", "Cousins, silly shots, whatever's left on your list."],
        ]),
        tips: items([
          ["Pick a point person", "One person to help me gather groups keeps things moving."],
          ["Seating for elders", "I'll bring the shots to them. Comfort first."],
          ["Coordinate, don't match", "A palette looks better than identical shirts."],
          ["Feed the kids first", "Snacks before photos, treats after."],
        ]),
        calm: items([
          ["Someone's late?", "We'll start with the groups who are here."],
          ["Kids melting down?", "We'll take a break and come back to them."],
          ["Mobility needs?", "Tell me. I'll pick a spot that works for everyone."],
          ["Too many groups?", "Your list keeps us on track. I'll handle the timing."],
        ]),
        checklist: ["Your full list of family groups", "How many people are coming, with ages", "Any mobility needs", "Your color palette", "Who your point person is"],
      });

    case "senior":
      return buildGuide(businessName, {
        eyebrow: "Senior Session",
        headline: "This is your year.",
        headlineAccent: "Let's make it look like you.",
        intro: "Photos that show who you are right now. Here's how to get ready, and what to bring.",
        jobs: [
          { icon: "shirt", when: "This week", title: "Pick 2–3 outfits", body: "One that's dressy, one that's totally you, and one wild card." },
          { icon: "sparkles", when: "This week", title: "Bring your things", body: "Your jersey, instrument, letterman jacket, or car. Whatever tells your story." },
          { icon: "camera", when: "During", title: "Have fun with it", body: "Bring a friend if it helps you relax. I'll guide the rest." },
        ],
        stepsHead: head("The session at a glance", "How it all goes"),
        steps: steps([
          ["We chat first", "What you love, what you're into, what's next."],
          ["Warm-up", "Easy shots while you get comfortable."],
          ["Your looks", "A couple of locations and outfit changes.", true],
          ["Your story", "Sports, music, art, the things you're proud of.", true],
          ["Cap & gown", "If you have it, we'll grab a few classics."],
        ]),
        tipsHead: head("Look your best", "A few easy tips"),
        tips: items([
          ["Get your nails and brows done early", "A few days before, not the morning of."],
          ["Solid colors and textures", "They photograph better than busy prints."],
          ["Bring a friend or parent", "Someone to hold your stuff and hype you up."],
          ["Drink water, sleep well", "It shows in your skin and your eyes."],
        ]),
        calm: items([
          ["Feel awkward on camera?", "Totally normal. It goes away fast."],
          ["Bad skin day?", "Light editing smooths blemishes. Don't stress."],
          ["Weather changes?", "We'll pick a new date together."],
          ["Yearbook deadline?", "Tell me now. I'll make sure you have a pick in time."],
        ]),
        checklist: ["Your school and yearbook deadline", "Your outfit plan", "Props, hobbies or activities to include", "Locations that mean something to you", "Who's coming with you"],
      });

    case "maternity":
      return buildGuide(businessName, {
        eyebrow: "Maternity Session",
        headline: "Celebrating you.",
        headlineAccent: "And the little one on the way.",
        intro: "A calm, comfortable session made around you. Here's what to know before we meet.",
        jobs: [
          { icon: "clock", when: "Planning", title: "Book for 30–34 weeks", body: "Your bump is beautiful and you're still comfortable moving." },
          { icon: "shirt", when: "This week", title: "Choose flowing outfits", body: "Fitted or flowy dresses that show your shape. I have ideas if you need them." },
          { icon: "heart", when: "During", title: "Go at your pace", body: "We'll take breaks, sit when you need to, and keep it easy." },
        ],
        steps: steps([
          ["We settle in", "A few minutes to get comfortable."],
          ["Just you", "Soft, simple portraits of you and your bump.", true],
          ["With your partner", "Close, tender moments together."],
          ["With siblings", "Big brothers and sisters, if they're joining."],
          ["Golden light", "The prettiest moments, saved for the end.", true],
        ]),
        tips: items([
          ["Comfy shoes for walking", "Change into your nice ones for photos."],
          ["Bring water and a snack", "Staying fueled makes everything easier."],
          ["Bring meaningful items", "An ultrasound, baby shoes, a little outfit."],
          ["Choose your shape", "Fitted fabrics show the bump, flowy ones move beautifully."],
        ]),
        calm: items([
          ["Feeling tired?", "We'll take breaks whenever you need them."],
          ["Swelling or discomfort?", "We'll sit, shade, and slow down. You set the pace."],
          ["Weather changes?", "We'll reschedule, or move indoors."],
          ["Baby arrives early?", "Then we celebrate. We'll figure out the rest together."],
        ]),
        checklist: ["Your due date", "Who's joining you", "Your outfit ideas", "Any meaningful items you'd like included", "Anything that's uncomfortable right now"],
      });

    case "newborn":
      return buildGuide(businessName, {
        eyebrow: "Newborn Session",
        headline: "Welcome, little one.",
        headlineAccent: "Let's keep it slow and cozy.",
        intro: "A relaxed lifestyle session in your home, led by your baby. Here's how to get ready.",
        jobs: [
          { icon: "sun", when: "Day before", title: "Find your brightest room", body: "A bedroom or living room with a big window is perfect." },
          { icon: "coffee", when: "Day of", title: "Feed the baby when I arrive", body: "A full belly means a sleepy, happy baby." },
          { icon: "heart", when: "During", title: "Just snuggle", body: "No posing. Hold, rock, feed, and love on them. I'll capture it." },
        ],
        steps: steps([
          ["I arrive and wash up", "Clean hands, a quiet hello, a look at your light."],
          ["Baby gets settled", "Feeding and cuddles while I take details."],
          ["Family snuggles", "On the bed, by the window, all together.", true],
          ["Little details", "Tiny toes, fingers, eyelashes.", true],
          ["Siblings and parents", "Each of you with the baby, as they're willing."],
        ]),
        tips: items([
          ["Warm the room", "Babies love it a little warmer than you do."],
          ["Neutral, soft clothing", "For parents too. Light colors reflect beautiful light."],
          ["Tidy just one room", "Only what's in frame needs to be clear."],
          ["Turn off overhead lights", "Window light is softer and prettier."],
        ]),
        spots: [
          { scene: "home", title: "Nursery or bedroom", body: "Big window, soft bedding, quiet" },
          { scene: "home", title: "Living room", body: "Your couch, your blankets, your life" },
        ],
        spotsHead: head("Where we'll shoot", "Your home, just as it is", "I'll find the best light in your home. Real life is the point."),
        travel: false,
        calm: items([
          ["Baby won't sleep?", "That's okay. Awake and alert photos are beautiful too."],
          ["Feeding breaks?", "As many as baby needs. No rush."],
          ["Messy house?", "I only need one corner. Nobody will see the rest."],
          ["Still recovering?", "You can stay seated or lying down the whole time."],
        ]),
        checklist: ["Baby's name and birth date", "Who's in your home", "Your brightest room", "Any pets I'll meet", "Anything special you'd like included"],
        signoffMessage: "Text me with any question at all. I'll come in slow and quiet, and leave you with memories of these tiny days.",
      });

    case "elopement":
      return buildGuide(businessName, {
        eyebrow: "Elopement",
        headline: "Your day, your way.",
        headlineAccent: "I'll carry the memory.",
        intro: "Everything you need for an intimate, unforgettable day, in one easy place.",
        jobs: [
          { icon: "pin", when: "Planning", title: "Dream up your spot", body: "Tell me the feeling you want. I'll help find the place." },
          { icon: "mail", when: "Week before", title: "Write your vows", body: "Even a few lines. Reading them out loud is the moment." },
          { icon: "heart", when: "The day", title: "Be present", body: "Leave the timeline to me. Just soak it in." },
        ],
        steps: steps([
          ["Getting ready", "Quiet details and the calm before."],
          ["First look", "The moment you see each other.", true],
          ["Your ceremony", "Vows, rings, a kiss. However you want it.", true],
          ["Adventure portraits", "Exploring together in beautiful light."],
          ["Celebrate", "A picnic, a toast, a dinner. Your call."],
        ]),
        tips: items([
          ["Pack layers", "Weather changes fast outdoors. Bring something cozy."],
          ["Comfy shoes", "Wear hiking shoes in, change for photos."],
          ["Check permits", "Some places need one. I'll help you look."],
          ["Leave room to wander", "The best moments aren't on the timeline."],
        ]),
        calm: items([
          ["Weather plan", "We'll have a backup spot ready."],
          ["Timeline", "I'll build it around the best light."],
          ["Nerves", "Totally normal. I'll keep things calm."],
          ["Witnesses", "Need one? We'll talk through options."],
        ]),
        checklistHead: head("Before the day", "Send me these", "Tap each one as you send it."),
        checklist: ["Your dream location or the feeling you want", "Your date and any flexibility", "Who's coming, if anyone", "Your marriage license plans"],
      });

    case "branding":
      return buildGuide(businessName, {
        eyebrow: "Branding Session",
        headline: "Show them who you are.",
        headlineAccent: "And why they'll love working with you.",
        intro: "Photos for your website, social media and everything in between. Here's how to prepare.",
        jobs: [
          { icon: "mail", when: "Planning", title: "Share where they'll be used", body: "Website, socials, a book cover? It shapes everything I shoot." },
          { icon: "shirt", when: "This week", title: "Pick outfits in your brand colors", body: "Two or three looks that feel like you on your best day." },
          { icon: "camera", when: "Day of", title: "Bring your tools", body: "Laptop, products, the things you actually work with." },
        ],
        stepsHead: head("The session at a glance", "How it all goes"),
        steps: steps([
          ["Quick plan together", "Your shot list and what matters most."],
          ["Headshots", "Clean, confident, ready for your About page.", true],
          ["You at work", "Real moments doing what you do.", true],
          ["Details and products", "Flat lays, hands, the little things."],
          ["Space for text", "Wide shots with room for website headlines."],
        ]),
        tips: items([
          ["Make a mood board", "A few photos you love helps me see your vision."],
          ["Steam your clothes", "Wrinkles show more than you'd think."],
          ["Tidy your workspace", "Clear the clutter, keep the character."],
          ["Think in seasons", "Variety of looks means content for months."],
        ]),
        spots: [
          { scene: "home", title: "Your workspace", body: "Studio, shop, office or kitchen" },
          { scene: "city", title: "Out in the city", body: "Cafés, streets, rooftops" },
          { scene: "garden", title: "Outdoors", body: "Soft, natural, approachable" },
        ],
        spotsHead: head("Where we'll shoot", "Where you work, and where you shine"),
        travel: false,
        calm: items([
          ["Not a natural on camera?", "Most business owners aren't. I'll guide you."],
          ["Don't know what you need?", "We'll build a shot list together."],
          ["Running late?", "Text me. We'll adjust."],
          ["Need it fast?", "Tell me your launch date up front."],
        ]),
        checklist: ["Your website and social handles", "Where the photos will be used", "Your brand colors", "A mood board or a few favorite photos", "Any launch deadline"],
      });
  }
}
