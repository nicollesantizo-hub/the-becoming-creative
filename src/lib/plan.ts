// What the free plan includes each month. The database enforces the same numbers
// (see supabase-plan-limits.sql) — keep the two in step.

export const FREE_MONTHLY_LIMITS = {
  quotes: 2,
  contracts: 2,
  invoices: 4,
} as const;

// Client Guides on the free plan: total saved, not per month (guides are evergreen).
// Enforced in the database too (supabase-client-guides.sql).
export const FREE_GUIDE_LIMIT = 2;

// Questionnaires on the free plan: total saved (each link can collect any number of answers).
// Enforced in the database too (supabase-questionnaires.sql).
export const FREE_QUESTIONNAIRE_LIMIT = 2;

// Planner lists on the free plan (bookings, galleries in editing, content plans, inspo boards):
// this many of each at a time. Enforced in the database too (supabase-plan-limits.sql).
export const FREE_PLANNER_LIMIT = 3;

// Custom sections a free guide can show ("What to bring", "Parking"…). Pro: unlimited.
export const FREE_CUSTOM_SECTIONS = 1;

// Post Maker: posts kept in the browser at a time on the free plan. Pro: as many as you like.
// Posts and photos live on the photographer's own device, so this is a gentle client-side limit.
export const FREE_POST_LIMIT = 2;

export type LimitedTool = keyof typeof FREE_MONTHLY_LIMITS;

// Start of the current calendar month (UTC), matching date_trunc('month', now()).
export function monthStartIso() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

export function remainingThisMonth(tool: LimitedTool, usedThisMonth: number, isPro: boolean) {
  if (isPro) return Infinity;
  return Math.max(0, FREE_MONTHLY_LIMITS[tool] - usedThisMonth);
}

export const PRO_FEATURES = [
  "Unlimited proposals, contracts, and invoices",
  "Your logo on everything you send",
  "Clients accept proposals online, with optional add-ons",
  "Monthly invoices that send themselves",
  "Stripe pay button on invoices",
  "Oregon & Washington contract starters and saved templates",
  "Unlimited session types",
  "The full Planner with unlimited bookings, galleries, content and inspo, plus PDF export",
  "Unlimited client guides, with your logo and no credit line",
  "The full guide library: proposal, engagement, extended family, senior, maternity, newborn, elopement, branding",
  "Save your own guides as reusable templates",
  "Every guide look: Sage, Blush and Moody",
  "Customize guides: your own photos, brand color, type style, section order and unlimited sections",
  "Keep as many Post Maker posts as you like, and save your own post templates",
  "Unlimited questionnaires, saved as your own templates, with your logo",
];
