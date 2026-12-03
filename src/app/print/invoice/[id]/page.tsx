import { redirect } from "next/navigation";
import { InvoiceDocument, type InvoiceDocBiz } from "@/components/pricing/invoice-document";
import { createClient } from "@/lib/supabase-server";
import type { Invoice } from "@/types/pricing";

export default async function InvoicePrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/signin");

  const [{ data: invoice }, { data: profile }] = await Promise.all([
    supabase.from("invoices").select("*").eq("id", id).eq("user_id", user.id).single(),
    supabase.from("profiles").select("business_name, contact_name, phone, website, tier, logo_url, payment_terms").eq("id", user.id).single(),
  ]);

  if (!invoice) redirect("/studio/invoices");

  return <InvoiceDocument inv={invoice as Invoice} biz={profile as InvoiceDocBiz | null} fallbackName={user.email} mode="owner" />;
}
