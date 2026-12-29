"use client";

import { useState, type CSSProperties } from "react";
import type { QContent, QField } from "@/lib/questionnaires/types";

// The page a client fills in. Also used as the live preview in the builder (preview = true:
// nothing is sent). Warm linen look: cream paper, brown ink, a soft gold accent.

const C = { bg: "#faf8f4", ink: "#3d2f1f", muted: "#8a7560", gold: "#b39468", line: "#d8cfc4", soft: "#f3ede4", edge: "#e8e0d4" };
const serif = "var(--font-guide-serif), Georgia, serif";
const sans = "var(--font-body), system-ui, sans-serif";

const labelStyle: CSSProperties = { display: "block", fontFamily: sans, fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.2em", color: C.gold, marginBottom: 10 };
const hintStyle: CSSProperties = { fontFamily: serif, fontStyle: "italic", color: C.muted, fontSize: "1.02rem", lineHeight: 1.6, margin: "-4px 0 10px" };
const lineInput: CSSProperties = { width: "100%", background: "transparent", border: 0, borderBottom: `1px solid ${C.line}`, padding: "8px 0", color: C.ink, fontFamily: sans, fontSize: "0.95rem", fontWeight: 300, borderRadius: 0, outline: "none" };

type Values = Record<string, string | string[]>;

interface Props {
  content: QContent;
  token?: string;
  preview?: boolean;
  logoUrl?: string | null;
  showCredit?: boolean;
}

function initialValues(content: QContent): Values {
  const v: Values = {};
  for (const s of content.sections) for (const f of s.fields) if (f.kind === "short" && f.prefill) v[f.id] = f.prefill;
  return v;
}

export function QuestionnaireForm({ content, token, preview = false, logoUrl = null, showCredit = false }: Props) {
  const [values, setValues] = useState<Values>(() => initialValues(content));
  const [contact, setContact] = useState({ name: "", email: "", phone: "", website: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  const set = (id: string, v: string | string[]) => setValues((prev) => ({ ...prev, [id]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (preview || !token) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/questionnaires/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, ...contact, answers: values }),
      });
      if (!res.ok) throw new Error();
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("error");
    }
  }

  const brand = content.businessName.trim();

  return (
    <div style={{ background: C.bg, color: C.ink, minHeight: preview ? undefined : "100vh", fontFamily: sans, fontWeight: 300 }}>
      <div style={{ maxWidth: 680, margin: "0 auto", padding: preview ? "36px 22px 56px" : "56px 28px 96px" }}>
        <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: preview ? 44 : 72 }}>
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- photographer's uploaded logo
            <img src={logoUrl} alt={brand || "Logo"} style={{ maxHeight: 36, maxWidth: 160, objectFit: "contain" }} />
          ) : (
            <span style={{ fontFamily: serif, fontSize: "1.3rem", letterSpacing: "0.04em" }}>{brand}</span>
          )}
        </nav>

        {status === "done" ? (
          <div style={{ textAlign: "center", padding: "64px 0" }}>
            <p style={{ ...labelStyle, letterSpacing: "0.3em" }}>Received</p>
            <p style={{ fontFamily: serif, fontStyle: "italic", fontSize: "2rem", lineHeight: 1.35, marginBottom: 22 }}>{content.thanksHeading}</p>
            <p style={{ color: C.muted, fontSize: "0.95rem", lineHeight: 2, whiteSpace: "pre-line" }}>{content.thanksBody}</p>
            {content.signoff && <p style={{ marginTop: 34, fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.3em", color: "#c4b8a8" }}>— {content.signoff}</p>}
          </div>
        ) : (
          <>
            {content.eyebrow && <p style={{ ...labelStyle, letterSpacing: "0.3em", marginBottom: 22 }}>{content.eyebrow}</p>}
            <h1 style={{ fontFamily: serif, fontStyle: "italic", fontWeight: 400, fontSize: "clamp(2.2rem,6vw,3.2rem)", lineHeight: 1.15, marginBottom: 26 }}>{content.heading}</h1>
            {content.intro && <p style={{ color: C.muted, fontSize: "0.95rem", lineHeight: 2, whiteSpace: "pre-line" }}>{content.intro}</p>}
            {content.details.some((d) => d.trim()) && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 28px", borderTop: `1px solid ${C.edge}`, borderBottom: `1px solid ${C.edge}`, padding: "18px 0", margin: "36px 0 0", fontSize: "0.8rem", letterSpacing: "0.06em", fontWeight: 500 }}>
                {content.details.filter((d) => d.trim()).map((d, i) => <span key={i}>{d}</span>)}
              </div>
            )}

            <form onSubmit={submit} style={{ marginTop: 64 }}>
              {/* Honeypot: people never see this; bots fill it in. */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" value={contact.website} onChange={(e) => setContact({ ...contact, website: e.target.value })} style={{ position: "absolute", left: "-9999px", width: 1, height: 1 }} aria-hidden />

              {content.sections.map((s, si) => (
                <section key={s.id} style={{ marginBottom: 64 }}>
                  {s.title && <h2 style={{ fontFamily: serif, fontWeight: 400, fontSize: "1.75rem", marginBottom: 6 }}>{s.title}</h2>}
                  {s.lede && <p style={{ ...hintStyle, margin: "0 0 32px" }}>{s.lede}</p>}
                  {si === 0 && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", columnGap: 32, marginTop: s.title || s.lede ? 0 : 8 }}>
                      <Line id="q-name" label="Your name" required value={contact.name} onChange={(v) => setContact({ ...contact, name: v })} placeholder="First and last" autoComplete="name" />
                      <Line id="q-email" label="Email" type="email" required value={contact.email} onChange={(v) => setContact({ ...contact, email: v })} placeholder="you@example.com" autoComplete="email" />
                      {content.askPhone && <Line id="q-phone" label="Phone" type="tel" value={contact.phone} onChange={(v) => setContact({ ...contact, phone: v })} placeholder="Optional" autoComplete="tel" />}
                    </div>
                  )}
                  {s.fields.map((f) => <Question key={f.id} f={f} value={values[f.id]} onChange={(v) => set(f.id, v)} />)}
                </section>
              ))}

              {content.sections.length === 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", columnGap: 32 }}>
                  <Line id="q-name" label="Your name" required value={contact.name} onChange={(v) => setContact({ ...contact, name: v })} />
                  <Line id="q-email" label="Email" type="email" required value={contact.email} onChange={(v) => setContact({ ...contact, email: v })} />
                </div>
              )}

              <button
                type="submit"
                disabled={status === "sending"}
                title={preview ? "This is a preview. Your client sends it from their link." : undefined}
                style={{ display: "block", width: "100%", marginTop: 8, background: C.ink, color: C.bg, border: 0, padding: 20, fontFamily: sans, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.3em", cursor: preview ? "default" : "pointer", opacity: status === "sending" ? 0.5 : 1 }}
              >
                {status === "sending" ? "Sending…" : content.submitLabel || "Send"}
              </button>
              {status === "error" && (
                <p style={{ color: "#9b4a3a", fontSize: "0.85rem", marginTop: 16, textAlign: "center" }}>Something didn&apos;t go through. Please try again in a moment.</p>
              )}
            </form>
          </>
        )}

        <footer style={{ borderTop: `1px solid ${C.edge}`, marginTop: 40, paddingTop: 26, textAlign: "center", fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.2em", color: "#c4b8a8" }}>
          {brand}
          {showCredit && (
            <span style={{ display: "block", marginTop: 10, textTransform: "none", letterSpacing: "0.02em", fontSize: "0.72rem" }}>
              Made with <a href="https://thebecomingcreative.com" style={{ color: "#b0a291" }}>The Becoming Creative</a>
            </span>
          )}
        </footer>
      </div>
    </div>
  );
}

function Line({ id, label, value, onChange, type = "text", required, placeholder, autoComplete }: {
  id: string; label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; placeholder?: string; autoComplete?: string;
}) {
  return (
    <div style={{ marginBottom: 38 }}>
      <label htmlFor={id} style={labelStyle}>{label}</label>
      <input id={id} type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete={autoComplete} style={lineInput} />
    </div>
  );
}

function Question({ f, value, onChange }: { f: QField; value: string | string[] | undefined; onChange: (v: string | string[]) => void }) {
  const id = `q-${f.id}`;
  if (f.kind === "single" || f.kind === "multi") {
    const picked = Array.isArray(value) ? value : value ? [value] : [];
    const toggle = (opt: string) => {
      if (f.kind === "single") onChange(opt);
      else onChange(picked.includes(opt) ? picked.filter((x) => x !== opt) : [...picked, opt]);
    };
    return (
      <fieldset style={{ border: 0, margin: "0 0 38px", padding: 0 }}>
        <legend style={labelStyle}>{f.label}{f.required ? " *" : ""}</legend>
        {f.hint && <p style={hintStyle}>{f.hint}</p>}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
          {f.options.filter((o) => o.trim()).map((opt) => {
            const on = picked.includes(opt);
            return (
              <label key={opt} style={{ display: "flex", alignItems: "center", gap: 12, border: `1px solid ${on ? C.muted : C.edge}`, background: on ? C.soft : "transparent", padding: "13px 16px", cursor: "pointer", fontSize: "0.9rem", color: C.ink }}>
                <input
                  type={f.kind === "single" ? "radio" : "checkbox"}
                  name={id}
                  checked={on}
                  required={f.required && f.kind === "single" && picked.length === 0}
                  onChange={() => toggle(opt)}
                  style={{ accentColor: C.muted, width: 16, height: 16, flexShrink: 0 }}
                />
                {opt}
              </label>
            );
          })}
        </div>
      </fieldset>
    );
  }
  const text = typeof value === "string" ? value : "";
  return (
    <div style={{ marginBottom: 38 }}>
      <label htmlFor={id} style={labelStyle}>{f.label}{f.required ? " *" : ""}</label>
      {f.hint && <p style={hintStyle}>{f.hint}</p>}
      {f.kind === "long" ? (
        <textarea id={id} required={f.required} value={text} onChange={(e) => onChange(e.target.value)} placeholder={f.placeholder} rows={3} style={{ ...lineInput, resize: "vertical", minHeight: 92, lineHeight: 1.9 }} />
      ) : (
        <input id={id} type="text" required={f.required} value={text} onChange={(e) => onChange(e.target.value)} placeholder={f.placeholder} style={lineInput} />
      )}
    </div>
  );
}
