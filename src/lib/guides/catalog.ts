// The list of starter guides: names and blurbs only, safe for any browser.
// The guide text itself is handed out by the server (free starters to everyone,
// Pro starters only to Pro accounts). See presets.ts and pro-presets.ts.

export const STARTERS = [
  { id: "couples", label: "Couples", blurb: "Date-night energy, no posing experience needed", pro: false },
  { id: "family", label: "Family", blurb: "Kids, outfits, keeping it fun", pro: false },
  { id: "portrait", label: "Portrait", blurb: "Solo sessions and headshots", pro: false },
  { id: "proposal", label: "Surprise proposal", blurb: "Hiding, the signal, the big moment", pro: true },
  { id: "engagement", label: "Engagement", blurb: "The ring, the story, save-the-date shots", pro: true },
  { id: "extended-family", label: "Extended family", blurb: "Grandparents, cousins, a lot of people", pro: true },
  { id: "senior", label: "Senior", blurb: "Graduation portraits with personality", pro: true },
  { id: "maternity", label: "Maternity", blurb: "Comfort, flowing outfits, the bump", pro: true },
  { id: "newborn", label: "Newborn at home", blurb: "Slow, cozy, baby-led lifestyle", pro: true },
  { id: "elopement", label: "Elopement", blurb: "Adventure days and tiny weddings", pro: true },
  { id: "branding", label: "Branding", blurb: "Business owners and their work", pro: true },
  { id: "custom", label: "Start blank", blurb: "Just the bones, your words", pro: false },
] as const;

export type StarterId = (typeof STARTERS)[number]["id"];

export const starterLabel = (id: string) => STARTERS.find((s) => s.id === id)?.label ?? "Custom";
