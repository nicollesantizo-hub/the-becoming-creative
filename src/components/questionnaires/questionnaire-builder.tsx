"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { ChevronDown, ChevronUp, Copy, ExternalLink, Lock, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase";
import { useWarnOnLeave } from "@/hooks/use-warn-on-leave";
import { FREE_QUESTIONNAIRE_LIMIT } from "@/lib/plan";
import { qStarterLabel } from "@/lib/questionnaires/starters";
import {
  FIELD_KIND_LABELS, MAX_FIELDS_PER_SECTION, MAX_OPTIONS, MAX_SECTIONS, field, section,
  type FieldKind, type QContent, type QField, type QResponse, type QSection, type Questionnaire,
} from "@/lib/questionnaires/types";
import { QuestionnaireForm } from "./questionnaire-form";

export interface QStarter {
  id: string;
  label: string;
  blurb: string;
  content: QContent;
}

export interface QTemplate {
  id: string;
  label: string;
  sessionType: string;
  content: QContent;
}

interface Props {
  userId: string;
  isPro: boolean;
  saved: Questionnaire[];
  responses: QResponse[];
  logoUrl: string | null;
  starters: QStarter[];
  myTemplates: QTemplate[];
}

interface Draft {
  id: string | null;
  title: string;
  sessionType: string;
  shareToken: string;
  content: QContent;
}

