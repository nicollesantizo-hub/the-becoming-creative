import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvoiceDocument, type InvoiceDocBiz } from "@/components/pricing/invoice-document";
import { createAdminClient } from "@/lib/supabase-admin";
import type { Invoice } from "@/types/pricing";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Invoice", robots: { index: false, follow: false } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// The client's own copy of an invoice, linked from the invoice email. The invoice's
// random id is the key, the same way a share link works. Drafts stay private.
export default async function ClientInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = createAdminClient();
  const { data: invoice } = await supabase.from("invoices").select("*").eq("id", id).neq("status", "draft").single();
  if (!invoice) notFound();

  const { data: profile } = await supabase
    .from("profiles")
    .select("business_name, contact_name, phone, website, tier, logo_url, payment_terms")
    .eq("id", (invoice as Invoice).user_id!)
    .single();

  return <InvoiceDocument inv={invoice as Invoice} biz={profile as InvoiceDocBiz | null} mode="client" />;
}
