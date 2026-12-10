import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase-admin";
import { GuideDocument } from "@/components/guides/guide-document";
import { blankGuide } from "@/lib/guides/presets";
import { limitToFree, normalizeGuide } from "@/lib/guides/types";
import { FREE_CUSTOM_SECTIONS } from "@/lib/plan";

export const dynamic = "force-dynamic";

// Service-role read, scoped to this one token: client_guides never needs an anon-readable policy.
async function loadGuide(token: string) {
  const supabase = createAdminClient();
  const { data } = await supabase.from("client_guides").select("user_id, content").eq("share_token", token).single();
  if (!data) return null;

  const { data: owner } = await supabase.from("profiles").select("tier, logo_url").eq("id", data.user_id).single();
  const isPro = owner?.tier === "pro";
  const full = normalizeGuide(data.content, blankGuide());
  // Pro customizations fall back to the defaults if the owner isn't on Pro (e.g. after a downgrade).
  const content = isPro ? full : limitToFree(full, FREE_CUSTOM_SECTIONS);

  return { content, isPro, logoUrl: isPro ? ((owner?.logo_url as string | null) ?? null) : null };
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const guide = await loadGuide(token);
  if (!guide) return { title: "Guide not found" };
  const { hero } = guide.content;
  return {
    title: hero.eyebrow || "Your session guide",
    description: hero.intro,
    robots: { index: false, follow: false },
    openGraph: { title: hero.eyebrow || "Your session guide", description: hero.intro },
  };
}

export default async function PublicGuidePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const guide = await loadGuide(token);
  if (!guide) notFound();
  return <GuideDocument content={guide.content} logoUrl={guide.logoUrl} showCredit={!guide.isPro} />;
}
