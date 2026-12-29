// A questionnaire is a few sections of questions a client answers at /f/[token].
// Name and email are always asked first (the photographer needs them to write back),
// so they aren't part of `sections`.

export type FieldKind = "short" | "long" | "single" | "multi";

export const FIELD_KIND_LABELS: Record<FieldKind, string> = {
  short: "Short answer",
  long: "Longer answer",
  single: "Pick one",
  multi: "Pick any",
};

export interface QField {
  id: string;
  kind: FieldKind;
  label: string;
  hint: string;
  placeholder: string;
  // For "single" and "multi".
  options: string[];
  required: boolean;
  // Short answers only: already filled in for the client (a date, a venue). They can change it.
  prefill: string;
}

export interface QSection {
  id: string;
  title: string;
  lede: string;
  fields: QField[];
}

export interface QContent {
  businessName: string;
  eyebrow: string;
  heading: string;
  intro: string;
  // Short lines shown under the intro, e.g. "Saturday, October 16, 2027" and "The Baker Building · Portland".
  details: string[];
  askPhone: boolean;
  sections: QSection[];
  submitLabel: string;
  thanksHeading: string;
  thanksBody: string;
  signoff: string;
}

export interface Questionnaire {
  id?: string;
  user_id?: string;
  title: string;
  session_type: string;
  content: QContent;
  share_token: string;
  created_at?: string;
  updated_at?: string;
}

// One answered question, frozen with the wording the client saw.
export interface AnswerItem {
  section: string;
  label: string;
  value: string;
}

export interface QResponse {
  id: string;
  questionnaire_id: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  answers: AnswerItem[];
  created_at: string;
}

export const MAX_SECTIONS = 12;
export const MAX_FIELDS_PER_SECTION = 20;
export const MAX_OPTIONS = 16;

export function qid() {
  return Math.random().toString(36).slice(2, 10);
}

export function field(kind: FieldKind, label: string, extra: Partial<Omit<QField, "id" | "kind" | "label">> = {}): QField {
  return { id: qid(), kind, label, hint: "", placeholder: "", options: [], required: false, prefill: "", ...extra };
}

export function section(title: string, lede: string, fields: QField[]): QSection {
  return { id: qid(), title, lede, fields };
}

const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const KINDS: FieldKind[] = ["short", "long", "single", "multi"];

// Fill in anything missing, so older or hand-edited rows always render.
export function normalizeQuestionnaire(raw: unknown, fallback: QContent): QContent {
  const c = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const sections = Array.isArray(c.sections) ? c.sections : fallback.sections;
  return {
    businessName: str(c.businessName, fallback.businessName),
    eyebrow: str(c.eyebrow, fallback.eyebrow),
    heading: str(c.heading, fallback.heading),
    intro: str(c.intro, fallback.intro),
    details: Array.isArray(c.details) ? c.details.filter((d): d is string => typeof d === "string") : fallback.details,
    askPhone: typeof c.askPhone === "boolean" ? c.askPhone : fallback.askPhone,
    submitLabel: str(c.submitLabel, fallback.submitLabel) || "Send",
    thanksHeading: str(c.thanksHeading, fallback.thanksHeading),
    thanksBody: str(c.thanksBody, fallback.thanksBody),
    signoff: str(c.signoff, fallback.signoff),
    sections: (sections as unknown[]).slice(0, MAX_SECTIONS).map((s) => {
      const o = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
      const fields = Array.isArray(o.fields) ? o.fields : [];
      return {
        id: str(o.id) || qid(),
        title: str(o.title),
        lede: str(o.lede),
        fields: (fields as unknown[]).slice(0, MAX_FIELDS_PER_SECTION).map((f) => {
          const q = (f && typeof f === "object" ? f : {}) as Record<string, unknown>;
          const kind = KINDS.includes(q.kind as FieldKind) ? (q.kind as FieldKind) : "short";
          return {
            id: str(q.id) || qid(),
            kind,
            label: str(q.label),
            hint: str(q.hint),
            placeholder: str(q.placeholder),
            options: Array.isArray(q.options) ? q.options.filter((x): x is string => typeof x === "string").slice(0, MAX_OPTIONS) : [],
            required: q.required === true,
            prefill: str(q.prefill),
          };
        }),
      };
    }),
  };
}
