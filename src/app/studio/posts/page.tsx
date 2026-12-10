import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { PostMaker } from "@/components/posts/post-maker";
import { AIDA_POST_TEMPLATES } from "@/lib/posts/aida-templates";

const ADMIN_EMAIL = "aida@aidavisuals.com";

export const metadata = {
  title: "Post Maker — The Becoming Creative",
};

export default async function PostMakerPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/signin");

  const { data: profile } = await supabase.from("profiles").select("tier, logo_url").eq("id", user.id).single();
  const isPro = profile?.tier === "pro";

  return (
    <div className="px-5 md:px-8 py-10 md:py-12">
      <p className="text-xs uppercase tracking-widest opacity-40 mb-4" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}>
        The Studio
      </p>
      <h1 className="text-4xl md:text-5xl font-light italic mb-2" style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}>
        Post Maker
      </h1>
      <p className="text-base opacity-50 mb-10 leading-relaxed max-w-lg" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}>
        Tell a session&apos;s story the way you saw it. Bring your photos, frame each one with care, add a few words of your own, and take it straight to Instagram.
      </p>
      <PostMaker
        isPro={isPro}
        ownerTemplates={user.email === ADMIN_EMAIL ? AIDA_POST_TEMPLATES : []}
        studioLogoUrl={(profile?.logo_url as string | null) ?? null}
      />
    </div>
  );
}
