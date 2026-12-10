"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { ChevronDown, ChevronUp, Copy, ExternalLink, Lock, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase";
import { useWarnOnLeave } from "@/hooks/use-warn-on-leave";
import { FREE_CUSTOM_SECTIONS, FREE_GUIDE_LIMIT } from "@/lib/plan";
import { starterLabel } from "@/lib/guides/catalog";
import {
  FREE_PALETTES, ICON_IDS, ICON_LABELS, PALETTE_IDS, PALETTES, SCENE_IDS, SCENE_LABELS, SECTION_LABELS, TYPE_STYLES, TYPE_STYLE_LABELS,
  limitToFree,
  type ClientGuide, type GuideContent, type GuideItem, type GuideSectionHead, type IconId, type SceneId, type SectionKey, type TypeStyle,
} from "@/lib/guides/types";
import { GuideDocument } from "./guide-document";

export interface MyTemplate {
  id: string;
  label: string;
  sessionType: string;
  content: GuideContent;
  // true = a row in guide_templates the user can delete; false = built in for the site owner.
  saved: boolean;
}

export interface Starter {
  id: string;
  label: string;
  blurb: string;
  pro: boolean;
  // null when this is a Pro starter and the account isn't Pro (text never sent).
  content: GuideContent | null;
}

interface Props {
  userId: string;
  isPro: boolean;
  savedGuides: ClientGuide[];
  logoUrl: string | null;
  starters: Starter[];
  myTemplates: MyTemplate[];
}

interface Draft {
  id: string | null;
  title: string;
  sessionType: string;
  shareToken: string;
  content: GuideContent;
}

