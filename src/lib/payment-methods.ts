// How a client pays an invoice. The pay link (e.g. a Stripe Payment Link) becomes a
// button on the email and the PDF.

export const PAYMENT_METHODS: { id: string; label: string; linkLabel?: string; hint?: string }[] = [
  { id: "stripe", label: "Card via Stripe", linkLabel: "Stripe payment link", hint: "In Stripe: Payment Links → New. Paste the link here." },
  { id: "zelle", label: "Zelle", hint: "e.g. Zelle to aida@aidavisuals.com" },
  { id: "venmo", label: "Venmo", linkLabel: "Venmo link (optional)", hint: "e.g. @aidavisuals" },
  { id: "paypal", label: "PayPal", linkLabel: "PayPal.me link (optional)" },
  { id: "check", label: "Check", hint: "e.g. Made out to Aida Visuals LLC" },
  { id: "cash", label: "Cash" },
  { id: "other", label: "Other", linkLabel: "Payment link (optional)" },
];

export function paymentMethodLabel(id?: string | null) {
  return PAYMENT_METHODS.find((m) => m.id === id)?.label ?? null;
}

export function payButtonLabel(id?: string | null) {
  return id === "stripe" ? "Pay securely by card" : "Pay online";
}

// Only allow real web links into emails and PDFs.
export function safeLink(url?: string | null) {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

// Finds the bits of payment instructions a client needs to copy (a phone number,
// an email, a @handle) so they can be shown as copyable chips instead of plain text.
const HANDLE_RE = /(\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b|[\w.+-]+@[\w-]+\.[\w.]+|(?<![\w.])@[\w.-]{2,})/g;

export type InstructionPart = { text: string; copy?: string };

export function splitPayHandles(text: string): InstructionPart[] {
  const parts: InstructionPart[] = [];
  let last = 0;
  for (const m of text.matchAll(HANDLE_RE)) {
    const i = m.index ?? 0;
    if (i > last) parts.push({ text: text.slice(last, i) });
    const raw = m[0];
    // Phone numbers copy as bare digits, which every bank app accepts.
    const copy = /^\(?\d/.test(raw) ? raw.replace(/\D/g, "") : raw;
    parts.push({ text: raw, copy });
    last = i + raw.length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}
