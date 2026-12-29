import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { QuestionnaireBuilder, type QStarter, type QTemplate } from "@/components/questionnaires/questionnaire-builder";
import { guideSerif } from "@/lib/guides/fonts";
import { Q_STARTERS, blankQuestionnaire, qStarter } from "@/lib/questionnaires/starters";
import { normalizeQuestionnaire, type QResponse, type Questionnaire } from "@/lib/questionnaires/types";

export default async function QuestionnairesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/signin");

  const [{ data: rows }, { data: templateRows }, { data: responseRows }, { data: profile }] = await Promise.all([
    supabase.from("questionnaires").select("*").eq("user_id", user.id).order("updated_at", { ascending: false }),
    supabase.from("questionnaire_templates").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("questionnaire_responses").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(500),
    supabase.from("profiles").select("business_name, logo_url, tier").eq("id", user.id).single(),
  ]);

  const isPro = profile?.tier === "pro";
  const businessName = (profile?.business_name as string | null) ?? "";
  const fallback = blankQuestionnaire(businessName);

  const questionnaires: Questionnaire[] = (rows ?? []).map((q) => ({ ...q, content: normalizeQuestionnaire(q.content, fallback) }));
  const starters: QStarter[] = Q_STARTERS.map((s) => ({ id: s.id, label: s.label, blurb: s.blurb, content: qStarter(s.id, businessName) }));
  const templates: QTemplate[] = (templateRows ?? []).map((t) => ({
    id: t.id as string,
    label: t.label as string,
    sessionType: t.session_type as string,
    content: normalizeQuestionnaire(t.content, fallback),
  }));

  return (
    <div className={`px-5 md:px-8 py-10 md:py-12 ${guideSerif.variable}`}>
      <p className="text-xs uppercase tracking-widest opacity-40 mb-4" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}>
        The Studio
      </p>
      <h1 className="text-4xl md:text-5xl font-light italic mb-2" style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}>
        Questionnaires
      </h1>
      <p className="text-base opacity-50 mb-10 leading-relaxed max-w-lg" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}>
        The questions you ask before you book. Start from a session, make every question your own, and send one link. Their answers land here and in your inbox.
      </p>
      <QuestionnaireBuilder
        userId={user.id}
        isPro={isPro}
        saved={questionnaires}
        responses={(responseRows ?? []) as QResponse[]}
        logoUrl={isPro ? ((profile?.logo_url as string | null) ?? null) : null}
        starters={starters}
        myTemplates={templates}
      />
    </div>
  );
}
