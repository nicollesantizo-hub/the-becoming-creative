import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { getResend, FROM } from "@/lib/resend";
import { blankQuestionnaire } from "@/lib/questionnaires/starters";
import { normalizeQuestionnaire, type AnswerItem } from "@/lib/questionnaires/types";

const MAX_ANSWER = 5000;
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// A client answering a questionnaire at /f/[token]. No login: the token is the key,
// and the answers are written with the service-role client.
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  // Honeypot filled in: pretend it worked.
  if (clip(body.website, 200)) return NextResponse.json({ ok: true });

  const token = clip(body.token, 200);
  const name = clip(body.name, 200);
  const email = clip(body.email, 320);
  const phone = clip(body.phone, 60);
  if (!token || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please add your name and a valid email." }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: q } = await supabase.from("questionnaires").select("id, user_id, title, content").eq("share_token", token).single();
  if (!q) return NextResponse.json({ error: "This questionnaire isn't available anymore." }, { status: 404 });

  const content = normalizeQuestionnaire(q.content, blankQuestionnaire());
  const raw = (body.answers && typeof body.answers === "object" ? body.answers : {}) as Record<string, unknown>;

  // Only questions that are really on this questionnaire, frozen with their wording.
  const answers: AnswerItem[] = [];
  for (const s of content.sections) {
    for (const f of s.fields) {
      const v = raw[f.id];
      let value = "";
      if (f.kind === "multi") {
        const picked = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && f.options.includes(x)) : [];
        value = picked.join(", ");
      } else if (f.kind === "single") {
        value = typeof v === "string" && f.options.includes(v) ? v : "";
      } else {
        value = clip(v, MAX_ANSWER);
      }
      answers.push({ section: s.title, label: f.label, value });
    }
  }

  const { error } = await supabase.from("questionnaire_responses").insert({
    questionnaire_id: q.id,
    user_id: q.user_id,
    client_name: name,
    client_email: email,
    client_phone: phone,
    answers,
  });
  if (error) return NextResponse.json({ error: "Couldn't save your answers. Please try again." }, { status: 500 });

  // Let the photographer know. A failed email never loses the answers: they're saved above.
  try {
    const { data: owner } = await supabase.auth.admin.getUserById(q.user_id);
    const to = owner?.user?.email;
    if (to) {
      const rows = answers
        .filter((a) => a.value)
        .map(
          (a) => `
          <p style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.15em; opacity: 0.45; margin: 22px 0 6px;">${esc(a.label)}</p>
          <p style="font-size: 15px; line-height: 1.7; margin: 0; white-space: pre-line;">${esc(a.value)}</p>`
        )
        .join("");
      await getResend().emails.send({
        from: FROM,
        to,
        replyTo: email,
        subject: `New answers from ${name} · ${q.title || "Questionnaire"}`,
        html: `
          <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; padding: 40px 24px; color: #2c2c2c;">
            <p style="font-size: 13px; text-transform: uppercase; letter-spacing: 0.15em; opacity: 0.4; margin-bottom: 24px;">The Becoming Creative</p>
            <h1 style="font-size: 24px; font-weight: 300; font-style: italic; margin-bottom: 8px;">${esc(name)} answered your questionnaire.</h1>
            <p style="font-size: 13px; opacity: 0.5; margin-bottom: 8px;">${esc(q.title || "")}</p>
            <p style="font-size: 14px; margin-bottom: 24px;">${esc(email)}${phone ? ` · ${esc(phone)}` : ""}</p>
            ${rows}
            <p style="margin-top: 36px;"><a href="https://thebecomingcreative.com/studio/questionnaires" style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.15em; color: #555555; text-decoration: none;">Open in The Studio →</a></p>
            <p style="font-size: 12px; opacity: 0.45; margin-top: 16px;">Reply to this email to write back to ${esc(name)} directly.</p>
          </div>
        `,
      });
    }
  } catch {
    // Answers are saved; the photographer will still see them in The Studio.
  }

  return NextResponse.json({ ok: true });
}
