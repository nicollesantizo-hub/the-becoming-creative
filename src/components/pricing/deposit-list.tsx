"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase";
import { contractPayments, formatContractDate } from "@/lib/contract-payments";
import { fmt } from "@/lib/pricing";
import type { Contract } from "@/types/pricing";

const ink = "var(--charcoal)";
const body = "var(--font-body)";

export function DepositList({ contracts, userId }: { contracts: Contract[]; userId: string }) {
  const [rows, setRows] = useState(contracts);
  const [error, setError] = useState("");

  async function markReceived(c: Contract) {
    const pay = contractPayments(c);
    if (!confirm(`Mark the ${fmt(pay.deposit)} deposit from ${c.client_name || "this client"} as received?`)) return;
    const supabase = createClient();
    const paid = Math.max(pay.paid, pay.deposit);
    const { error: err } = await supabase.from("contracts").update({ amount_paid: paid }).eq("id", c.id!).eq("user_id", userId);
    if (err) { setError(err.message); return; }
    setRows((prev) => prev.map((r) => (r.id === c.id ? { ...r, amount_paid: paid } : r)));
  }

  if (rows.length === 0) {
    return (
      <div className="max-w-lg p-6 border-l-2" style={{ borderColor: "var(--clay)", backgroundColor: "var(--sand)" }}>
        <p className="text-sm leading-relaxed opacity-75 mb-4" style={{ color: ink, fontFamily: body }}>
          No deposits waiting. When you send a contract with a deposit, it shows up here.
        </p>
        <Link href="/studio/contracts" className="text-xs uppercase tracking-widest" style={{ color: "var(--clay)", fontFamily: body }}>
          Contracts →
        </Link>
      </div>
    );
  }

  const due = rows.filter((c) => contractPayments(c).dueAtSigning > 0);
  const received = rows.filter((c) => contractPayments(c).dueAtSigning === 0);

  return (
    <div className="flex flex-col gap-12 max-w-3xl">
      {error && <p className="text-sm" style={{ color: "var(--clay)", fontFamily: body }}>{error}</p>}
      {[
        { label: "Waiting on a deposit", list: due, waiting: true },
        { label: "Deposit received", list: received, waiting: false },
      ]
        .filter((g) => g.list.length > 0)
        .map((group) => (
          <section key={group.label} className="flex flex-col gap-3">
            <h2 className="text-xs uppercase tracking-widest opacity-45" style={{ color: ink, fontFamily: body }}>
              {group.label} · {group.list.length}
            </h2>
            <ul className="flex flex-col border-t" style={{ borderColor: "var(--border)" }}>
              {group.list.map((c) => {
                const pay = contractPayments(c);
                return (
                  <li key={c.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 border-b" style={{ borderColor: "var(--border)" }}>
                    <div className="flex-1 min-w-[200px]">
                      <p className="text-base" style={{ color: ink, fontFamily: body }}>{c.client_name || "Unnamed client"}</p>
                      <p className="text-xs opacity-45" style={{ color: ink, fontFamily: body }}>
                        {[c.package_name, c.session_date ? formatContractDate(c.session_date) : null, c.status === "signed" ? "Signed" : "Not signed yet"]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <span className="text-sm tabular-nums" style={{ color: ink, fontFamily: body }}>
                      {group.waiting ? `${fmt(pay.dueAtSigning)} due` : `${fmt(pay.deposit)} received`}
                    </span>
                    <div className="flex items-center gap-4 text-xs uppercase tracking-wider" style={{ fontFamily: body }}>
                      {group.waiting ? (
                        <>
                          <Link href={`/studio/invoices?fromContract=${c.id}&kind=deposit`} style={{ color: "var(--clay)" }} className="hover:opacity-70">
                            Send deposit invoice →
                          </Link>
                          <button onClick={() => markReceived(c)} className="opacity-50 hover:opacity-80" style={{ color: ink }}>
                            Mark received
                          </button>
                        </>
                      ) : (
                        <Link href="/studio/guides" style={{ color: "var(--clay)" }} className="hover:opacity-70">
                          Send their guide →
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
    </div>
  );
}
