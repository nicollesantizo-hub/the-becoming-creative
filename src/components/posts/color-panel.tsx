"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Lock, Sparkles, X } from "lucide-react";
import { ProTag } from "@/components/pricing/plan-note";
import { contrast, isHex, normalizeHex, palettesFromTones, sessionTones, type Palette } from "@/lib/posts/color";
import { getPalettes, setPalettes } from "@/lib/posts/store";
import { PRESETS, type Colors, type ThemeId } from "@/lib/posts/types";

const ink = "var(--charcoal)";
const body = "var(--font-body)";
const small: CSSProperties = { fontFamily: body, color: ink };

interface Props {
  theme: ThemeId;
  colors: Colors;
  isPro: boolean;
  hasPhotos: boolean;
  onPreset: (id: Exclude<ThemeId, "custom">) => void;
  // record=false while a picker is being dragged; onStart marks one undo step first.
  onColors: (c: Colors, record?: boolean) => void;
  onStart: () => void;
  photoSources: () => CanvasImageSource[];
}

const FIELDS: { key: keyof Colors; label: string; hint: string }[] = [
  { key: "bg", label: "Page", hint: "Behind your photos and words" },
  { key: "ink", label: "Words", hint: "Headings and your writing" },
  { key: "pause", label: "Pause page", hint: "The quiet page between chapters" },
];

