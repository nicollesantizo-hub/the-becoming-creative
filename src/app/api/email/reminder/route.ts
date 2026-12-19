import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { sendInvoiceReminderEmail, type InvoiceBiz } from "@/lib/invoice-email";
import type { Invoice } from "@/types/pricing";

// One reminder per client, covering every invoice of theirs that's been sent but not paid.
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { clientEmail } = await request.json();
  if (!clientEmail || typeof clientEmail !== "string") {
    return NextResponse.json({ error: "Client email required" }, { status: 400 });
  }

  const [{ data: invoices }, { data: profile }] = await Promise.all([
    supabase.from("invoices").select("*").eq("user_id", user.id).eq("status", "sent").ilike("client_email", clientEmail.trim().replace(/[\\%_]/g, (c) => `\\${c}`)),
    supabase.from("profiles").select("business_name, contact_name, phone, website, logo_url, tier").eq("id", user.id).single(),
  ]);

  if (!invoices?.length) return NextResponse.json({ error: "No open invoices for this client" }, { status: 404 });

  await sendInvoiceReminderEmail(invoices as Invoice[], profile as InvoiceBiz | null, user.email);
  return NextResponse.json({ ok: true, count: invoices.length });
}