const ink = "var(--charcoal)";
const body = "var(--font-body)";
const inputStyle: CSSProperties = { fontFamily: body, color: ink, backgroundColor: "white", borderColor: "var(--border)" };
const labelStyle: CSSProperties = { fontFamily: body, color: ink, fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.14em", opacity: 0.45 };

export function GuideBuilder({ userId, isPro, savedGuides, logoUrl, starters, myTemplates }: Props) {
  const [guides, setGuides] = useState<ClientGuide[]>(savedGuides);
  const [templates, setTemplates] = useState<MyTemplate[]>(myTemplates);
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");

  useWarnOnLeave(dirty);

  function start(title: string, sessionType: string, content: GuideContent) {
    setDraft({ id: null, title, sessionType, shareToken: crypto.randomUUID(), content: structuredClone(content) });
    setDirty(true);
    setError("");
    setMobileView("edit");
    window.scrollTo({ top: 0 });
  }

  function startStarter(s: Starter) {
    if (!s.content) return;
    start(s.id === "custom" ? "New guide" : `${s.label} guide`, s.id, s.content);
  }

  async function saveAsTemplate() {
    if (!draft) return;
    const label = prompt("Name this template", draft.title)?.trim();
    if (!label) return;
    const supabase = createClient();
    const { data, error: err } = await supabase
      .from("guide_templates")
      .insert({ user_id: userId, label, session_type: draft.sessionType, content: draft.content })
      .select()
      .single();
    if (err || !data) { setError(friendly(err?.message)); return; }
    setTemplates((prev) => [...prev, { id: data.id, label, sessionType: draft.sessionType, content: structuredClone(draft.content), saved: true }]);
    setNotice(`Saved "${label}" to My templates.`);
    setTimeout(() => setNotice(""), 3000);
  }

  async function removeTemplate(t: MyTemplate) {
    if (!confirm(`Delete the template "${t.label}"? Guides you made from it stay as they are.`)) return;
    const supabase = createClient();
    const { error: err } = await supabase.from("guide_templates").delete().eq("id", t.id).eq("user_id", userId);
    if (err) { setError(err.message); return; }
    setTemplates((prev) => prev.filter((x) => x.id !== t.id));
  }

  function openGuide(g: ClientGuide) {
    setDraft({ id: g.id ?? null, title: g.title, sessionType: g.session_type, shareToken: g.share_token, content: structuredClone(g.content) });
    setDirty(false);
    setError("");
    setMobileView("edit");
    window.scrollTo({ top: 0 });
  }

  function close() {
    if (dirty && !confirm("Leave without saving your changes?")) return;
    setDraft(null);
    setDirty(false);
  }

  function update(fn: (c: GuideContent) => void) {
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
    if (!draft.title.trim()) { setError("Give this guide a name, just for you."); return; }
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
      ? supabase.from("client_guides").update(payload).eq("id", draft.id).eq("user_id", userId)
      : supabase.from("client_guides").insert(payload);
    const { data, error: err } = await query.select().single();
    setSaving(false);
    if (err || !data) { setError(friendly(err?.message)); return; }
    const saved = data as ClientGuide;
    setGuides((prev) => (draft.id ? prev.map((g) => (g.id === saved.id ? saved : g)) : [saved, ...prev]));
    setDraft((d) => (d ? { ...d, id: saved.id ?? null } : d));
    setDirty(false);
  }

  async function remove(g: ClientGuide) {
    if (!confirm(`Delete "${g.title}"? Anyone with the link won't be able to open it anymore.`)) return;
    const supabase = createClient();
    const { error: err } = await supabase.from("client_guides").delete().eq("id", g.id!).eq("user_id", userId);
    if (err) { setError(err.message); return; }
    setGuides((prev) => prev.filter((x) => x.id !== g.id));
  }

  const linkFor = (token: string) => `${typeof window !== "undefined" ? window.location.origin : ""}/g/${token}`;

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

  const atLimit = !isPro && guides.length >= FREE_GUIDE_LIMIT;

  // ---------- Library view ----------
  if (!draft) {
    return (
      <div className="flex flex-col gap-12 max-w-4xl">
        {error && <p className="text-sm" style={{ color: "var(--clay)", fontFamily: body }}>{error}</p>}

        {guides.length > 0 && (
          <section className="flex flex-col gap-4">
            <p style={labelStyle}>Your guides</p>
            <ul className="flex flex-col border-t" style={{ borderColor: "var(--border)" }}>
              {guides.map((g) => (
                <li key={g.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 border-b" style={{ borderColor: "var(--border)" }}>
                  <button onClick={() => openGuide(g)} className="flex-1 min-w-[200px] text-left">
                    <span className="block text-base" style={{ fontFamily: body, color: ink }}>{g.title}</span>
                    <span className="block text-xs opacity-45" style={{ fontFamily: body, color: ink }}>{starterLabel(g.session_type)}</span>
                  </button>
                  <div className="flex items-center gap-4 text-xs uppercase tracking-wider" style={{ fontFamily: body }}>
                    <button onClick={() => copyLink(g.share_token)} className="flex items-center gap-1.5 hover:opacity-70" style={{ color: "var(--clay)" }}>
                      <Copy className="w-3.5 h-3.5" /> {copied === g.share_token ? "Copied" : "Copy link"}
                    </button>
                    <a href={`/g/${g.share_token}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 opacity-50 hover:opacity-80" style={{ color: ink }}>
                      <ExternalLink className="w-3.5 h-3.5" /> View
                    </a>
                    <button onClick={() => openGuide(g)} className="opacity-50 hover:opacity-80" style={{ color: ink }}>Edit</button>
                    <button onClick={() => remove(g)} aria-label={`Delete ${g.title}`} className="opacity-30 hover:opacity-70" style={{ color: ink }}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p style={labelStyle}>My templates</p>
            <p className="text-sm opacity-50" style={{ fontFamily: body, color: ink, fontWeight: 300 }}>
              {isPro ? "Only you can see these. Open any guide and tap \u201cSave as template\u201d to add one." : "Save your favorite guides and start every new one from them."}
            </p>
          </div>
          {templates.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-4">
              {templates.map((t) => (
                <div key={t.id} className="pricing-card relative p-5 border flex flex-col gap-2" style={{ borderColor: "var(--clay)" }}>
                  <button onClick={() => start(t.label, t.sessionType, t.content)} className="text-left flex flex-col gap-2">
                    <span className="text-xl font-light italic" style={{ fontFamily: "var(--font-heading)", color: ink }}>{t.label}</span>
                    <span className="text-xs opacity-45" style={{ fontFamily: body, color: ink }}>{starterLabel(t.sessionType)}</span>
                    <span className="text-xs uppercase tracking-wider" style={{ fontFamily: body, color: "var(--clay)" }}>Use this →</span>
                  </button>
                  {t.saved && (
                    <button onClick={() => removeTemplate(t)} aria-label={`Delete template ${t.label}`} className="absolute top-4 right-4 opacity-30 hover:opacity-70" style={{ color: ink }}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          {!isPro && templates.length === 0 && <UpgradeNote>Saved templates are part of Pro.</UpgradeNote>}
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p style={labelStyle}>Start a new guide</p>
            {!isPro && (
              <p className="text-xs opacity-55" style={{ fontFamily: body, color: ink }}>
                {Math.min(guides.length, FREE_GUIDE_LIMIT)} of {FREE_GUIDE_LIMIT} free guides used
              </p>
            )}
          </div>
          {atLimit && <UpgradeNote>You&apos;ve used your {FREE_GUIDE_LIMIT} free guides. Go Pro for unlimited guides and the full library.</UpgradeNote>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {starters.map((s) => {
              const locked = !s.content;
              const card = (
                <>
                  <span className="flex items-center gap-2">
                    <span className="text-xl font-light italic" style={{ fontFamily: "var(--font-heading)", color: ink }}>{s.label}</span>
                    {s.pro && (
                      <span className="text-[10px] px-1.5 py-0.5 uppercase tracking-widest" style={{ backgroundColor: "var(--clay)", color: "var(--cream)", fontFamily: body }}>Pro</span>
                    )}
                  </span>
                  <span className="text-sm opacity-55 flex-1" style={{ fontFamily: body, color: ink, fontWeight: 300 }}>{s.blurb}</span>
                  <span className="flex items-center gap-1.5 text-xs uppercase tracking-wider" style={{ fontFamily: body, color: "var(--clay)" }}>
                    {locked ? <><Lock className="w-3 h-3" /> Unlock with Pro</> : "Start →"}
                  </span>
                </>
              );
              return locked ? (
                <a key={s.id} href="/studio/upgrade" className="pricing-card text-left p-5 border flex flex-col gap-2 opacity-75">{card}</a>
              ) : (
                <button key={s.id} onClick={() => startStarter(s)} disabled={atLimit} className="pricing-card text-left p-5 border flex flex-col gap-2 disabled:opacity-40 disabled:cursor-not-allowed">{card}</button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // ---------- Editor view ----------
  const c = draft.content;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button onClick={close} className="text-xs uppercase tracking-widest opacity-40 hover:opacity-70" style={{ color: ink, fontFamily: body }}>
          ← All guides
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
            {saving ? "Saving…" : dirty || !draft.id ? "Save guide" : "Saved"}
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

      <div className="lg:hidden flex border" style={{ borderColor: "var(--border)" }}>
        {(["edit", "preview"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setMobileView(v)}
            className="flex-1 py-2.5 text-xs uppercase tracking-wider"
            style={{ fontFamily: body, backgroundColor: mobileView === v ? ink : "transparent", color: mobileView === v ? "var(--cream)" : ink }}
          >
            {v === "edit" ? "Edit" : "Preview"}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_420px] gap-8 items-start">
        <div className={`flex flex-col gap-4 min-w-0 ${mobileView === "edit" ? "" : "hidden lg:flex"}`}>
          <Group title="The basics" defaultOpen>
            <Field label="Guide name (just for you)">
              <input value={draft.title} onChange={(e) => { setDraft({ ...draft, title: e.target.value }); setDirty(true); }} className="px-4 py-3 border outline-none text-sm" style={inputStyle} />
            </Field>
            <Field label="Your business name">
              <input value={c.businessName} onChange={(e) => update((x) => { x.businessName = e.target.value; })} className="px-4 py-3 border outline-none text-sm" style={inputStyle} />
            </Field>
            <Field label="Look">
              <div className="flex flex-wrap gap-2">
                {PALETTE_IDS.map((id) => {
                  const p = PALETTES[id];
                  const active = c.palette === id;
                  const locked = !isPro && !FREE_PALETTES.includes(id);
                  return (
                    <button
                      key={id}
                      onClick={() => (locked ? setError(`${p.label} is a Pro look. Upgrade to use it on your guides.`) : update((x) => { x.palette = id; }))}
                      title={locked ? "Pro look" : undefined}
                      className="flex items-center gap-2 px-3 py-2 border text-sm"
                      style={{ fontFamily: body, color: ink, borderColor: active ? ink : "var(--border)", borderWidth: active ? 2 : 1 }}
                    >
                      <span className="flex">
                        <span className="w-4 h-4 rounded-full border" style={{ backgroundColor: p.bg, borderColor: p.line }} />
                        <span className="w-4 h-4 rounded-full -ml-1.5" style={{ backgroundColor: p.accent }} />
                        <span className="w-4 h-4 rounded-full -ml-1.5" style={{ backgroundColor: p.fg }} />
                      </span>
                      {p.label}
                      {locked && <Lock className="w-3 h-3 opacity-50" aria-label="Pro" />}
                    </button>
                  );
                })}
              </div>
            </Field>
            <Field label="Brand color">
              <ProLock isPro={isPro} what="Brand color">
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={c.brandColor || PALETTES[c.palette].accent}
                    onChange={(e) => update((x) => { x.brandColor = e.target.value.toLowerCase(); })}
                    className="w-12 h-10 border cursor-pointer bg-white"
                    style={{ borderColor: "var(--border)" }}
                    aria-label="Brand color"
                  />
                  <span className="text-sm opacity-60" style={{ fontFamily: body, color: ink }}>
                    {c.brandColor ? c.brandColor : "Using the look's color"}
                  </span>
                  {c.brandColor && (
                    <button onClick={() => update((x) => { x.brandColor = ""; })} className="text-xs uppercase tracking-wider opacity-50 hover:opacity-80" style={{ fontFamily: body, color: ink }}>
                      Reset
                    </button>
                  )}
                </div>
              </ProLock>
            </Field>
            <Field label="Type style">
              <ProLock isPro={isPro} what="Type styles">
                <div className="flex flex-wrap gap-2">
                  {TYPE_STYLES.map((t) => (
                    <button
                      key={t}
                      onClick={() => update((x) => { x.typeStyle = t as TypeStyle; })}
                      className="px-3 py-2 border text-sm"
                      style={{
                        color: ink,
                        borderColor: c.typeStyle === t ? ink : "var(--border)",
                        borderWidth: c.typeStyle === t ? 2 : 1,
                        fontFamily: t === "modern" ? "var(--font-heading)" : t === "script" ? "var(--font-accent)" : t === "serif" ? "Georgia, serif" : body,
                        fontSize: t === "script" ? "1.05rem" : undefined,
                      }}
                    >
                      {TYPE_STYLE_LABELS[t]}
                    </button>
                  ))}
                </div>
              </ProLock>
            </Field>
          </Group>

          <Group title="Opening">
            <Field label="Cover photo">
              <ProLock isPro={isPro} what="Your own photos">
                <PhotoField userId={userId} value={c.coverPhoto} onChange={(url) => update((x) => { x.coverPhoto = url; })} wide />
              </ProLock>
            </Field>
            <Text label="Small line on top" value={c.hero.eyebrow} onChange={(v) => update((x) => { x.hero.eyebrow = v; })} />
            <Text label="Headline" value={c.hero.headline} onChange={(v) => update((x) => { x.hero.headline = v; })} />
            <Text label="Headline, second line" value={c.hero.headlineAccent} onChange={(v) => update((x) => { x.hero.headlineAccent = v; })} />
            <Text label="Intro" value={c.hero.intro} multiline onChange={(v) => update((x) => { x.hero.intro = v; })} />
          </Group>

          <Group title="Their jobs" show={c.jobs.show} onShow={(v) => update((x) => { x.jobs.show = v; })}>
            <HeadFields head={c.jobs.head} onChange={(h) => update((x) => { x.jobs.head = h; })} />
            <ItemList
              items={c.jobs.items}
              max={4}
              addLabel="Add a job"
              blank={() => ({ icon: "heart" as IconId, when: "", title: "", body: "" })}
              onChange={(items) => update((x) => { x.jobs.items = items; })}
              render={(it, set) => (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <select value={it.icon} onChange={(e) => set({ ...it, icon: e.target.value as IconId })} className="px-3 py-2 border text-sm bg-white" style={inputStyle} aria-label="Icon">
                      {ICON_IDS.map((i) => <option key={i} value={i}>{ICON_LABELS[i]}</option>)}
                    </select>
                    <input value={it.when} onChange={(e) => set({ ...it, when: e.target.value })} placeholder="When (e.g. Morning of)" className="px-3 py-2 border text-sm" style={inputStyle} />
                  </div>
                  <TitleBody item={it} onChange={(v) => set({ ...it, ...v })} />
                </>
              )}
            />
          </Group>

          <Group title="How the day goes" show={c.steps.show} onShow={(v) => update((x) => { x.steps.show = v; })}>
            <HeadFields head={c.steps.head} onChange={(h) => update((x) => { x.steps.head = h; })} />
            <ItemList
              items={c.steps.items}
              max={8}
              addLabel="Add a step"
              blank={() => ({ title: "", body: "", highlight: false })}
              onChange={(items) => update((x) => { x.steps.items = items; })}
              render={(it, set) => (
                <>
                  <TitleBody item={it} onChange={(v) => set({ ...it, ...v })} />
                  <label className="flex items-center gap-2 text-sm" style={{ fontFamily: body, color: ink }}>
                    <input type="checkbox" checked={it.highlight} onChange={(e) => set({ ...it, highlight: e.target.checked })} />
                    Highlight this step
                  </label>
                </>
              )}
            />
          </Group>

          <Group title="Picking a spot" show={c.spots.show} onShow={(v) => update((x) => { x.spots.show = v; })}>
            <HeadFields head={c.spots.head} onChange={(h) => update((x) => { x.spots.head = h; })} />
            <ItemList
              items={c.spots.items}
              max={8}
              addLabel="Add a setting"
              blank={() => ({ scene: "meadow" as SceneId, title: SCENE_LABELS.meadow, body: "", photo: "" })}
              onChange={(items) => update((x) => { x.spots.items = items; })}
              render={(it, set) => (
                <>
                  <select
                    value={it.scene}
                    onChange={(e) => {
                      const scene = e.target.value as SceneId;
                      // Keep a custom title; swap it only if it was the old scene's default name.
                      set({ ...it, scene, title: it.title === SCENE_LABELS[it.scene] ? SCENE_LABELS[scene] : it.title });
                    }}
                    className="px-3 py-2 border text-sm bg-white"
                    style={inputStyle}
                    aria-label="Setting"
                  >
                    {SCENE_IDS.map((s) => <option key={s} value={s}>{SCENE_LABELS[s]}</option>)}
                  </select>
                  {isPro && <PhotoField userId={userId} value={it.photo ?? ""} onChange={(url) => set({ ...it, photo: url })} label="Use my own photo" />}
                  <TitleBody item={it} onChange={(v) => set({ ...it, ...v })} />
                </>
              )}
            />
            <div className="flex flex-col gap-2 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
              <label className="flex items-center gap-2 text-sm" style={{ fontFamily: body, color: ink }}>
                <input type="checkbox" checked={c.spots.travel.show} onChange={(e) => update((x) => { x.spots.travel.show = e.target.checked; })} />
                Offer to send spots near where they&apos;re staying
              </label>
              {c.spots.travel.show && (
                <TitleBody item={c.spots.travel} onChange={(v) => update((x) => { x.spots.travel = { ...x.spots.travel, ...v }; })} />
              )}
            </div>
          </Group>

          <Group title="Tips" show={c.tips.show} onShow={(v) => update((x) => { x.tips.show = v; })}>
            <HeadFields head={c.tips.head} onChange={(h) => update((x) => { x.tips.head = h; })} />
            <label className="flex items-center gap-2 text-sm" style={{ fontFamily: body, color: ink }}>
              <input type="checkbox" checked={c.tips.standingDiagram} onChange={(e) => update((x) => { x.tips.standingDiagram = e.target.checked; })} />
              Show the &quot;where to stand&quot; drawing (proposals)
            </label>
            <PlainItems items={c.tips.items} max={8} addLabel="Add a tip" onChange={(items) => update((x) => { x.tips.items = items; })} />
          </Group>

          <Group title="Don't worry" show={c.calm.show} onShow={(v) => update((x) => { x.calm.show = v; })}>
            <HeadFields head={c.calm.head} onChange={(h) => update((x) => { x.calm.head = h; })} />
            <PlainItems items={c.calm.items} max={8} addLabel="Add one" onChange={(items) => update((x) => { x.calm.items = items; })} />
          </Group>

          <Group title="What to send you" show={c.checklist.show} onShow={(v) => update((x) => { x.checklist.show = v; })}>
            <HeadFields head={c.checklist.head} onChange={(h) => update((x) => { x.checklist.head = h; })} />
            <ItemList
              items={c.checklist.items}
              max={12}
              addLabel="Add an item"
              blank={() => ""}
              onChange={(items) => update((x) => { x.checklist.items = items; })}
              render={(it, set) => <input value={it} onChange={(e) => set(e.target.value)} className="px-3 py-2 border text-sm" style={inputStyle} aria-label="Checklist item" />}
            />
          </Group>

          <Group title="Your own sections">
            <p className="text-sm opacity-55" style={{ fontFamily: body, color: ink, fontWeight: 300 }}>
              Anything else they should know: what to bring, parking, a timeline, your story.
              {!isPro && ` Free guides include ${FREE_CUSTOM_SECTIONS}; Pro has unlimited.`}
            </p>
            {c.custom.map((sec, i) => (
              <div key={sec.id} className="flex flex-col gap-3 p-3 border" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between">
                  <span style={labelStyle}>Section {i + 1}</span>
                  <button
                    onClick={() => update((x) => { x.custom = x.custom.filter((cs) => cs.id !== sec.id); x.order = x.order.filter((k) => k !== `custom:${sec.id}`); })}
                    className="opacity-40 hover:opacity-80"
                    aria-label="Remove section"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <HeadFields head={sec.head} onChange={(h) => update((x) => { x.custom[i].head = h; })} />
                <Text label="A few sentences (optional)" value={sec.body} multiline onChange={(v) => update((x) => { x.custom[i].body = v; })} />
                <span style={labelStyle}>List (optional)</span>
                <ItemList
                  items={sec.items}
                  max={15}
                  addLabel="Add a line"
                  blank={() => ""}
                  onChange={(items) => update((x) => { x.custom[i].items = items; })}
                  render={(it, set) => <input value={it} onChange={(e) => set(e.target.value)} className="px-3 py-2 border text-sm" style={inputStyle} aria-label="List line" />}
                />
              </div>
            ))}
            {isPro || c.custom.length < FREE_CUSTOM_SECTIONS ? (
              <button
                onClick={() => update((x) => {
                  const id = crypto.randomUUID().slice(0, 8);
                  x.custom.push({ id, head: { eyebrow: "", title: "What to bring", intro: "" }, body: "", items: [] });
                  x.order.push(`custom:${id}`);
                })}
                className="self-start flex items-center gap-1.5 text-xs uppercase tracking-wider"
                style={{ fontFamily: body, color: "var(--clay)" }}
              >
                <Plus className="w-3.5 h-3.5" /> Add a section
              </button>
            ) : (
              <a href="/studio/upgrade" className="self-start flex items-center gap-1.5 text-xs uppercase tracking-wider opacity-60" style={{ fontFamily: body, color: ink }}>
                <Lock className="w-3 h-3" /> More sections with Pro
              </a>
            )}
          </Group>

          <Group title="Section order">
            <ProLock isPro={isPro} what="Section order">
              <ItemList
                items={c.order}
                max={c.order.length}
                addLabel=""
                blank={() => ""}
                onChange={(order) => update((x) => { x.order = order; })}
                removable={false}
                render={(key) => (
                  <span className="px-3 py-2 border text-sm bg-white" style={{ ...inputStyle, display: "block" }}>
                    {key.startsWith("custom:")
                      ? c.custom.find((cs) => `custom:${cs.id}` === key)?.head.title || "Your section"
                      : SECTION_LABELS[key as SectionKey]}
                  </span>
                )}
              />
            </ProLock>
          </Group>

          <Group title="Contact buttons">
            <p className="text-sm opacity-55" style={{ fontFamily: body, color: ink, fontWeight: 300 }}>
              Shown near the end so they can reach you in one tap. Leave any blank to hide it.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <Text label="Phone (for texts)" value={c.contact.phone} onChange={(v) => update((x) => { x.contact.phone = v; })} />
              <Text label="Email" value={c.contact.email} onChange={(v) => update((x) => { x.contact.email = v; })} />
              <Text label="Instagram handle" value={c.contact.instagram} onChange={(v) => update((x) => { x.contact.instagram = v.replace(/^@/, ""); })} />
              <Text label="Website" value={c.contact.website} onChange={(v) => update((x) => { x.contact.website = v; })} />
            </div>
          </Group>

          <Group title="Sign-off">
            <Text label="Signature" value={c.signoff.name} onChange={(v) => update((x) => { x.signoff.name = v; })} />
            <Text label="Last words" value={c.signoff.message} multiline onChange={(v) => update((x) => { x.signoff.message = v; })} />
          </Group>
        </div>

        <div className={`lg:sticky lg:top-6 min-w-0 ${mobileView === "preview" ? "" : "hidden lg:block"}`}>
          <p className="mb-2" style={labelStyle}>What your client sees</p>
          <div className="border overflow-hidden lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto" style={{ borderColor: "var(--border)" }}>
            <GuideDocument content={isPro ? c : limitToFree(c, FREE_CUSTOM_SECTIONS)} compact logoUrl={isPro ? logoUrl : null} showCredit={!isPro} />
          </div>
        </div>
      </div>
    </div>
  );
}

// Turn database refusals into plain words.
function friendly(message?: string) {
  if (!message) return "Couldn't save. Try again in a moment.";
  if (message.includes("free_plan_limit")) return `The free plan includes ${FREE_GUIDE_LIMIT} guides. Go Pro for unlimited, or delete one you no longer need.`;
  if (message.includes("pro_only")) return "Saved templates are part of Pro.";
  return message;
}

// Pro controls: shown to everyone, but usable only on Pro.
function ProLock({ isPro, what, children }: { isPro: boolean; what: string; children: ReactNode }) {
  if (isPro) return <>{children}</>;
  return (
    <div className="flex flex-col gap-2">
      <div className="pointer-events-none opacity-40" aria-hidden>{children}</div>
      <a href="/studio/upgrade" className="self-start flex items-center gap-1.5 text-xs uppercase tracking-wider" style={{ fontFamily: body, color: "var(--clay)" }}>
        <Lock className="w-3 h-3" /> {what} with Pro
      </a>
    </div>
  );
}

function PhotoField({ userId, value, onChange, label = "Upload a photo", wide = false }: {
  userId: string;
  value: string;
  onChange: (url: string) => void;
  label?: string;
  wide?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { setErr("Please choose an image."); return; }
    if (file.size > 8 * 1024 * 1024) { setErr("Please choose an image under 8 MB."); return; }
    setUploading(true);
    setErr("");
    const supabase = createClient();
    const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${userId}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("guide-photos").upload(path, file, { upsert: false });
    if (error) setErr(error.message);
    else onChange(supabase.storage.from("guide-photos").getPublicUrl(path).data.publicUrl);
    setUploading(false);
  }

  return (
    <div className="flex flex-col gap-2">
      {value && (
        // eslint-disable-next-line @next/next/no-img-element -- preview of the photographer's upload
        <img src={value} alt="" className={`${wide ? "w-full aspect-[16/10]" : "w-32 aspect-[5/3]"} object-cover border`} style={{ borderColor: "var(--border)" }} />
      )}
      <div className="flex items-center gap-4">
        <label className="text-xs uppercase tracking-wider cursor-pointer" style={{ fontFamily: body, color: "var(--clay)" }}>
          {uploading ? "Uploading…" : value ? "Replace photo" : label}
          <input type="file" accept="image/*" onChange={upload} className="sr-only" disabled={uploading} />
        </label>
        {value && (
          <button onClick={() => onChange("")} className="text-xs uppercase tracking-wider opacity-50 hover:opacity-80" style={{ fontFamily: body, color: ink }}>
            Remove
          </button>
        )}
      </div>
      {err && <p className="text-xs" style={{ color: "var(--clay)", fontFamily: body }}>{err}</p>}
    </div>
  );
}

function UpgradeNote({ children }: { children: ReactNode }) {
  return (
    <div className="p-4 border-l-2 flex flex-wrap items-center justify-between gap-3" style={{ borderColor: "var(--clay)", backgroundColor: "var(--sand)" }}>
      <p className="text-sm opacity-75" style={{ color: ink, fontFamily: body }}>{children}</p>
      <a href="/studio/upgrade" className="text-xs uppercase tracking-widest px-4 py-2" style={{ backgroundColor: "var(--clay)", color: "var(--cream)", fontFamily: body }}>Go Pro</a>
    </div>
  );
}

// ---------- small form pieces ----------

function Group({ title, children, show, onShow, defaultOpen = false }: { title: string; children: ReactNode; show?: boolean; onShow?: (v: boolean) => void; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const hidden = show === false;
  return (
    <div className="border bg-white" style={{ borderColor: "var(--border)" }}>
      <div className="flex items-center gap-3 px-4 py-3">
        <button onClick={() => setOpen(!open)} className="flex-1 flex items-center justify-between text-left" aria-expanded={open}>
          <span className="text-base" style={{ fontFamily: "var(--font-heading)", color: ink, opacity: hidden ? 0.4 : 1 }}>{title}</span>
          {open ? <ChevronUp className="w-4 h-4 opacity-40" /> : <ChevronDown className="w-4 h-4 opacity-40" />}
        </button>
        {onShow && (
          <label className="flex items-center gap-1.5 text-xs uppercase tracking-wider opacity-60" style={{ fontFamily: body, color: ink }}>
            <input type="checkbox" checked={!!show} onChange={(e) => onShow(e.target.checked)} />
            Show
          </label>
        )}
      </div>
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
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3} className="px-4 py-3 border outline-none text-sm resize-y" style={inputStyle} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className="px-4 py-3 border outline-none text-sm" style={inputStyle} />
      )}
    </Field>
  );
}

function HeadFields({ head, onChange }: { head: GuideSectionHead; onChange: (h: GuideSectionHead) => void }) {
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      <Text label="Small line" value={head.eyebrow} onChange={(v) => onChange({ ...head, eyebrow: v })} />
      <Text label="Section title" value={head.title} onChange={(v) => onChange({ ...head, title: v })} />
      <div className="sm:col-span-2">
        <Text label="Short intro (optional)" value={head.intro} onChange={(v) => onChange({ ...head, intro: v })} />
      </div>
    </div>
  );
}

function TitleBody({ item, onChange }: { item: GuideItem; onChange: (v: GuideItem) => void }) {
  return (
    <>
      <input value={item.title} onChange={(e) => onChange({ ...item, title: e.target.value })} placeholder="Title" className="px-3 py-2 border text-sm" style={inputStyle} aria-label="Title" />
      <textarea value={item.body} onChange={(e) => onChange({ ...item, body: e.target.value })} placeholder="A sentence or two" rows={2} className="px-3 py-2 border text-sm resize-y" style={inputStyle} aria-label="Text" />
    </>
  );
}

function PlainItems({ items, max, addLabel, onChange }: { items: GuideItem[]; max: number; addLabel: string; onChange: (items: GuideItem[]) => void }) {
  return (
    <ItemList
      items={items}
      max={max}
      addLabel={addLabel}
      blank={() => ({ title: "", body: "" })}
      onChange={onChange}
      render={(it, set) => <TitleBody item={it} onChange={set} />}
    />
  );
}

function ItemList<T>({ items, max, addLabel, blank, onChange, render, removable = true }: {
  items: T[];
  max: number;
  addLabel: string;
  blank: () => T;
  onChange: (items: T[]) => void;
  render: (item: T, set: (v: T) => void) => ReactNode;
  removable?: boolean;
}) {
  const move = (i: number, dir: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    onChange(next);
  };
  return (
    <div className="flex flex-col gap-3">
      {items.map((it, i) => (
        <div key={i} className="flex gap-2 items-start">
          <div className="flex flex-col gap-2 flex-1 min-w-0">{render(it, (v) => onChange(items.map((x, j) => (j === i ? v : x))))}</div>
          <div className="flex flex-col opacity-40">
            <button onClick={() => move(i, -1)} disabled={i === 0} className="p-1 hover:opacity-100 disabled:opacity-20" aria-label="Move up"><ChevronUp className="w-4 h-4" /></button>
            <button onClick={() => move(i, 1)} disabled={i === items.length - 1} className="p-1 hover:opacity-100 disabled:opacity-20" aria-label="Move down"><ChevronDown className="w-4 h-4" /></button>
            {removable && <button onClick={() => onChange(items.filter((_, j) => j !== i))} className="p-1 hover:opacity-100" aria-label="Remove"><X className="w-4 h-4" /></button>}
          </div>
        </div>
      ))}
      {addLabel && items.length < max && (
        <button onClick={() => onChange([...items, blank()])} className="self-start flex items-center gap-1.5 text-xs uppercase tracking-wider" style={{ fontFamily: body, color: "var(--clay)" }}>
          <Plus className="w-3.5 h-3.5" /> {addLabel}
        </button>
      )}
    </div>
  );
}
