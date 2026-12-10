"use client";

import type { CSSProperties } from "react";
import { Plus } from "lucide-react";
import { ProTag } from "@/components/pricing/plan-note";
import { FREE_LOGO_SHOW, type LogoCorner, type LogoSettings, type LogoShow, type LogoTone } from "@/lib/posts/types";

const ink = "var(--charcoal)";
const body = "var(--font-body)";
const small: CSSProperties = { fontFamily: body, color: ink };

interface Props {
  logoUrl: string | null;
  studioLogoUrl: string | null;
  settings: LogoSettings;
  isPro: boolean;
  onPick: () => void;
  onUseStudio: () => void;
  onRemove: () => void;
  onChange: (patch: Partial<LogoSettings>, record?: boolean) => void;
  onStart: () => void;
}

const SHOW: { id: LogoShow; label: string }[] = [
  { id: "off", label: "Off" },
  { id: "cover", label: "Cover" },
  { id: "last", label: "Last" },
  { id: "all", label: "Every" },
];

const TONES: { id: LogoTone; label: string; hint: string }[] = [
  { id: "original", label: "Original", hint: "Your logo's own colors" },
  { id: "auto", label: "Auto", hint: "Light on photos, your ink on pages" },
  { id: "light", label: "Light", hint: "Always light" },
  { id: "dark", label: "Dark", hint: "Always your ink color" },
];

// Corners drawn as a tiny page: tap where the logo should sit.
const CORNERS: { id: LogoCorner; style: CSSProperties; label: string }[] = [
  { id: "tl", style: { top: 4, left: 4 }, label: "Top left" },
  { id: "tr", style: { top: 4, right: 4 }, label: "Top right" },
  { id: "bl", style: { bottom: 4, left: 4 }, label: "Bottom left" },
  { id: "bc", style: { bottom: 4, left: "50%", transform: "translateX(-50%)" }, label: "Bottom center" },
  { id: "br", style: { bottom: 4, right: 4 }, label: "Bottom right" },
];

export function LogoPanel({ logoUrl, studioLogoUrl, settings, isPro, onPick, onUseStudio, onRemove, onChange, onStart }: Props) {
  if (!logoUrl) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm opacity-60 leading-relaxed" style={small}>
          A quiet mark on the post. A PNG with a clear background works best; a white background is cleared for you.
        </p>
        <div className="flex flex-wrap gap-2">
          <button onClick={onPick} className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider px-3 py-2.5 border hover:opacity-70" style={{ ...small, borderColor: "var(--border)" }}>
            <Plus className="w-3.5 h-3.5" /> Add logo
          </button>
          {studioLogoUrl && (
            <button onClick={onUseStudio} className="text-xs underline opacity-60 hover:opacity-90" style={small}>
              Use my Studio logo
            </button>
          )}
        </div>
      </div>
    );
  }

  const free = !isPro;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <span className="flex items-center justify-center w-24 h-14 border p-2" style={{ borderColor: "var(--border)", backgroundImage: "repeating-conic-gradient(#f1efeb 0% 25%, #ffffff 0% 50%)", backgroundSize: "12px 12px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoUrl} alt="Your logo" className="max-w-full max-h-full object-contain" />
        </span>
        <div className="flex flex-col gap-1">
          <button onClick={onPick} className="text-xs underline opacity-60 hover:opacity-90 text-left" style={small}>Replace</button>
          <button onClick={onRemove} className="text-xs underline opacity-60 hover:opacity-90 text-left" style={small}>Remove</button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <p className="text-xs opacity-60" style={small}>
          On which slides {free && <ProTag />}
        </p>
        <div className="flex border" style={{ borderColor: "var(--border)" }}>
          {SHOW.map((o) => {
            const locked = free && !FREE_LOGO_SHOW.includes(o.id);
            const on = settings.show === o.id;
            return (
              <button
                key={o.id}
                disabled={locked}
                onClick={() => onChange({ show: o.id })}
                title={locked ? "Pro: put your logo on any slide" : undefined}
                className="flex-1 text-xs py-2 disabled:opacity-30 disabled:cursor-not-allowed"
                style={{ fontFamily: body, backgroundColor: on ? "var(--ink)" : "transparent", color: on ? "var(--paper)" : ink }}
              >
                {o.label}
              </button>
            );
          })}
        </div>
        {free && <p className="text-[11px] opacity-45" style={small}>Free plans sign the last slide. Pro places it anywhere.</p>}
      </div>

      {settings.show !== "off" && (
        <>
          <div className="flex items-start gap-4">
            <div className="flex flex-col gap-1.5">
              <p className="text-xs opacity-60" style={small}>Where</p>
              <span className="relative block w-16 h-20 border" style={{ borderColor: "var(--border)", backgroundColor: "white" }}>
                {CORNERS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => onChange({ corner: c.id })}
                    aria-label={c.label}
                    title={c.label}
                    className="absolute w-4 h-2.5"
                    style={{ ...c.style, backgroundColor: settings.corner === c.id ? "var(--ink)" : "var(--dust)" }}
                  />
                ))}
              </span>
            </div>
            <div className="flex-1 flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs opacity-60" style={small}>Size</span>
                <input
                  type="range" min={80} max={420} value={settings.size}
                  onPointerDown={onStart}
                  onChange={(e) => onChange({ size: Number(e.target.value) }, false)}
                  style={{ accentColor: "#b4533f" }}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs opacity-60" style={small}>Strength · {Math.round(settings.opacity * 100)}%</span>
                <input
                  type="range" min={20} max={100} value={Math.round(settings.opacity * 100)}
                  onPointerDown={onStart}
                  onChange={(e) => onChange({ opacity: Number(e.target.value) / 100 }, false)}
                  style={{ accentColor: "#b4533f" }}
                />
              </label>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="text-xs opacity-60" style={small}>Color</p>
            <div className="flex border" style={{ borderColor: "var(--border)" }}>
              {TONES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onChange({ tone: t.id })}
                  title={t.hint}
                  className="flex-1 text-xs py-2"
                  style={{ fontFamily: body, backgroundColor: settings.tone === t.id ? "var(--ink)" : "transparent", color: settings.tone === t.id ? "var(--paper)" : ink }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
