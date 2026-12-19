// Server-only: the invoice email a client receives. Used by the "Send to client"
// button and by the monthly recurring run, so both send the same thing.

import { getResend, FROM } from "@/lib/resend";
import { paymentMethodLabel, payButtonLabel, safeLink, splitPayHandles } from "@/lib/payment-methods";
import type { Invoice } from "@/types/pricing";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export interface InvoiceBiz {
  business_name: string | null;
  contact_name: string | null;
  phone: string | null;
  website: string | null;
  logo_url?: string | null;
  tier?: string | null;
}

export async function sendInvoiceEmail(inv: Invoice, biz: InvoiceBiz | null, replyTo: string | undefined) {
  const businessName = biz?.business_name || biz?.contact_name || replyTo || "";
  const lineItems = (inv.line_items ?? []).filter((i) => i.description?.trim());
  const total = lineItems.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const depositAmount = inv.deposit_amount ?? 0;
  const balanceDue = Math.max(0, total - depositAmount);
  const fmt = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

  const formattedDue = inv.due_date
    ? new Date(inv.due_date + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : null;

  const logoUrl = biz?.tier === "pro" ? safeLink(biz.logo_url) : null;
  const payMethod = paymentMethodLabel(inv.payment_method);
  const payLink = biz?.tier === "pro" ? safeLink(inv.payment_link) : null;
  const payInstructions = inv.payment_instructions?.trim() ?? "";
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.thebecomingcreative.com";
  const viewUrl = inv.id ? `${site}/i/${inv.id}` : null;
  const payHtml =
    payMethod || payLink || payInstructions
      ? `
        <div style="margin-top: 24px; padding: 20px; border: 1px solid #e5e5e5;">
          <p style="font-size: 10px; letter-spacing: 0.22em; text-transform: uppercase; opacity: 0.4; margin: 0 0 6px;">How to pay</p>
          ${payMethod ? `<p style="font-size: 15px; margin: 0 0 6px; color: #111111;">${payMethod}</p>` : ""}
          ${payInstructions ? `<p style="font-size: 13px; line-height: 1.6; opacity: 0.65; margin: 0; white-space: pre-wrap;">${escapeHtml(payInstructions)}</p>` : ""}
          ${
            payLink
              ? `<a href="${payLink}" style="display: inline-block; margin-top: 14px; background: #111111; color: #ffffff; text-decoration: none; padding: 14px 28px; font-size: 12px; letter-spacing: 0.15em; text-transform: uppercase; font-family: 'DM Sans', Arial, sans-serif;">${payButtonLabel(inv.payment_method)}</a>`
              : ""
          }
        </div>`
      : "";

  const lineItemsHtml = lineItems.map((item) => `
    <tr>
      <td style="padding: 8px 0; font-size: 13px; color: #444444; border-bottom: 1px solid #eeeeee;">${item.description}</td>
      <td style="padding: 8px 0; font-size: 13px; text-align: right; font-weight: 500; color: #111111; border-bottom: 1px solid #eeeeee; padding-left: 24px;">${fmt(Number(item.amount) || 0)}</td>
    </tr>
  `).join("");

  const resend = getResend();
  await resend.emails.send({
    from: FROM,
    to: inv.client_email,
    // letters@ has no inbox — client replies go straight to the photographer.
    replyTo,
    subject: `Invoice from ${businessName}${inv.invoice_number ? ` — ${inv.invoice_number}` : ""}${formattedDue ? ` · due ${formattedDue}` : ""}`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; padding: 40px 24px; color: #2c2c2c;">
        ${logoUrl ? `<div style="text-align: center; margin-bottom: 28px;"><img src="${logoUrl}" alt="${escapeHtml(businessName)}" width="96" height="96" style="width: 96px; height: 96px; object-fit: contain;" /></div>` : ""}
        <p style="font-size: 13px; text-transform: uppercase; letter-spacing: 0.15em; opacity: 0.4; margin-bottom: 24px;">${businessName}</p>
        <h1 style="font-size: 28px; font-weight: 300; font-style: italic; margin-bottom: 6px; line-height: 1.2;">
          ${inv.session_name || "Invoice"}
        </h1>
        <p style="font-size: 12px; opacity: 0.4; margin-bottom: ${formattedDue ? "6px" : "32px"};">${[inv.invoice_number, inv.client_business].filter(Boolean).join("  ·  ") || "&nbsp;"}</p>
        ${formattedDue ? `<p style="font-size: 12px; font-weight: 500; color: #555555; margin: 0 0 32px; font-family: 'DM Sans', Arial, sans-serif;">Due ${formattedDue}</p>` : ""}

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 0;">
          <tbody>
            ${lineItemsHtml}
          </tbody>
        </table>

        <div style="margin-top: 16px; padding-top: 16px; border-top: 1.5px solid #111111; display: flex; justify-content: space-between; align-items: baseline;">
          <span style="font-size: 10px; letter-spacing: 0.22em; text-transform: uppercase; opacity: 0.35;">${depositAmount > 0 ? "Total" : "Total Due"}</span>
          <span style="font-family: Georgia, serif; font-size: 34px; font-style: italic; font-weight: 400; color: #111111; line-height: 1;">${fmt(total)}</span>
        </div>

        ${depositAmount > 0 ? `
          <div style="margin-top: 12px; padding: 10px 16px; background: #f5f5f5; font-size: 12px; display: flex; justify-content: space-between;">
            <span style="font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; opacity: 0.4;">Deposit received</span>
            <span style="font-weight: 500; opacity: 0.7;">${fmt(depositAmount)}</span>
          </div>
          <div style="margin-top: 6px; padding: 0 16px; font-size: 12px; display: flex; justify-content: space-between;">
            <span style="font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; opacity: 0.5;">Balance due</span>
            <span style="font-weight: 600;">${fmt(balanceDue)}</span>
          </div>
        ` : ""}

        ${formattedDue ? `
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top: 16px; border: 1px solid #d6d6d6; border-collapse: collapse;">
            <tr>
              <td style="padding: 12px 16px; font-family: 'DM Sans', Arial, sans-serif; font-size: 10px; letter-spacing: 0.2em; text-transform: uppercase; color: #777777;">Payment due by</td>
              <td style="padding: 12px 16px; text-align: right; font-family: Georgia, serif; font-size: 18px; font-style: italic; color: #111111;">${formattedDue}</td>
            </tr>
          </table>
        ` : ""}

        ${payHtml}

        ${inv.notes?.trim() ? `
          <div style="margin-top: 28px;">
            <p style="font-size: 13px; line-height: 1.7; opacity: 0.65; white-space: pre-wrap;">${inv.notes}</p>
          </div>
        ` : ""}

        ${viewUrl ? `
          <p style="margin-top: 28px; font-size: 13px; line-height: 1.6; color: #555555;">
            <a href="${viewUrl}" style="color: #111111; text-decoration: underline;">View or save this invoice as a PDF</a> for your records.
          </p>
        ` : ""}

        <hr style="margin: 36px 0 20px; border: none; border-top: 1px solid #eeeeee;" />
        <p style="font-size: 11px; opacity: 0.3; line-height: 1.6;">${businessName}${biz?.phone ? ` · ${biz.phone}` : ""}${biz?.website ? ` · ${biz.website}` : ""}</p>
      </div>
    `,
  });

}

// A gentle, automated-feeling nudge for every open invoice a client has, in one
// email rather than one per invoice. Reads like an account statement, not a chase.
export async function sendInvoiceReminderEmail(invoices: Invoice[], biz: InvoiceBiz | null, replyTo: string | undefined) {
  if (!invoices.length) return;
  const { to, subject, html } = buildInvoiceReminderEmail(invoices, biz, replyTo);
  await getResend().emails.send({ from: FROM, to, replyTo, subject, html });
}

export function buildInvoiceReminderEmail(invoices: Invoice[], biz: InvoiceBiz | null, replyTo: string | undefined) {
  const businessName = biz?.business_name || biz?.contact_name || replyTo || "";
  const fmt = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.thebecomingcreative.com";
  const today = new Date(); today.setHours(0, 0, 0, 0);

  const rows = [...invoices]
    .sort((a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") || (a.invoice_number ?? "").localeCompare(b.invoice_number ?? ""))
    .map((inv) => {
      const total = (inv.line_items ?? []).reduce((s, i) => s + (Number(i.amount) || 0), 0);
      const balance = Math.max(0, total - (inv.deposit_amount ?? 0));
      const due = inv.due_date ? new Date(inv.due_date + "T00:00:00") : null;
      const pastDue = !!due && due < today;
      return { inv, balance, due, pastDue };
    });
  const outstanding = rows.reduce((s, r) => s + r.balance, 0);
  const pastDueCount = rows.filter((r) => r.pastDue).length;
  const dateFmt = (d: Date) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  const rowPay = (inv: Invoice, balance: number) => {
    const link = biz?.tier === "pro" ? safeLink(inv.payment_link) : null;
    return link
      ? `<a href="${link}" style="display: inline-block; margin-right: 14px; background: #111111; color: #ffffff; text-decoration: none; padding: 10px 18px; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; font-family: 'DM Sans', Arial, sans-serif; vertical-align: middle;">Pay ${fmt(balance)} by card</a>`
      : "";
  };
  const rowsHtml = rows.map(({ inv, balance, due, pastDue }) => `
    <tr>
      <td style="padding: 14px 0; border-bottom: 1px solid #eeeeee; vertical-align: top;">
        <p style="margin: 0; font-size: 14px; color: #111111;">${escapeHtml(inv.session_name || "Invoice")}</p>
        ${due ? `<p style="margin: 4px 0 0; font-family: 'DM Sans', Arial, sans-serif; font-size: 11px; color: ${pastDue ? "#555555" : "#888888"};">${pastDue ? "Was due" : "Due"} ${dateFmt(due)}</p>` : ""}
        ${inv.invoice_number ? `<p style="margin: 10px 0 0; font-family: 'DM Sans', Arial, sans-serif; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: #999999;">Invoice no.&nbsp; <span style="display: inline-block; padding: 4px 8px; border: 1px solid #d6d6d6; background: #fafafa; font-family: Menlo, Consolas, 'Courier New', monospace; font-size: 13px; letter-spacing: 0.02em; text-transform: none; color: #111111; -webkit-user-select: all; user-select: all;">${escapeHtml(inv.invoice_number)}</span></p>` : ""}
        <p style="margin: 12px 0 0;">
          ${rowPay(inv, balance)}
          ${inv.id ? `<a href="${site}/i/${inv.id}" style="display: inline-block; font-family: 'DM Sans', Arial, sans-serif; font-size: 11px; color: #111111; text-decoration: underline; vertical-align: middle;">View invoice</a>` : ""}
        </p>
      </td>
      <td style="padding: 14px 0 14px 24px; border-bottom: 1px solid #eeeeee; text-align: right; vertical-align: top; font-size: 15px; color: #111111; white-space: nowrap;">${fmt(balance)}</td>
    </tr>`).join("");

  // Other ways to pay come from the most recent open invoice. Card buttons live on
  // each invoice above, so every button pays exactly the amount beside it.
  const latest = [...invoices].sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""))[0];
  const payMethod = paymentMethodLabel(latest.payment_method);
  const payInstructions = latest.payment_instructions?.trim() ?? "";
  const instructionsHtml = splitPayHandles(payInstructions).map((p) =>
    p.copy
      ? `<span style="display: inline-block; padding: 2px 7px; border: 1px solid #d6d6d6; background: #fafafa; font-family: Menlo, Consolas, 'Courier New', monospace; font-size: 13px; color: #111111; -webkit-user-select: all; user-select: all;">${escapeHtml(p.copy)}</span>`
      : escapeHtml(p.text)).join("");
  const payHtml = payMethod || payInstructions ? `
    <div style="margin-top: 28px; padding: 20px; border: 1px solid #e5e5e5;">
      <p style="font-size: 10px; letter-spacing: 0.22em; text-transform: uppercase; opacity: 0.4; margin: 0 0 6px;">${rows.some((r) => biz?.tier === "pro" && safeLink(r.inv.payment_link)) ? "Or pay another way" : "How to pay"}</p>
      ${payMethod ? `<p style="font-size: 15px; margin: 0 0 6px; color: #111111;">${payMethod}</p>` : ""}
      ${payInstructions ? `<p style="font-size: 13px; line-height: 1.8; color: #666666; margin: 0; white-space: pre-wrap;">${instructionsHtml}</p>` : ""}
    </div>` : "";

  const logoUrl = biz?.tier === "pro" ? safeLink(biz?.logo_url) : null;
  const count = rows.length;
  const openLine = count === 1 ? "an invoice is still open on your account" : `${count} invoices are still open on your account`;
  const pastDueLine =
    pastDueCount === 0 ? "" :
    count === 1 ? ", and it's now past its due date" :
    pastDueCount === count ? ", all now past their due dates" :
    `, ${pastDueCount === 1 ? "one" : pastDueCount} of them now past due`;
  const subject = `Reminder: ${count === 1 ? "an open invoice" : `${count} open invoices`} from ${businessName}`;

  return {
    to: latest.client_email,
    subject,
    html: `
      <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; padding: 40px 24px; color: #2c2c2c;">
        ${logoUrl ? `<div style="text-align: center; margin-bottom: 28px;"><img src="${logoUrl}" alt="${escapeHtml(businessName)}" width="96" height="96" style="width: 96px; height: 96px; object-fit: contain;" /></div>` : ""}
        <p style="font-size: 13px; text-transform: uppercase; letter-spacing: 0.15em; opacity: 0.4; margin-bottom: 24px;">${escapeHtml(businessName)}</p>
        <h1 style="font-size: 26px; font-weight: 300; font-style: italic; margin: 0 0 14px; line-height: 1.25;">A quick reminder</h1>
        <p style="font-size: 14px; line-height: 1.7; color: #555555; margin: 0 0 28px;">
          Hi${latest.client_name ? ` ${escapeHtml(latest.client_name.split(" ")[0])}` : ""}, this is a friendly note that ${openLine}${pastDueLine}. Everything you need is below.
        </p>

        <table style="width: 100%; border-collapse: collapse;"><tbody>${rowsHtml}</tbody></table>

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top: 16px; border-top: 1.5px solid #111111; border-collapse: collapse;">
          <tr>
            <td style="padding-top: 16px; font-size: 10px; letter-spacing: 0.22em; text-transform: uppercase; color: #999999; font-family: 'DM Sans', Arial, sans-serif;">Total open</td>
            <td style="padding-top: 16px; text-align: right; font-size: 32px; font-style: italic; color: #111111; line-height: 1;">${fmt(outstanding)}</td>
          </tr>
        </table>

        ${payHtml}

        <p style="margin-top: 28px; font-size: 13px; line-height: 1.7; color: #777777;">
          Already sent it? Thank you, and please disregard this note. Payments can take a day or two to show up on our side.
        </p>

        <hr style="margin: 36px 0 20px; border: none; border-top: 1px solid #eeeeee;" />
        <p style="font-size: 11px; opacity: 0.35; line-height: 1.6;">
          This is an automated reminder sent on behalf of ${escapeHtml(businessName)}.${replyTo ? " Questions? Just reply to this email." : ""}
        </p>
      </div>
    `,
  };
}