const ink = "var(--charcoal)";
const body = "var(--font-body)";
const inputStyle: CSSProperties = { fontFamily: body, color: ink, backgroundColor: "white", borderColor: "var(--border)" };
const labelStyle: CSSProperties = { fontFamily: body, color: ink, fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.14em", opacity: 0.45 };
const KINDS = Object.keys(FIELD_KIND_LABELS) as FieldKind[];

export function QuestionnaireBuilder({ userId, isPro, saved, responses: initialResponses, logoUrl, starters, myTemplates }: Props) {
  const [list, setList] = useState<Questionnaire[]>(saved);
  const [responses, setResponses] = useState<QResponse[]>(initialResponses);
  const [templates, setTemplates] = useState<QTemplate[]>(myTemplates);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [view, setView] = useState<"edit" | "preview" | "answers">("edit");

  useWarnOnLeave(dirty);

  const answersFor = (id?: string | null) => responses.filter((r) => r.questionnaire_id === id);

  function start(title: string, sessionType: string, content: QContent) {
    setDraft({ id: null, title, sessionType, shareToken: crypto.randomUUID(), content: structuredClone(content) });
    setDirty(true);
    setError("");
    setView("edit");
    window.scrollTo({ top: 0 });
  }

  function open(q: Questionnaire, showAnswers = false) {
    setDraft({ id: q.id ?? null, title: q.title, sessionType: q.session_type, shareToken: q.share_token, content: structuredClone(q.content) });
    setDirty(false);
    setError("");
    setView(showAnswers ? "answers" : "edit");
    window.scrollTo({ top: 0 });
  }

  function close() {
    if (dirty && !confirm("Leave without saving your changes?")) return;
    setDraft(null);
    setDirty(false);
  }

  function update(fn: (c: QContent) => void) {
    setDraft((d) => {
      if (!d) return d;
      const content = structuredClone(d.content);
      fn(content);
      return { ...d, content };
    });
    setDirty(true);
  }

  async function save() {
    if (!draft) return;
    if (!draft.title.trim()) { setError("Give this questionnaire a name, just for you."); return; }
    setSaving(true);
    setError("");
    const supabase = createClient();
    const payload = {
      user_id: userId,
      title: draft.title.trim(),
      session_type: draft.sessionType,
      content: draft.content,
      share_token: draft.shareToken,
      updated_at: new Date().toISOString(),
    };
    const query = draft.id
      ? supabase.from("questionnaires").update(payload).eq("id", draft.id).eq("user_id", userId)
      : supabase.from("questionnaires").insert(payload);
    const { data, error: err } = await query.select().single();
    setSaving(false);
    if (err || !data) { setError(friendly(err?.message)); return; }
    const row = { ...(data as Questionnaire), content: draft.content };
    setList((prev) => (draft.id ? prev.map((q) => (q.id === row.id ? row : q)) : [row, ...prev]));
    setDraft((d) => (d ? { ...d, id: row.id ?? null } : d));
    setDirty(false);
  }

  async function remove(q: Questionnaire) {
    const n = answersFor(q.id).length;
    const extra = n ? ` Its ${n} answer${n === 1 ? "" : "s"} will be deleted too.` : "";
    if (!confirm(`Delete "${q.title}"? Anyone with the link won't be able to open it anymore.${extra}`)) return;
    const supabase = createClient();
    const { error: err } = await supabase.from("questionnaires").delete().eq("id", q.id!).eq("user_id", userId);
    if (err) { setError(err.message); return; }
    setList((prev) => prev.filter((x) => x.id !== q.id));
    setResponses((prev) => prev.filter((r) => r.questionnaire_id !== q.id));
  }

  async function removeResponse(r: QResponse) {
    if (!confirm(`Delete ${r.client_name || "this"}'s answers?`)) return;
    const supabase = createClient();
    const { error: err } = await supabase.from("questionnaire_responses").delete().eq("id", r.id).eq("user_id", userId);
    if (err) { setError(err.message); return; }
    setResponses((prev) => prev.filter((x) => x.id !== r.id));
  }

  async function saveAsTemplate() {
    if (!draft) return;
    const label = prompt("Name this template", draft.title)?.trim();
    if (!label) return;
    const supabase = createClient();
    const { data, error: err } = await supabase
      .from("questionnaire_templates")
      .insert({ user_id: userId, label, session_type: draft.sessionType, content: draft.content })
      .select()
      .single();
    if (err || !data) { setError(friendly(err?.message)); return; }
    setTemplates((prev) => [{ id: data.id, label, sessionType: draft.sessionType, content: structuredClone(draft.content) }, ...prev]);
    setNotice(`Saved "${label}" to My templates.`);
    setTimeout(() => setNotice(""), 3000);
  }

  async function removeTemplate(t: QTemplate) {
    if (!confirm(`Delete the template "${t.label}"? Questionnaires you made from it stay as they are.`)) return;
    const supabase = createClient();
    const { error: err } = await supabase.from("questionnaire_templates").delete().eq("id", t.id).eq("user_id", userId);
    if (err) { setError(err.message); return; }
    setTemplates((prev) => prev.filter((x) => x.id !== t.id));
  }

  const linkFor = (token: string) => `${typeof window !== "undefined" ? window.location.origin : ""}/f/${token}`;

  async function copyLink(token: string) {
    const url = linkFor(token);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(token);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      prompt("Copy this link:", url);
    }
  }

  const atLimit = !isPro && list.length >= FREE_QUESTIONNAIRE_LIMIT;

  // ---------- Library ----------
  if (!draft) {
    return (
      <div className="flex flex-col gap-12 max-w-4xl">
        {error && <p className="text-sm" style={{ color: "var(--clay)", fontFamily: body }}>{error}</p>}

        {list.length > 0 && (
          <section className="flex flex-col gap-4">
            <p style={labelStyle}>Your questionnaires</p>
            <ul className="flex flex-col border-t" style={{ borderColor: "var(--border)" }}>
              {list.map((q) => {
                const n = answersFor(q.id).length;
                return (
                  <li key={q.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 border-b" style={{ borderColor: "var(--border)" }}>
                    <button onClick={() => open(q)} className="flex-1 min-w-[200px] text-left">
                      <span className="block text-base" style={{ fontFamily: body, color: ink }}>{q.title}</span>
                      <span className="block text-xs opacity-45" style={{ fontFamily: body, color: ink }}>{qStarterLabel(q.session_type)}</span>
                    </button>
                    <div className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-wider" style={{ fontFamily: body }}>
                      <button onClick={() => open(q, true)} className="hover:opacity-70" style={{ color: n ? "var(--clay)" : ink, opacity: n ? 1 : 0.45 }}>
                        {n ? `${n} answer${n === 1 ? "" : "s"}` : "No answers yet"}
                      </button>
                      <button onClick={() => copyLink(q.share_token)} className="flex items-center gap-1.5 hover:opacity-70" style={{ color: "var(--clay)" }}>
                        <Copy className="w-3.5 h-3.5" /> {copied === q.share_token ? "Copied" : "Copy link"}
                      </button>
                      <a href={`/f/${q.share_token}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 opacity-50 hover:opacity-80" style={{ color: ink }}>
                        <ExternalLink className="w-3.5 h-3.5" /> View
                      </a>
                      <button onClick={() => open(q)} className="opacity-50 hover:opacity-80" style={{ color: ink }}>Edit</button>
                      <button onClick={() => remove(q)} aria-label={`Delete ${q.title}`} className="opacity-30 hover:opacity-70" style={{ color: ink }}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p style={labelStyle}>My templates</p>
            <p className="text-sm opacity-50" style={{ fontFamily: body, color: ink, fontWeight: 300 }}>
              {isPro ? "Only you can see these. Open any questionnaire and tap \u201cSave as template\u201d to add one." : "Save your favorite questionnaires and start every new one from them."}
            </p>
          </div>
          {templates.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-4">
              {templates.map((t) => (
                <div key={t.id} className="pricing-card relative p-5 border flex flex-col gap-2" style={{ borderColor: "var(--clay)" }}>
                  <button onClick={() => start(t.label, t.sessionType, t.content)} disabled={atLimit} className="text-left flex flex-col gap-2 disabled:opacity-40">
                    <span className="text-xl font-light italic" style={{ fontFamily: "var(--font-heading)", color: ink }}>{t.label}</span>
                    <span className="text-xs opacity-45" style={{ fontFamily: body, color: ink }}>{qStarterLabel(t.sessionType)}</span>
                    <span className="text-xs uppercase tracking-wider" style={{ fontFamily: body, color: "var(--clay)" }}>Use this →</span>
                  </button>
                  <button onClick={() => removeTemplate(t)} aria-label={`Delete template ${t.label}`} className="absolute top-4 right-4 opacity-30 hover:opacity-70" style={{ color: ink }}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {!isPro && templates.length === 0 && <UpgradeNote>Saved templates are part of Pro.</UpgradeNote>}
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p style={labelStyle}>Start from a session</p>
            {!isPro && (
              <p className="text-xs opacity-55" style={{ fontFamily: body, color: ink }}>
                {Math.min(list.length, FREE_QUESTIONNAIRE_LIMIT)} of {FREE_QUESTIONNAIRE_LIMIT} free questionnaires used
              </p>
            )}
          </div>
          {atLimit && <UpgradeNote>You&apos;ve used your {FREE_QUESTIONNAIRE_LIMIT} free questionnaires. Go Pro for unlimited, or reuse one you have: each link can collect as many answers as you like.</UpgradeNote>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {starters.map((s) => (
              <button
                key={s.id}
                onClick={() => start(s.id === "custom" ? "New questionnaire" : `${s.label} questionnaire`, s.id, s.content)}
                disabled={atLimit}
                className="pricing-card text-left p-5 border flex flex-col gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="text-xl font-light italic" style={{ fontFamily: "var(--font-heading)", color: ink }}>{s.label}</span>
                <span className="text-sm opacity-55 flex-1" style={{ fontFamily: body, color: ink, fontWeight: 300 }}>{s.blurb}</span>
                <span className="text-xs uppercase tracking-wider" style={{ fontFamily: body, color: "var(--clay)" }}>Start →</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ---------- Editor ----------
  const c = draft.content;
  const draftAnswers = answersFor(draft.id);
  const setSection = (i: number, fn: (s: QSection) => void) => update((x) => { fn(x.sections[i]); });
  const moveSection = (i: number, dir: -1 | 1) => update((x) => { [x.sections[i], x.sections[i + dir]] = [x.sections[i + dir], x.sections[i]]; });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button onClick={close} className="text-xs uppercase tracking-widest opacity-40 hover:opacity-70" style={{ color: ink, fontFamily: body }}>
          ← All questionnaires
        </button>
        <div className="flex flex-wrap items-center gap-3">
          {isPro ? (
            <button onClick={saveAsTemplate} className="text-xs uppercase tracking-wider px-4 py-3 border" style={{ color: ink, fontFamily: body, borderColor: "var(--border)" }}>
              Save as template
            </button>
          ) : (
            <a href="/studio/upgrade" className="flex items-center gap-1.5 text-xs uppercase tracking-wider px-4 py-3 border opacity-60" style={{ color: ink, fontFamily: body, borderColor: "var(--border)" }}>
              <Lock className="w-3 h-3" /> Save as template · Pro
            </a>
          )}
          {draft.id && !dirty && (
            <button onClick={() => copyLink(draft.shareToken)} className="flex items-center gap-1.5 text-xs uppercase tracking-wider px-4 py-3 border" style={{ color: ink, fontFamily: body, borderColor: "var(--border)" }}>
              <Copy className="w-3.5 h-3.5" /> {copied === draft.shareToken ? "Copied" : "Copy client link"}
            </button>
          )}
          <button
            onClick={save}
            disabled={saving || (!dirty && !!draft.id)}
            className="text-xs uppercase tracking-widest px-6 py-3 disabled:opacity-40"
            style={{ backgroundColor: "var(--clay)", color: "var(--cream)", fontFamily: body, letterSpacing: "0.15em" }}
          >
            {saving ? "Saving…" : dirty || !draft.id ? "Save questionnaire" : "Saved"}
          </button>
        </div>
      </div>
      {error && <p className="text-sm" style={{ color: "var(--clay)", fontFamily: body }}>{error}</p>}
      {notice && <p className="text-sm opacity-70" style={{ color: ink, fontFamily: body }}>{notice}</p>}
      {draft.id && !dirty && (
        <p className="text-sm opacity-60" style={{ fontFamily: body, color: ink }}>
          Your client link: <span className="select-all break-all">{linkFor(draft.shareToken)}</span>
        </p>
      )}

      <div className="flex border max-w-md" style={{ borderColor: "var(--border)" }}>
        {(["edit", "preview", "answers"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            className={`flex-1 py-2.5 text-xs uppercase tracking-wider ${v === "preview" ? "lg:hidden" : ""}`}
            style={{ fontFamily: body, backgroundColor: view === v ? ink : "transparent", color: view === v ? "var(--cream)" : ink }}
          >
            {v === "edit" ? "Edit" : v === "preview" ? "Preview" : `Answers${draftAnswers.length ? ` (${draftAnswers.length})` : ""}`}
          </button>
        ))}
      </div>

      {view === "answers" ? (
        <Answers list={draftAnswers} saved={!!draft.id} onDelete={removeResponse} />
      ) : (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_460px] gap-8 items-start">
          <div className={`flex flex-col gap-4 min-w-0 ${view === "edit" ? "" : "hidden lg:flex"}`}>
            <Group title="The basics" defaultOpen>
              <Text label="Questionnaire name (just for you)" value={draft.title} onChange={(v) => { setDraft({ ...draft, title: v }); setDirty(true); }} />
              <Text label="Your business name" value={c.businessName} onChange={(v) => update((x) => { x.businessName = v; })} />
              <label className="flex items-center gap-2 text-sm" style={{ fontFamily: body, color: ink }}>
                <input type="checkbox" checked={c.askPhone} onChange={(e) => update((x) => { x.askPhone = e.target.checked; })} />
                Ask for a phone number too
              </label>
              <p className="text-xs opacity-50" style={{ fontFamily: body, color: ink }}>Name and email are always asked first, so you can write back.</p>
            </Group>

            <Group title="Opening" defaultOpen>
              <Text label="Small line" value={c.eyebrow} onChange={(v) => update((x) => { x.eyebrow = v; })} />
              <Text label="Heading" value={c.heading} onChange={(v) => update((x) => { x.heading = v; })} />
              <Text label="A few words to start" value={c.intro} onChange={(v) => update((x) => { x.intro = v; })} multiline />
              <Field label="Details under the opening (optional)">
                <p className="text-xs opacity-50 -mt-0.5" style={{ fontFamily: body, color: ink }}>One per line, like the date and the venue.</p>
                <textarea
                  value={c.details.join("\n")}
                  onChange={(e) => update((x) => { x.details = e.target.value.split("\n").slice(0, 4); })}
                  rows={2}
                  placeholder={"Saturday, June 12\nThe venue · City"}
                  className="px-4 py-3 border outline-none text-sm resize-y"
                  style={inputStyle}
                />
              </Field>
            </Group>

            {c.sections.map((s, i) => (
              <Group key={s.id} title={s.title || `Section ${i + 1}`}>
                <div className="flex justify-end gap-1 -mt-2 opacity-50">
                  <IconBtn label="Move section up" disabled={i === 0} onClick={() => moveSection(i, -1)}><ChevronUp className="w-4 h-4" /></IconBtn>
                  <IconBtn label="Move section down" disabled={i === c.sections.length - 1} onClick={() => moveSection(i, 1)}><ChevronDown className="w-4 h-4" /></IconBtn>
                  <IconBtn label="Delete section" onClick={() => { if (confirm(`Delete the "${s.title || "untitled"}" section and its questions?`)) update((x) => { x.sections.splice(i, 1); }); }}><Trash2 className="w-4 h-4" /></IconBtn>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Text label="Section title" value={s.title} onChange={(v) => setSection(i, (x) => { x.title = v; })} />
                  <Text label="A soft line under it (optional)" value={s.lede} onChange={(v) => setSection(i, (x) => { x.lede = v; })} />
                </div>
                <div className="flex flex-col gap-3">
                  {s.fields.map((f, j) => (
                    <QuestionEditor
                      key={f.id}
                      f={f}
                      first={j === 0}
                      last={j === s.fields.length - 1}
                      onChange={(nf) => setSection(i, (x) => { x.fields[j] = nf; })}
                      onMove={(dir) => setSection(i, (x) => { [x.fields[j], x.fields[j + dir]] = [x.fields[j + dir], x.fields[j]]; })}
                      onRemove={() => setSection(i, (x) => { x.fields.splice(j, 1); })}
                    />
                  ))}
                </div>
                {s.fields.length < MAX_FIELDS_PER_SECTION && (
                  <button onClick={() => setSection(i, (x) => { x.fields.push(field("short", "")); })} className="self-start flex items-center gap-1.5 text-xs uppercase tracking-wider" style={{ fontFamily: body, color: "var(--clay)" }}>
                    <Plus className="w-3.5 h-3.5" /> Add a question
                  </button>
                )}
              </Group>
            ))}
            {c.sections.length < MAX_SECTIONS && (
              <button onClick={() => update((x) => { x.sections.push(section("", "", [field("short", "")])); })} className="self-start flex items-center gap-1.5 text-xs uppercase tracking-wider px-1" style={{ fontFamily: body, color: "var(--clay)" }}>
                <Plus className="w-3.5 h-3.5" /> Add a section
              </button>
            )}

            <Group title="After they send it">
              <Text label="Button text" value={c.submitLabel} onChange={(v) => update((x) => { x.submitLabel = v; })} />
              <Text label="Thank-you heading" value={c.thanksHeading} onChange={(v) => update((x) => { x.thanksHeading = v; })} />
              <Text label="Thank-you note" value={c.thanksBody} onChange={(v) => update((x) => { x.thanksBody = v; })} multiline />
              <Text label="Signed" value={c.signoff} onChange={(v) => update((x) => { x.signoff = v; })} />
            </Group>
          </div>

          <div className={`lg:sticky lg:top-6 border overflow-hidden ${view === "preview" ? "" : "hidden lg:block"}`} style={{ borderColor: "var(--border)" }}>
            <p className="px-4 py-2 border-b text-[10px] uppercase tracking-widest opacity-50" style={{ fontFamily: body, color: ink, borderColor: "var(--border)" }}>
              What your client sees
            </p>
            <div className="lg:max-h-[78vh] overflow-y-auto">
              <QuestionnaireForm
                key={c.sections.flatMap((s) => s.fields.map((f) => f.prefill)).join("|")}
                content={c}
                preview
                logoUrl={logoUrl}
                showCredit={!isPro}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function QuestionEditor({ f, first, last, onChange, onMove, onRemove }: {
  f: QField; first: boolean; last: boolean; onChange: (f: QField) => void; onMove: (dir: -1 | 1) => void; onRemove: () => void;
}) {
  const choice = f.kind === "single" || f.kind === "multi";
  return (
    <div className="border p-3 flex gap-2 items-start" style={{ borderColor: "var(--border)", backgroundColor: "#fcfcfb" }}>
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <input value={f.label} onChange={(e) => onChange({ ...f, label: e.target.value })} placeholder="Your question" aria-label="Question" className="flex-1 min-w-[180px] px-3 py-2 border text-sm" style={inputStyle} />
          <select value={f.kind} onChange={(e) => onChange({ ...f, kind: e.target.value as FieldKind })} aria-label="Answer type" className="px-2 py-2 border text-sm" style={inputStyle}>
            {KINDS.map((k) => <option key={k} value={k}>{FIELD_KIND_LABELS[k]}</option>)}
          </select>
        </div>
        <input value={f.hint} onChange={(e) => onChange({ ...f, hint: e.target.value })} placeholder="A gentle note under the question (optional)" aria-label="Note" className="px-3 py-2 border text-sm" style={inputStyle} />
        {choice ? (
          <textarea
            value={f.options.join("\n")}
            onChange={(e) => onChange({ ...f, options: e.target.value.split("\n").slice(0, MAX_OPTIONS) })}
            rows={Math.min(Math.max(f.options.length, 3), 8)}
            placeholder={"One choice per line"}
            aria-label="Choices, one per line"
            className="px-3 py-2 border text-sm resize-y"
            style={inputStyle}
          />
        ) : (
          <div className="flex flex-wrap gap-2">
            <input value={f.placeholder} onChange={(e) => onChange({ ...f, placeholder: e.target.value })} placeholder="Faint example text (optional)" aria-label="Example text" className="flex-1 min-w-[160px] px-3 py-2 border text-sm" style={inputStyle} />
            {f.kind === "short" && (
              <input value={f.prefill} onChange={(e) => onChange({ ...f, prefill: e.target.value })} placeholder="Already filled in (optional)" aria-label="Filled in for them" className="flex-1 min-w-[160px] px-3 py-2 border text-sm" style={inputStyle} />
            )}
          </div>
        )}
        <label className="flex items-center gap-2 text-xs opacity-60" style={{ fontFamily: body, color: ink }}>
          <input type="checkbox" checked={f.required} onChange={(e) => onChange({ ...f, required: e.target.checked })} />
          Required
        </label>
      </div>
      <div className="flex flex-col opacity-40">
        <IconBtn label="Move up" disabled={first} onClick={() => onMove(-1)}><ChevronUp className="w-4 h-4" /></IconBtn>
        <IconBtn label="Move down" disabled={last} onClick={() => onMove(1)}><ChevronDown className="w-4 h-4" /></IconBtn>
        <IconBtn label="Remove question" onClick={onRemove}><X className="w-4 h-4" /></IconBtn>
      </div>
    </div>
  );
}

function Answers({ list, saved, onDelete }: { list: QResponse[]; saved: boolean; onDelete: (r: QResponse) => void }) {
  const [openId, setOpenId] = useState<string | null>(list[0]?.id ?? null);
  if (!saved) return <p className="text-sm opacity-55" style={{ fontFamily: body, color: ink }}>Save this questionnaire, send the link, and answers will show up here.</p>;
  if (list.length === 0) return <p className="text-sm opacity-55" style={{ fontFamily: body, color: ink }}>No answers yet. When someone sends theirs, it shows up here and in your inbox.</p>;
  return (
    <ul className="flex flex-col border-t max-w-3xl" style={{ borderColor: "var(--border)" }}>
      {list.map((r) => {
        const isOpen = openId === r.id;
        return (
          <li key={r.id} className="border-b" style={{ borderColor: "var(--border)" }}>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1 py-4">
              <button onClick={() => setOpenId(isOpen ? null : r.id)} className="flex-1 min-w-[200px] text-left" aria-expanded={isOpen}>
                <span className="block text-base" style={{ fontFamily: body, color: ink }}>{r.client_name}</span>
                <span className="block text-xs opacity-45" style={{ fontFamily: body, color: ink }}>
                  {new Date(r.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </button>
              <div className="flex items-center gap-4 text-xs uppercase tracking-wider" style={{ fontFamily: body }}>
                <a href={`mailto:${r.client_email}`} className="hover:opacity-70" style={{ color: "var(--clay)" }}>Write back</a>
                <button onClick={() => onDelete(r)} aria-label={`Delete ${r.client_name}'s answers`} className="opacity-30 hover:opacity-70" style={{ color: ink }}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            {isOpen && (
              <div className="pb-6 flex flex-col gap-4" style={{ fontFamily: body, color: ink }}>
                <p className="text-sm opacity-70">{r.client_email}{r.client_phone ? ` · ${r.client_phone}` : ""}</p>
                {r.answers.filter((a) => a.value).map((a, i) => (
                  <div key={i} className="flex flex-col gap-1">
                    <span style={labelStyle}>{a.label}</span>
                    <span className="text-sm leading-relaxed whitespace-pre-line">{a.value}</span>
                  </div>
                ))}
                {r.answers.every((a) => !a.value) && <p className="text-sm opacity-50">Only their name and email.</p>}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// Turn database refusals into plain words.
function friendly(message?: string) {
  if (!message) return "Couldn't save. Try again in a moment.";
  if (message.includes("free_plan_limit")) return `The free plan includes ${FREE_QUESTIONNAIRE_LIMIT} questionnaires. Go Pro for unlimited, or delete one you no longer need.`;
  if (message.includes("pro_only")) return "Saved templates are part of Pro.";
  return message;
}

function UpgradeNote({ children }: { children: ReactNode }) {
  return (
    <div className="p-4 border-l-2 flex flex-wrap items-center justify-between gap-3" style={{ borderColor: "var(--clay)", backgroundColor: "var(--sand)" }}>
      <p className="text-sm opacity-75" style={{ color: ink, fontFamily: body }}>{children}</p>
      <a href="/studio/upgrade" className="text-xs uppercase tracking-widest px-4 py-2" style={{ backgroundColor: "var(--clay)", color: "var(--cream)", fontFamily: body }}>Go Pro</a>
    </div>
  );
}

function Group({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border bg-white" style={{ borderColor: "var(--border)" }}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between text-left px-4 py-3" aria-expanded={open}>
        <span className="text-base" style={{ fontFamily: "var(--font-heading)", color: ink }}>{title}</span>
        {open ? <ChevronUp className="w-4 h-4 opacity-40" /> : <ChevronDown className="w-4 h-4 opacity-40" />}
      </button>
      {open && <div className="flex flex-col gap-4 px-4 pb-5">{children}</div>}
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span style={labelStyle}>{label}</span>
      {children}
    </div>
  );
}

function Text({ label, value, onChange, multiline }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean }) {
  return (
    <Field label={label}>
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={4} className="px-4 py-3 border outline-none text-sm resize-y" style={inputStyle} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className="px-4 py-3 border outline-none text-sm" style={inputStyle} />
      )}
    </Field>
  );
}

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label} title={label} className="p-1 hover:opacity-100 disabled:opacity-20">
      {children}
    </button>
  );
}
