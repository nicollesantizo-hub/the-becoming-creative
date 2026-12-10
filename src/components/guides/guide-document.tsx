"use client";

import { Fragment, useState, type CSSProperties } from "react";
import { AtSign, Camera, Clock, Coffee, Gem, Globe, Heart, Mail, MapPin, MessageCircle, Shirt, Smartphone, Sparkles, Sun, Users } from "lucide-react";
import { PALETTES, type GuideContact, type GuideContent, type GuideSectionHead, type IconId, type Palette } from "@/lib/guides/types";
import { guideSerif } from "@/lib/guides/fonts";
import { SceneArt } from "./scene-art";

const ICONS: Record<IconId, typeof Heart> = {
  shirt: Shirt, phone: Smartphone, ring: Gem, heart: Heart, sun: Sun, pin: MapPin,
  clock: Clock, camera: Camera, sparkles: Sparkles, users: Users, mail: Mail, coffee: Coffee,
};

// The client-facing guide. Used by the public /g/[token] page and the builder's live preview.
// Pro guides show the photographer's logo; free guides carry a small credit line.
export function GuideDocument({ content, compact = false, logoUrl = null, showCredit = false }: {
  content: GuideContent;
  compact?: boolean;
  logoUrl?: string | null;
  showCredit?: boolean;
}) {
  const base = PALETTES[content.palette] ?? PALETTES.golden;
  // A brand color replaces the look's accent; its text shade is nudged for contrast.
  const p: Palette = content.brandColor
    ? { ...base, accent: content.brandColor, accentInk: mix(content.brandColor, base.dark ? "#ffffff" : "#000000", base.dark ? 0.25 : 0.3) }
    : base;
  const serifFont = "var(--font-guide-serif), Georgia, serif";
  const sansFont = "var(--font-heading), system-ui, sans-serif";
  const displayFont =
    content.typeStyle === "modern" ? sansFont : content.typeStyle === "serif" || content.typeStyle === "script" ? serifFont : p.serif ? serifFont : sansFont;
  const accentFont = content.typeStyle === "script" ? "var(--font-accent), cursive" : displayFont;
  const vars = {
    "--g-bg": p.bg, "--g-surface": p.surface, "--g-fg": p.fg, "--g-muted": p.muted,
    "--g-accent": p.accent, "--g-ink": p.accentInk, "--g-line": p.line,
    "--g-display": displayFont,
    "--g-accent-font": accentFont,
    colorScheme: p.dark ? "dark" : "light",
    backgroundColor: p.bg,
    color: p.fg,
    fontFamily: "var(--font-body), system-ui, sans-serif",
  } as CSSProperties;

  const { hero, jobs, steps, spots, tips, calm, checklist, signoff } = content;
  const HeroIcon = jobs.items.some((j) => j.icon === "ring") ? Gem : Sparkles;

  const sections: Record<string, React.ReactNode> = {
    jobs: jobs.show && jobs.items.length > 0 && (
          <Section head={jobs.head}>
            <div className={`grid gap-3 grid-cols-1 ${compact ? "" : JOB_COLS[Math.min(jobs.items.length, 3)]}`}>
              {jobs.items.map((job, i) => {
                const Icon = ICONS[job.icon] ?? Heart;
                return (
                  <div key={i} className="rounded-2xl p-5 flex flex-col gap-2.5 min-w-0" style={{ backgroundColor: "var(--g-surface)" }}>
                    <Icon className="w-9 h-9" strokeWidth={1.4} style={{ color: "var(--g-ink)" }} aria-hidden />
                    {job.when && <span className="text-[0.72rem] uppercase tracking-wider font-semibold" style={muted}>{job.when}</span>}
                    <h3 className="font-semibold">{job.title}</h3>
                    {job.body && <p className="text-[0.95rem]" style={muted}>{job.body}</p>}
                  </div>
                );
              })}
            </div>
          </Section>
        ),
    steps: steps.show && steps.items.length > 0 && (
          <Section head={steps.head}>
            <ol className="flex flex-col">
              {steps.items.map((step, i) => {
                const last = i === steps.items.length - 1;
                return (
                  <li key={i} className={`relative grid grid-cols-[48px_1fr] gap-4 ${last ? "" : "pb-6"}`}>
                    {!last && <span className="absolute left-[23px] top-12 bottom-0 w-0.5" style={{ backgroundColor: "var(--g-line)" }} aria-hidden />}
                    <span
                      className="w-12 h-12 rounded-full grid place-items-center text-2xl"
                      style={{
                        ...display,
                        border: "1.5px solid var(--g-accent)",
                        backgroundColor: step.highlight ? "var(--g-accent)" : "var(--g-bg)",
                        color: step.highlight ? "var(--g-bg)" : "var(--g-ink)",
                      }}
                    >
                      {i + 1}
                    </span>
                    <div className="pt-2.5 min-w-0">
                      <h3 className="font-semibold">{step.title}</h3>
                      {step.body && <p className="text-[0.95rem]" style={muted}>{step.body}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Section>
        ),
    spots: spots.show && (spots.items.length > 0 || spots.travel.show) && (
          <Section head={spots.head}>
            {spots.items.length > 0 && (
              <div className={`grid gap-3 grid-cols-2 ${compact ? "" : "sm:grid-cols-3"}`}>
                {spots.items.map((spot, i) => (
                  <figure key={i} className="m-0 rounded-xl overflow-hidden min-w-0 flex flex-col" style={{ backgroundColor: "var(--g-surface)" }}>
                    {spot.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element -- photographer's own uploaded photo
                      <img src={spot.photo} alt="" className="block w-full aspect-[5/3] object-cover" />
                    ) : (
                      <SceneArt scene={spot.scene} palette={p} />
                    )}
                    <figcaption className="px-3.5 pt-3 pb-3.5 flex flex-col gap-0.5">
                      <h3 className="font-semibold">{spot.title}</h3>
                      {spot.body && <p className="text-sm" style={muted}>{spot.body}</p>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
            {spots.travel.show && (
              <div className="rounded-2xl p-5 grid grid-cols-[40px_1fr] gap-4 items-start" style={{ border: "1.5px solid var(--g-accent)" }}>
                <MapPin className="w-9 h-9" strokeWidth={1.4} style={{ color: "var(--g-ink)" }} aria-hidden />
                <div className="flex flex-col gap-1.5 min-w-0">
                  <h3 className="font-semibold">{spots.travel.title}</h3>
                  <p style={muted}>{spots.travel.body}</p>
                </div>
              </div>
            )}
          </Section>
        ),
    tips: tips.show && (tips.items.length > 0 || tips.standingDiagram) && (
          <Section head={tips.head}>
            {tips.standingDiagram && <StandingDiagram palette={p} />}
            {tips.items.length > 0 && (
              <div className={`grid gap-x-3 grid-cols-1 ${compact ? "" : "sm:grid-cols-2"}`}>
                {tips.items.map((tip, i) => (
                  <div key={i} className="py-4 flex flex-col gap-1 min-w-0" style={{ borderTop: "1.5px solid var(--g-line)" }}>
                    <h3 className="font-semibold">{tip.title}</h3>
                    {tip.body && <p className="text-[0.92rem]" style={muted}>{tip.body}</p>}
                  </div>
                ))}
              </div>
            )}
          </Section>
        ),
    calm: calm.show && calm.items.length > 0 && (
          <Section head={calm.head}>
            <div className={`grid gap-x-6 gap-y-4 grid-cols-1 ${compact ? "" : "sm:grid-cols-2"}`}>
              {calm.items.map((c, i) => (
                <div key={i} className="flex flex-col gap-1 min-w-0">
                  <h3 className="text-[1.35rem] font-semibold" style={display}>{c.title}</h3>
                  {c.body && <p className="text-[0.95rem]" style={muted}>{c.body}</p>}
                </div>
              ))}
            </div>
          </Section>
        ),
    checklist: checklist.show && checklist.items.length > 0 && (
          <Section head={checklist.head}>
            <Checklist items={checklist.items} />
          </Section>
        ),
  };
  for (const c of content.custom) {
    if (!c.head.title && !c.body && c.items.length === 0) continue;
    sections[`custom:${c.id}`] = (
      <Section head={c.head}>
        {c.body && <p className="whitespace-pre-line" style={muted}>{c.body}</p>}
        {c.items.length > 0 && (
          <ul className="flex flex-col">
            {c.items.map((text, i) => (
              <li key={i} className="flex gap-3 items-start py-3" style={{ borderTop: "1.5px solid var(--g-line)" }}>
                <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: "var(--g-accent)" }} aria-hidden />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    );
  }

  return (
    <div className={`${guideSerif.variable} ${compact ? "" : "min-h-screen"}`} style={vars}>
      <main className="mx-auto max-w-[760px] px-5 py-12 flex flex-col gap-16">
        <header className="flex flex-col gap-5">
          {content.coverPhoto && (
            // eslint-disable-next-line @next/next/no-img-element -- photographer's own uploaded photo
            <img src={content.coverPhoto} alt="" className="w-full aspect-[16/10] object-cover rounded-2xl mb-2" />
          )}
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- photographer's own uploaded logo, any host
            <img src={logoUrl} alt={content.businessName || "Logo"} className="h-14 w-auto max-w-[180px] object-contain self-start" />
          ) : (
            <HeroIcon className="w-12 h-12" strokeWidth={1.2} style={{ color: "var(--g-accent)" }} aria-hidden />
          )}
          {hero.eyebrow && <Eyebrow>{hero.eyebrow}</Eyebrow>}
          <h1 className="text-[2.6rem] sm:text-6xl leading-[1.05] text-balance" style={display}>
            {hero.headline}
            {hero.headlineAccent && (
              <>
                <br />
                <em style={{ color: "var(--g-ink)", fontFamily: "var(--g-accent-font)", ...(content.typeStyle === "script" ? { fontStyle: "normal", fontSize: "1.15em" } : {}) }}>
                  {hero.headlineAccent}
                </em>
              </>
            )}
          </h1>
          {hero.intro && <p className="text-lg max-w-[34ch]" style={muted}>{hero.intro}</p>}
        </header>

        {content.order.map((key) => (sections[key] ? <Fragment key={key}>{sections[key]}</Fragment> : null))}

        <ContactButtons contact={content.contact} />

        {(signoff.name || signoff.message) && (
          <footer className="text-center flex flex-col gap-2.5 items-center">
            {signoff.name && (
              <span
                className={content.typeStyle === "script" ? "text-4xl" : "text-3xl italic"}
                style={{ ...display, fontFamily: "var(--g-accent-font)", color: "var(--g-ink)" }}
              >
                {signoff.name}
              </span>
            )}
            {signoff.message && <p className="max-w-[36ch]" style={muted}>{signoff.message}</p>}
          </footer>
        )}

        {showCredit && (
          <p className="text-center text-xs tracking-wide" style={muted}>
            Made with{" "}
            <a href="https://thebecomingcreative.com" target="_blank" rel="noreferrer" className="underline underline-offset-2">
              The Becoming Creative
            </a>
          </p>
        )}
      </main>
    </div>
  );
}

// Blend two #rrggbb colors; t = share of the second.
function mix(a: string, b: string, t: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const out = [0, 1, 2].map((i) => Math.round(ch(a, i) * (1 - t) + ch(b, i) * t).toString(16).padStart(2, "0"));
  return `#${out.join("")}`;
}

function ContactButtons({ contact }: { contact: GuideContact }) {
  const digits = contact.phone.replace(/[^\d+]/g, "");
  const site = contact.website.trim();
  const links = [
    digits && { href: `sms:${digits}`, label: "Text me", detail: contact.phone, Icon: MessageCircle },
    contact.email && { href: `mailto:${contact.email}`, label: "Email", detail: contact.email, Icon: Mail },
    contact.instagram && { href: `https://instagram.com/${encodeURIComponent(contact.instagram)}`, label: "Instagram", detail: `@${contact.instagram}`, Icon: AtSign },
    site && { href: /^https?:\/\//.test(site) ? site : `https://${site}`, label: "Website", detail: site.replace(/^https?:\/\//, ""), Icon: Globe },
  ].filter(Boolean) as { href: string; label: string; detail: string; Icon: typeof Mail }[];
  if (links.length === 0) return null;
  return (
    <section className="flex flex-col gap-3 items-center">
      <span className="text-xs uppercase tracking-[0.14em] font-semibold" style={{ color: "var(--g-ink)" }}>Questions? Reach me</span>
      <div className="flex flex-wrap justify-center gap-2">
        {links.map(({ href, label, detail, Icon }) => (
          <a
            key={label}
            href={href}
            target={href.startsWith("https") ? "_blank" : undefined}
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm"
            style={{ border: "1.5px solid var(--g-accent)", color: "var(--g-fg)" }}
            title={detail}
          >
            <Icon className="w-4 h-4" strokeWidth={1.6} style={{ color: "var(--g-ink)" }} aria-hidden />
            {label}
          </a>
        ))}
      </div>
    </section>
  );
}

// Written out in full so Tailwind generates each class.
const JOB_COLS: Record<number, string> = { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" };

const display: CSSProperties ={ fontFamily: "var(--g-display)", fontWeight: 500 };
const muted: CSSProperties = { color: "var(--g-muted)" };

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-xs uppercase tracking-[0.14em] font-semibold" style={{ color: "var(--g-ink)" }}>
      {children}
    </span>
  );
}

function Section({ head, children }: { head: GuideSectionHead; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      {(head.eyebrow || head.title || head.intro) && (
        <div className="flex flex-col gap-2">
          {head.eyebrow && <Eyebrow>{head.eyebrow}</Eyebrow>}
          {head.title && <h2 className="text-[2rem] sm:text-[2.4rem] leading-[1.1] text-balance" style={display}>{head.title}</h2>}
          {head.intro && <p style={muted}>{head.intro}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

function Checklist({ items }: { items: string[] }) {
  const [done, setDone] = useState<Record<number, boolean>>({});
  return (
    <ul className="flex flex-col gap-1">
      {items.map((text, i) => (
        <li key={i}>
          <label className="flex gap-3.5 items-center px-3.5 py-3 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={!!done[i]}
              onChange={() => setDone((d) => ({ ...d, [i]: !d[i] }))}
              className="w-6 h-6 shrink-0 rounded-full appearance-none grid place-items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ border: "1.5px solid var(--g-accent)", backgroundColor: done[i] ? "var(--g-accent)" : "transparent", outlineColor: "var(--g-ink)" }}
            />
            <span style={done[i] ? { color: "var(--g-muted)", textDecoration: "line-through", textDecorationColor: "var(--g-accent)" } : undefined}>
              {text}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}

// Proposal-only: where to stand so the photographer sees both faces.
function StandingDiagram({ palette }: { palette: Palette }) {
  const font = "var(--font-body), system-ui, sans-serif";
  return (
    <div className="rounded-2xl p-5 overflow-x-auto" style={{ backgroundColor: "var(--g-surface)" }}>
      <svg viewBox="0 0 560 220" role="img" aria-label="Stand side-on to the camera and kneel on the knee farthest from it" className="block w-full max-w-[560px] mx-auto h-auto">
        <path d="M120 110H330" stroke={palette.line} strokeWidth="1.5" strokeDasharray="4 6" fill="none" />
        <g transform="translate(60 110)" fill="none" stroke={palette.accentInk} strokeWidth="1.6">
          <rect x="-34" y="-20" width="56" height="40" rx="8" />
          <circle cx="-6" cy="0" r="11" />
          <path d="M22 -10l14 -8v36l-14 -8z" />
        </g>
        <text x="60" y="160" textAnchor="middle" fontSize="14" fontWeight="600" fill={palette.fg} fontFamily={font}>Me</text>
        <text x="60" y="178" textAnchor="middle" fontSize="12" fill={palette.muted} fontFamily={font}>hidden, sometimes far away</text>
        <circle cx="360" cy="70" r="26" fill={palette.accent} fillOpacity=".25" stroke={palette.accentInk} strokeWidth="1.6" />
        <text x="360" y="75" textAnchor="middle" fontSize="13" fontWeight="600" fill={palette.fg} fontFamily={font}>Them</text>
        <circle cx="360" cy="150" r="26" fill="none" stroke={palette.accentInk} strokeWidth="1.6" />
        <text x="360" y="155" textAnchor="middle" fontSize="13" fontWeight="600" fill={palette.fg} fontFamily={font}>You</text>
        <text x="404" y="74" fontSize="13" fill={palette.muted} fontFamily={font}>Their face toward me</text>
        <text x="404" y="146" fontSize="13" fill={palette.muted} fontFamily={font}>Kneel on the knee</text>
        <text x="404" y="164" fontSize="13" fill={palette.muted} fontFamily={font}>farthest from me</text>
      </svg>
    </div>
  );
}
