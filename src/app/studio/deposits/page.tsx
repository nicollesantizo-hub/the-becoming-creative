import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { DepositList } from "@/components/pricing/deposit-list";
import type { Contract } from "@/types/pricing";

export default async function DepositsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/signin");

  // Every contract that asks for a deposit and has gone out to the client.
  const { data } = await supabase
    .from("contracts")
    .select("id, contract_number, client_name, package_name, session_date, price, deposit_amount, amount_paid, status")
    .eq("user_id", user.id)
    .in("status", ["sent", "signed"])
    .gt("deposit_amount", 0)
    .order("session_date", { ascending: true, nullsFirst: false });

  return (
    <div className="px-5 md:px-8 py-10 md:py-12">
      <p className="text-xs uppercase tracking-widest opacity-40 mb-4" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}>
        Before the shoot
      </p>
      <h1 className="text-4xl md:text-5xl font-light italic mb-2" style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}>
        Deposits
      </h1>
      <p className="text-base opacity-50 mb-10 leading-relaxed max-w-lg" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}>
        The deposit holds their date. Send the invoice, mark it received, and you&apos;re officially booked.
      </p>
      <DepositList contracts={(data ?? []) as Contract[]} userId={user.id} />
    </div>
  );
}