export function ColorPanel({ theme, colors, isPro, hasPhotos, onPreset, onColors, onStart, photoSources }: Props) {
  const [editing, setEditing] = useState(theme === "custom");
  const [found, setFound] = useState<Palette[] | null>(null);
  const [saved, setSaved] = useState<Palette[]>([]);
  const [drafts, setDrafts] = useState<Partial<Record<keyof Colors, string>>>({});

  useEffect(() => {
    let live = true;
    getPalettes().then((p) => live && setSaved(p)).catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const ratio = contrast(colors.bg, colors.ink);
  const readable = ratio >= 7 ? "Easy to read" : ratio >= 4.5 ? "Readable" : "Words may be hard to read";

  function findColors() {
    setFound(palettesFromTones(sessionTones(photoSources())));
  }

  async function savePalette() {
    if (!isPro) return;
    const label = prompt("Name these colors", "My colors")?.trim();
    if (!label) return;
    const next = [...saved, { label, ...colors }];
    await setPalettes(next);
    setSaved(next);
  }

  async function removePalette(i: number) {
    const next = saved.filter((_, j) => j !== i);
    await setPalettes(next);
    setSaved(next);
  }

  const apply = (p: Colors) => {
    onStart();
    onColors({ bg: p.bg, ink: p.ink, pause: p.pause }, false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-5 gap-2">
        {(Object.keys(PRESETS) as Exclude<ThemeId, "custom">[]).map((id) => (
          <Swatch key={id} colors={PRESETS[id]} label={PRESETS[id].label} active={theme === id} onClick={() => onPreset(id)} />
        ))}
        <Swatch
          colors={colors}
          label="Yours"
          active={theme === "custom"}
          onClick={() => {
            setEditing(true);
            if (theme !== "custom") apply(colors);
          }}
        />
      </div>

      <button onClick={() => setEditing((e) => !e)} className="self-start text-xs underline opacity-60 hover:opacity-90" style={small}>
        {editing ? "Hide color editor" : "Edit colors"}
      </button>

      {editing && (
        <div className="flex flex-col gap-3 p-3 border" style={{ borderColor: "var(--border)", backgroundColor: "white" }}>
          {FIELDS.map((f) => (
            <div key={f.key} className="flex items-center gap-3">
              <input
                type="color"
                value={colors[f.key]}
                onFocus={onStart}
                onChange={(e) => onColors({ ...colors, [f.key]: e.target.value }, false)}
                aria-label={f.label}
                className="w-9 h-9 border-0 p-0 bg-transparent cursor-pointer"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs" style={small}>{f.label}</p>
                <p className="text-[10px] opacity-45 truncate" style={small}>{f.hint}</p>
              </div>
              <input
                value={drafts[f.key] ?? colors[f.key]}
                onFocus={onStart}
                onChange={(e) => {
                  const v = e.target.value;
                  setDrafts((d) => ({ ...d, [f.key]: v }));
                  if (isHex(v)) onColors({ ...colors, [f.key]: normalizeHex(v) }, false);
                }}
                onBlur={() => setDrafts((d) => ({ ...d, [f.key]: undefined }))}
                className="w-20 px-2 py-1 border text-xs font-mono"
                style={{ ...small, borderColor: "var(--border)" }}
                spellCheck={false}
              />
            </div>
          ))}
          <p className="text-[11px]" style={{ ...small, color: ratio < 4.5 ? "var(--clay)" : ink, opacity: ratio < 4.5 ? 1 : 0.5 }}>
            {readable} · {ratio.toFixed(1)}:1 contrast
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <button
          onClick={findColors}
          disabled={!hasPhotos}
          className="self-start inline-flex items-center gap-1.5 text-xs uppercase tracking-wider px-3 py-2.5 border hover:opacity-70 disabled:opacity-35"
          style={{ ...small, borderColor: "var(--border)" }}
          title={hasPhotos ? "Palettes drawn from the tones in this session's photos" : "Add photos first"}
        >
          <Sparkles className="w-3.5 h-3.5" /> Colors from your photos
        </button>
        {found && (
          found.length ? (
            <div className="grid grid-cols-4 gap-2">
              {found.map((p) => (
                <PaletteCard key={p.label} p={p} onClick={() => apply(p)} active={same(p, colors) && theme === "custom"} />
              ))}
            </div>
          ) : (
            <p className="text-xs opacity-50" style={small}>Add a few more photos to find this session&apos;s colors.</p>
          )
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <p className="text-xs opacity-60" style={small}>Saved colors</p>
          {!isPro && <ProTag />}
          <button
            onClick={savePalette}
            disabled={!isPro}
            className="ml-auto inline-flex items-center gap-1 text-xs underline opacity-60 hover:opacity-90 disabled:no-underline disabled:opacity-35"
            style={small}
          >
            {!isPro && <Lock className="w-3 h-3" />} Save these colors
          </button>
        </div>
        {saved.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {saved.map((p, i) => (
              <div key={`${p.label}-${i}`} className="relative">
                <PaletteCard p={p} onClick={() => apply(p)} active={same(p, colors) && theme === "custom"} />
                <button
                  onClick={() => removePalette(i)}
                  aria-label={`Delete ${p.label}`}
                  className="absolute -top-1.5 -right-1.5 p-0.5 rounded-full border"
                  style={{ backgroundColor: "white", borderColor: "var(--border)", color: ink }}
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] opacity-45" style={small}>Your brand colors, one tap away on every post.</p>
        )}
      </div>
    </div>
  );
}

function same(a: Colors, b: Colors) {
  return a.bg.toLowerCase() === b.bg.toLowerCase() && a.ink.toLowerCase() === b.ink.toLowerCase() && a.pause.toLowerCase() === b.pause.toLowerCase();
}

function Swatch({ colors, label, active, onClick }: { colors: Colors; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1" aria-pressed={active}>
      <span
        className="relative w-10 h-10 border flex items-center justify-center text-sm overflow-hidden"
        style={{ backgroundColor: colors.bg, color: colors.ink, borderColor: active ? "var(--ink)" : "var(--border)", outline: active ? "1px solid var(--ink)" : "none", fontFamily: "serif" }}
      >
        Aa
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5" style={{ backgroundColor: colors.pause }} />
      </span>
      <span className="text-[10px] opacity-60" style={small}>{label}</span>
    </button>
  );
}

function PaletteCard({ p, onClick, active }: { p: Palette; onClick: () => void; active: boolean }) {
  return (
    <button onClick={onClick} className="flex flex-col gap-1 text-left" title={`${p.bg} · ${p.ink} · ${p.pause}`}>
      <span
        className="flex h-12 border"
        style={{ borderColor: active ? "var(--ink)" : "var(--border)", outline: active ? "1px solid var(--ink)" : "none" }}
      >
        <span className="flex-[3] flex items-center justify-center text-base" style={{ backgroundColor: p.bg, color: p.ink, fontFamily: "serif" }}>
          Aa
        </span>
        <span className="flex-1" style={{ backgroundColor: p.pause }} />
      </span>
      <span className="text-[10px] opacity-60 truncate" style={small}>{p.label}</span>
    </button>
  );
}
