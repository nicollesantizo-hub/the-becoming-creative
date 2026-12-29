// How the Studio is organized: every tool sits in the part of a shoot it serves.
// Used by the Studio nav and the Resources page so they always agree.

export interface StudioTool {
  href: string;
  label: string;
  blurb: string;
}

export interface StudioPhase {
  id: "before" | "during" | "after";
  label: string;
  tools: StudioTool[];
}

export const STUDIO_PHASES: StudioPhase[] = [
  {
    id: "before",
    label: "Before the shoot",
    tools: [
      { href: "/studio/calculator", label: "Calculator", blurb: "Price from your real costs, so you know your minimum." },
      { href: "/studio/sessions", label: "Sessions", blurb: "Your packages, priced and ready to propose." },
      { href: "/studio/questionnaires", label: "Questionnaires", blurb: "Inquiry questions for every kind of session, answered online." },
      { href: "/studio/quotes", label: "Proposals", blurb: "Editorial proposals clients accept online, with add-ons." },
      { href: "/studio/contracts", label: "Contracts", blurb: "Starter terms, signed right in the browser." },
      { href: "/studio/deposits", label: "Deposits", blurb: "The deposit that holds their date, sent and tracked." },
      { href: "/studio/guides", label: "Guides", blurb: "A simple guide for booked clients, so they arrive ready." },
      { href: "/studio/invoices", label: "Invoices", blurb: "The balance, paid in full before the shoot." },
    ],
  },
  {
    id: "during",
    label: "During the shoot",
    tools: [
      { href: "/studio/planner?tab=shoots", label: "Shoot Day", blurb: "Timelines, shot lists and notes for the day itself." },
      { href: "/studio/planner?tab=bookings", label: "Bookings", blurb: "Every session on your calendar, lead to paid." },
    ],
  },
  {
    id: "after",
    label: "After the shoot",
    tools: [
      { href: "/studio/planner?tab=edits", label: "Editing", blurb: "Culling, editing and delivery deadlines." },
      { href: "/studio/delivery", label: "Delivery", blurb: "A gallery delivery date you can actually keep." },
      { href: "/studio/posts", label: "Post Maker", blurb: "Carousels built around your photos, ready for Instagram." },
      { href: "/studio/planner?tab=content", label: "Content", blurb: "Turn the session into posts and stories." },
    ],
  },
];

// Is this tool the page being viewed? Planner tools match on their ?tab= too.
// Tools that span every phase, shown above the phases.
export const STUDIO_OVERVIEW: StudioTool[] = [
  { href: "/studio/planner", label: "Planner", blurb: "Your calendar and journal across every shoot." },
];

export function isToolActive(href: string, pathname: string, tab: string | null) {
  const [path, query] = href.split("?");
  if (path !== pathname && !pathname.startsWith(path + "/")) return false;
  if (!query) return true;
  const wanted = new URLSearchParams(query).get("tab");
  return tab === wanted;
}
