"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Lock, Trash2 } from "lucide-react";
import { ProTag } from "@/components/pricing/plan-note";
import { FREE_POST_LIMIT } from "@/lib/plan";
import { STARTERS } from "@/lib/posts/starters";
import { deletePost, getTemplates, listPosts, savePost, setTemplates as storeTemplates } from "@/lib/posts/store";
import { FORMATS, postFromTemplate, templateFromPost, type Post, type PostTemplate } from "@/lib/posts/types";
import { PostEditor } from "./post-editor";

const ink = "var(--charcoal)";
const body = "var(--font-body)";
const labelStyle: CSSProperties = { fontFamily: body, color: ink, fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.14em", opacity: 0.45 };

interface Props {
  isPro: boolean;
  // Built-in templates for the site owner only (empty for everyone else).
  ownerTemplates: PostTemplate[];
  studioLogoUrl: string | null;
}

export function PostMaker({ isPro, ownerTemplates, studioLogoUrl }: Props) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [templates, setTemplates] = useState<PostTemplate[]>([]);
  const [open, setOpen] = useState<Post | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    Promise.all([listPosts(), getTemplates()])
      .then(([p, t]) => {
        if (!live) return;
        setPosts(p);
        setTemplates(t);
      })
      .catch(() => live && setError("This browser won't let the Post Maker save. Private browsing can block it; try a regular window."));
    return () => {
      live = false;
    };
  }, []);

  const atLimit = !isPro && (posts?.length ?? 0) >= FREE_POST_LIMIT;

  async function start(t: PostTemplate) {
    if (atLimit) return;
    const post = postFromTemplate(t, t.id === "blank" ? "New post" : t.label);
    await savePost(post);
    setPosts((prev) => [post, ...(prev ?? [])]);
    setOpen(post);
    window.scrollTo({ top: 0 });
  }

  async function remove(p: Post) {
    if (!confirm(`Delete "${p.title}" and the photos added to it? Files you've already exported stay where they are.`)) return;
    await deletePost(p.id);
    setPosts((prev) => (prev ?? []).filter((x) => x.id !== p.id));
  }

  const onSaved = useCallback((p: Post) => {
    setPosts((prev) => {
      const rest = (prev ?? []).filter((x) => x.id !== p.id);
      return [p, ...rest];
    });
  }, []);

  const onSaveTemplate = useCallback(
    async (p: Post) => {
      if (!isPro) return;
      const label = prompt("Name this template", p.title)?.trim();
      if (!label) return;
      const next = [...templates, templateFromPost(p, label)];
      await storeTemplates(next);
      setTemplates(next);
      setNotice(`Saved "${label}" to your templates.`);
      setTimeout(() => setNotice(""), 3000);
    },
    [isPro, templates],
  );

  async function removeTemplate(t: PostTemplate) {
    if (!confirm(`Delete the template "${t.label}"? Posts you made from it stay as they are.`)) return;
    const next = templates.filter((x) => x.id !== t.id);
    await storeTemplates(next);
    setTemplates(next);
  }

  if (open) {
    return (
      <>
        {notice && <Toast text={notice} />}
        <PostEditor
          key={open.id}
          initial={open}
          isPro={isPro}
          studioLogoUrl={studioLogoUrl}
          onSaved={onSaved}
          onSaveTemplate={onSaveTemplate}
          onClose={() => setOpen(null)}
        />
      </>
    );
  }

  const card = (t: PostTemplate, removable: boolean) => (
    <div key={t.id} className="pricing-card border relative">
      <button onClick={() => start(t)} disabled={atLimit} className="w-full text-left p-5 flex flex-col gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
        <span className="text-xl font-light italic" style={{ fontFamily: "var(--font-heading)", color: ink }}>{t.label}</span>
        <span className="text-sm opacity-55 leading-relaxed" style={{ fontFamily: body, color: ink }}>{t.blurb}</span>
        <span className="text-xs opacity-40" style={{ fontFamily: body, color: ink }}>
          {t.slides.length} {t.slides.length === 1 ? "slide" : "slides"} · {FORMATS[t.format].label}
        </span>
      </button>
      {removable && (
        <button onClick={() => removeTemplate(t)} aria-label={`Delete template ${t.label}`} className="absolute top-4 right-4 opacity-30 hover:opacity-70" style={{ color: ink }}>
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-12 max-w-5xl">
      {error && <p className="text-sm" style={{ color: "var(--clay)", fontFamily: body }}>{error}</p>}

      {posts && posts.length > 0 && (
        <section className="flex flex-col gap-3">
          <p style={labelStyle}>Your posts</p>
          <div className="flex flex-col border-t" style={{ borderColor: "var(--border)" }}>
            {posts.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
                <button onClick={() => setOpen(p)} className="flex-1 min-w-[200px] text-left">
                  <span className="block text-base" style={{ fontFamily: body, color: ink }}>{p.title}</span>
                  <span className="block text-xs opacity-45" style={{ fontFamily: body, color: ink }}>
                    {p.slides.length} {p.slides.length === 1 ? "slide" : "slides"} · {FORMATS[p.format].label} · {new Date(p.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                </button>
                <button onClick={() => setOpen(p)} className="text-sm opacity-60 hover:opacity-90" style={{ color: ink, fontFamily: body }}>Open</button>
                <button onClick={() => remove(p)} aria-label={`Delete ${p.title}`} className="opacity-30 hover:opacity-70" style={{ color: ink }}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {!isPro && posts && (
        <div className="px-4 py-3 border-l-2 text-sm" style={{ fontFamily: body, color: ink, borderColor: "var(--clay)", backgroundColor: "var(--sand, #f5f5f0)" }}>
          <span className="opacity-70">
            {atLimit
              ? `The free plan keeps ${FREE_POST_LIMIT} posts at a time. Export one and delete it to start another, or `
              : `${posts.length} of ${FREE_POST_LIMIT} saved posts on the free plan. `}
          </span>
          <a href="/studio/upgrade" className="underline hover:opacity-70" style={{ color: "var(--clay)" }}>
            {atLimit ? "go Pro for as many as you like" : "Go Pro to keep as many as you like"}
          </a>
        </div>
      )}

      {ownerTemplates.length > 0 && (
        <section className="flex flex-col gap-3">
          <p style={labelStyle}>Your templates</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{ownerTemplates.map((t) => card(t, false))}</div>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <p style={labelStyle}>
          Saved templates {!isPro && <ProTag />}
        </p>
        {templates.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{templates.map((t) => card(t, true))}</div>
        ) : (
          <p className="text-sm opacity-50 flex items-center gap-2" style={{ fontFamily: body, color: ink }}>
            {!isPro && <Lock className="w-3.5 h-3.5" />}
            Shape a post you love, then save it as a template to start the next one in its image.
          </p>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <p style={labelStyle}>Start a post</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{STARTERS.map((t) => card(t, false))}</div>
      </section>

      <p className="text-xs opacity-40 leading-relaxed max-w-lg" style={{ fontFamily: body, color: ink }}>
        Your photos never leave this device. Posts save in this browser as you work, so open them here again to keep going.
      </p>
    </div>
  );
}

function Toast({ text }: { text: string }) {
  return (
    <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 text-sm shadow-lg" style={{ backgroundColor: "var(--ink)", color: "var(--paper)", fontFamily: body }}>
      {text}
    </div>
  );
}
