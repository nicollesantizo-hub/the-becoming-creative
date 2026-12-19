// The invoice itself, shared by the photographer's print view (/print/invoice/[id])
// and the client's own copy (/i/[id]), so both always match.

import { LogoSeal, sealPadding } from "@/components/pricing/logo-seal";
import { PrintTrigger } from "@/components/pricing/print-trigger";
import { paymentMethodLabel, payButtonLabel, safeLink, splitPayHandles } from "@/lib/payment-methods";
import { CopyChip } from "@/components/pricing/copy-chip";
import type { Invoice } from "@/types/pricing";

export interface InvoiceDocBiz {
  business_name: string | null;
  contact_name: string | null;
  phone: string | null;
  website: string | null;
  tier: string | null;
  logo_url: string | null;
  payment_terms?: string | null;
}

export function InvoiceDocument({
  inv,
  biz,
  fallbackName,
  mode,
}: {
  inv: Invoice;
  biz: InvoiceDocBiz | null;
  fallbackName?: string | null;
  mode: "owner" | "client";
}) {
  const isPro = biz?.tier === "pro";
  const logoUrl = isPro ? biz?.logo_url ?? null : null;
  const payMethod = paymentMethodLabel(inv.payment_method);
  const payLink = isPro ? safeLink(inv.payment_link) : null;
  const lineItems = (inv.line_items ?? []).filter((i) => i.description?.trim());
  const total = lineItems.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const depositAmount = inv.deposit_amount ?? 0;
  const balanceDue = Math.max(0, total - depositAmount);
  const fmt = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

  const businessHeader = biz?.business_name || biz?.contact_name || fallbackName;
  const contactLine = [biz?.contact_name, biz?.phone].filter(Boolean).join("  ·  ");
  const pdfTitle = inv.client_name ? `Invoice — ${inv.client_name}` : inv.invoice_number || "Invoice";

  const formattedDate = inv.created_at
    ? new Date(inv.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "";

  const formattedDue = inv.due_date
    ? new Date(inv.due_date + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&family=DM+Serif+Display:ital@0;1&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        html, body {
          font-family: 'DM Sans', system-ui, sans-serif;
          font-size: 14px;
          line-height: 1.5;
          color: #111111;
          background: #ffffff;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        .header-band {
          background: #111111;
          padding: 18px 40px 16px;
        }

        .header-inner {
          max-width: 660px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .biz-name {
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 500;
          color: #ffffff;
          margin-bottom: 3px;
        }

        .biz-contact {
          font-size: 11px;
          color: rgba(255,255,255,0.45);
          line-height: 1.6;
        }

        .meta-right { text-align: right; }

        .meta-label {
          font-size: 9px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.3);
          margin-bottom: 3px;
        }

        .meta-date { font-size: 11px; color: rgba(255,255,255,0.45); }

        .page {
          position: relative;
          max-width: 660px;
          margin: 0 auto;
          padding: 28px 40px 36px;
        }
        .page.has-seal { padding-top: ${sealPadding(88)}px; }
        .header-band.has-seal { padding-bottom: 52px; }

        .pay { margin-top: 24px; padding: 18px 20px; border: 1px solid rgba(17,17,17,0.12); }
        .pay-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 6px; }
        .pay-method { font-size: 13px; font-weight: 500; color: #111111; }
        .copy-chip { display: inline-flex; align-items: center; gap: 6px; padding: 2px 4px 2px 8px; margin: 0 2px; border: 1px solid rgba(17,17,17,0.18); background: #fafafa; white-space: nowrap; vertical-align: baseline; }
        .copy-chip-value { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #111; letter-spacing: 0.02em; user-select: all; -webkit-user-select: all; }
        .copy-chip-btn { font-family: 'DM Sans', Arial, sans-serif; font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase; padding: 4px 8px; background: #111; color: #fff; border: none; cursor: pointer; }
        .pay-memo { margin: 12px 0 0; display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
        .pay-memo-label { font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; color: rgba(17,17,17,0.45); }
        .pay-body { font-size: 12px; color: rgba(17,17,17,0.6); line-height: 1.6; white-space: pre-wrap; }
        .pay-btn { display: inline-block; margin-top: 12px; background: #111111; color: #ffffff; text-decoration: none; padding: 11px 22px; font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; }
        .pay-url { display: none; margin-top: 8px; font-size: 10px; color: rgba(17,17,17,0.45); word-break: break-all; }

        @media (max-width: 560px) {
          .header-band { padding: 18px 22px 16px; }
          .header-band.has-seal { padding-bottom: 52px; }
          .page { padding: 24px 22px 28px; }
          .pay-head { flex-direction: column; gap: 2px; }
          .pay-btn { display: block; text-align: center; }
        }

        .back {
          display: inline-block;
          font-size: 11px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #111111;
          opacity: 0.3;
          text-decoration: none;
          margin-bottom: 20px;
        }
        .back:hover { opacity: 0.6; }

        .invoice-title {
          font-family: 'DM Serif Display', Georgia, serif;
          font-size: 30px;
          font-style: italic;
          font-weight: 400;
          color: #111111;
          line-height: 1.1;
          margin-bottom: 6px;
        }

        .client-meta {
          font-size: 12px;
          color: #111111;
          opacity: 0.4;
          margin-bottom: 22px;
        }

        .section-label {
          font-size: 10px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #111111;
          opacity: 0.28;
          margin-bottom: 10px;
        }

        .items {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 0;
        }

        .items tr { border-bottom: 1px solid #ebebeb; }
        .items tr:last-child { border-bottom: none; }

        .items td {
          padding: 8px 0;
          font-size: 12px;
        }

        .items td.amount {
          text-align: right;
          font-weight: 500;
          white-space: nowrap;
          padding-left: 24px;
        }

        .items td.label-col {
          color: #111111;
          opacity: 0.65;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-top: 14px;
          padding-top: 14px;
          border-top: 1.5px solid #111111;
        }

        .total-label {
          font-size: 10px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          opacity: 0.35;
        }

        .total-amount {
          font-family: 'DM Serif Display', Georgia, serif;
          font-size: 38px;
          font-style: italic;
          font-weight: 400;
          color: #111111;
          line-height: 1;
        }

        .due-row {
          margin-top: 16px;
          padding: 10px 16px;
          background: #f5f5f5;
          font-size: 12px;
          color: #111111;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .due-label {
          font-size: 10px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          opacity: 0.4;
        }

        .due-date {
          font-weight: 500;
          opacity: 0.7;
        }

        .due-callout {
          margin-top: 16px;
          padding: 12px 16px;
          border: 1px solid rgba(17,17,17,0.18);
          color: #111111;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }
        .due-callout-label {
          font-size: 10px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          opacity: 0.55;
        }
        .due-callout-date {
          font-family: 'DM Serif Display', Georgia, serif;
          font-size: 18px;
          font-style: italic;
          line-height: 1.1;
          text-align: right;
        }
        .meta-due {
          margin-top: 4px;
          font-size: 11px;
          color: rgba(255,255,255,0.75);
        }

        @media (max-width: 560px) {
          .due-callout { flex-direction: column; align-items: flex-start; gap: 4px; }
          .due-callout-date { text-align: left; }
        }

        .notes { margin-top: 24px; }

        .notes-body {
          font-size: 12px;
          line-height: 1.6;
          color: #111111;
          opacity: 0.65;
          white-space: pre-wrap;
        }

        .terms { margin-top: 22px; }

        .terms-body {
          font-size: 11px;
          line-height: 1.7;
          color: #111111;
          opacity: 0.45;
          white-space: pre-wrap;
        }

        .footer {
          margin-top: 24px;
          font-size: 10px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #111111;
          opacity: 0.15;
          text-align: center;
        }

        @media print {
          .copy-chip-btn { display: none !important; }
          .copy-chip { border: none; background: none; padding: 0; }
          html { height: auto !important; min-height: 0 !important; overflow: visible !important; }
          body {
            display: block !important;
            min-height: 0 !important;
            height: auto !important;
            overflow: visible !important;
            background: white !important;
            flex: none !important;
          }
          .back { display: none; }
          .header-band { margin: 0; }
          .no-print { display: none !important; }
          .pay-url { display: block !important; }
          .header-band, .page { display: block !important; }
        }
      `}</style>

      {/* Dark header band */}
      <div className={`header-band ${logoUrl ? "has-seal" : ""}`}>
        <div className="header-inner">
          <div>
            <p className="biz-name">{businessHeader}</p>
            <p className="biz-contact">
              {contactLine}
              {biz?.website && <><br />{biz.website}</>}
            </p>
          </div>
          <div className="meta-right">
            <p className="meta-label">Invoice</p>
            {inv.invoice_number && <p className="meta-date">{inv.invoice_number}</p>}
            {formattedDate && <p className="meta-date" style={{ opacity: 0.6 }}>{formattedDate}</p>}
            {formattedDue && <p className="meta-due">Due {formattedDue}</p>}
          </div>
        </div>
      </div>

      <div className={`page ${logoUrl ? "has-seal" : ""}`}>
        {logoUrl && <LogoSeal src={logoUrl} alt={businessHeader ?? ""} size={88} />}
        {mode === "owner" && <a href="/studio/invoices" className="back">← Back to invoices</a>}

        {/* Title + client */}
        <h1 className="invoice-title">{inv.session_name || inv.client_name || "Invoice"}</h1>
        <p className="client-meta">
          {[inv.client_business || null, inv.client_name, inv.client_email].filter(Boolean).join("  ·  ")}
        </p>

        {/* Line items */}
        {lineItems.length > 0 && (
          <div style={{ marginBottom: "0" }}>
            <p className="section-label">Services</p>
            <table className="items">
              <tbody>
                {lineItems.map((item, i) => (
                  <tr key={i}>
                    <td className="label-col">{item.description}</td>
                    <td className="amount">{fmt(Number(item.amount) || 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Total */}
        <div className="total-row">
          <span className="total-label">{depositAmount > 0 ? "Total" : "Total Due"}</span>
          <span className="total-amount">{fmt(total)}</span>
        </div>

        {/* Deposit + balance */}
        {depositAmount > 0 && (
          <div className="due-row">
            <span className="due-label">Deposit received</span>
            <span className="due-date">{fmt(depositAmount)}</span>
          </div>
        )}
        {depositAmount > 0 && (
          <div className="due-row" style={{ background: "transparent", padding: "10px 16px 0" }}>
            <span className="due-label" style={{ opacity: 0.6 }}>Balance due</span>
            <span className="due-date" style={{ opacity: 1, fontWeight: 600 }}>{fmt(balanceDue)}</span>
          </div>
        )}

        {/* Due date: the one thing the client must not miss */}
        {formattedDue && (
          <div className="due-callout">
            <span className="due-callout-label">Payment due by</span>
            <span className="due-callout-date">{formattedDue}</span>
          </div>
        )}

        {/* How to pay */}
        {(payMethod || payLink || inv.payment_instructions?.trim()) && (
          <div className="pay">
            <div className="pay-head">
              <p className="section-label" style={{ margin: 0 }}>How to pay</p>
              {payMethod && <span className="pay-method">{payMethod}</span>}
            </div>
            {inv.payment_instructions?.trim() && (
              <p className="pay-body">
                {mode === "client"
                  ? splitPayHandles(inv.payment_instructions).map((p, i) =>
                      p.copy ? <CopyChip key={i} value={p.copy} label={p.text} /> : <span key={i}>{p.text}</span>)
                  : inv.payment_instructions}
              </p>
            )}
            {mode === "client" && inv.invoice_number && (
              <p className="pay-memo">
                <span className="pay-memo-label">Invoice no. for your memo</span>
                <CopyChip value={inv.invoice_number} />
              </p>
            )}
            {payLink && (
              <>
                <a href={payLink} className="pay-btn">{payButtonLabel(inv.payment_method)}</a>
                <span className="pay-url">{payLink}</span>
              </>
            )}
          </div>
        )}

        {/* Notes */}
        {inv.notes?.trim() && (
          <div className="notes">
            <p className="section-label" style={{ marginBottom: "8px" }}>Notes</p>
            <div className="notes-body">{inv.notes}</div>
          </div>
        )}


        <p className="footer">{businessHeader}</p>
      </div>
      {/* Last in the page so on phones it lands after the invoice; on wider screens it floats top-right. */}
      <PrintTrigger title={pdfTitle} label={mode === "client" ? "Save as PDF" : "Save PDF"} />
    </>
  );
}
