import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase-admin";
import { QuestionnaireForm } from "@/components/questionnaires/questionnaire-form";
import { guideSerif } from "@/lib/guides/fonts";
import { blankQuestionnaire } from "@/lib/questionnaires/starters";
import { normalizeQuestionnaire } from "@/lib/questionnaires/types";

export const dynamic = "force-dynamic";

// Service-role read, scoped to this one token: questionnaires never need an anon-readable policy.
async function loadQuestionnaire(token: string) {
  const supabase = createAdminClient();
  const { data } = await supabase.from("questionnaires").select("user_id, content").eq("share_token", token).single();
  if (!data) return null;
  const { data: owner } = await supabase.from("profiles").select("tier, logo_url").eq("id", data.user_id).single();
  const isPro = owner?.tier === "pro";
  return {
    content: normalizeQuestionnaire(data.content, blankQuestionnaire()),
    isPro,
    logoUrl: isPro ? ((owner?.logo_url as string | null) ?? null) : null,
  };
}

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const q = await loadQuestionnaire(token);
  if (!q) return { title: "Questionnaire not found" };
  const title = [q.content.eyebrow, q.content.businessName].filter(Boolean).join(" · ") || "A few questions";
  return {
    title,
    description: q.content.heading,
    robots: { index: false, follow: false },
    openGraph: { title, description: q.content.heading },
  };
}

export default async function PublicQuestionnairePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const q = await loadQuestionnaire(token);
  if (!q) notFound();
  return (
    <div className={guideSerif.variable}>
      <QuestionnaireForm content={q.content} token={token} logoUrl={q.logoUrl} showCredit={!q.isPro} />
    </div>
  );
}
