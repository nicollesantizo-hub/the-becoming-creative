import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { GuideBuilder, type MyTemplate, type Starter } from "@/components/guides/guide-builder";
import { AIDA_TEMPLATES } from "@/lib/guides/aida-templates";
import { STARTERS } from "@/lib/guides/catalog";
import { blankGuide, freePreset, type FreeStarterId } from "@/lib/guides/presets";
import { proPreset, type ProStarterId } from "@/lib/guides/pro-presets";
import { normalizeGuide, type ClientGuide } from "@/lib/guides/types";

const ADMIN_EMAIL = "aida@aidavisuals.com";

export default async function ClientGuidesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/signin");

  const [{ data: rows }, { data: templateRows }, { data: profile }] = await Promise.all([
    supabase.from("client_guides").select("*").eq("user_id", user.id).order("updated_at", { ascending: false }),
    supabase.from("guide_templates").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("profiles").select("business_name, logo_url, tier").eq("id", user.id).single(),
  ]);

  const isPro = profile?.tier === "pro";
  const businessName = (profile?.business_name as string | null) ?? "";
  const fallback = blankGuide(businessName);

  const guides: ClientGuide[] = (rows ?? []).map((g) => ({ ...g, content: normalizeGuide(g.content, fallback) }));

  // Starter text is handed out here, on the server: Pro starters only reach Pro accounts.
  const starters: Starter[] = STARTERS.map((s) => ({
    id: s.id,
    label: s.label,
    blurb: s.blurb,
    pro: s.pro,
    content: !s.pro
      ? freePreset(s.id as FreeStarterId, businessName)
      : isPro
      ? proPreset(s.id as ProStarterId, businessName)
      : null,
  }));

  // Aida's own templates (only ever sent to her account), then the user's saved ones.
  const myTemplates: MyTemplate[] = [
    ...(user.email === ADMIN_EMAIL ? AIDA_TEMPLATES.map((t) => ({ ...t, saved: false })) : []),
    ...(templateRows ?? []).map((t) => ({
      id: t.id as string,
      label: t.label as string,
      sessionType: t.session_type as string,
      content: normalizeGuide(t.content, fallback),
      saved: true,
    })),
  ];

  return (
    <div className="px-5 md:px-8 py-10 md:py-12">
      <p className="text-xs uppercase tracking-widest opacity-40 mb-4" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}>
        The Studio
      </p>
      <h1 className="text-4xl md:text-5xl font-light italic mb-2" style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}>
        Client Guides
      </h1>
      <p className="text-base opacity-50 mb-10 leading-relaxed max-w-lg" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}>
        A simple, beautiful page you send after someone books. What to wear, how the day goes, and what to send you, so they arrive calm and ready.
      </p>
      <GuideBuilder
        userId={user.id}
        isPro={isPro}
        savedGuides={guides}
        logoUrl={(profile?.logo_url as string | null) ?? null}
        starters={starters}
        myTemplates={myTemplates}
      />
    </div>
  );
}
