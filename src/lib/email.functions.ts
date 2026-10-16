import { createServerFn } from "@tanstack/react-start";
import { toRenderLines } from "@/lib/summary.functions";

type Input = {
  toEmail: string;
  trialName: string;
  phase: string;
  status: string;
  location: string;
  testing: string;
  forWhom: string;
  cannot: string;
  questions: string;
};

const RESEND_URL = "https://api.resend.com/emails";

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function section(title: string, text: string) {
  const rows = toRenderLines(text);
  if (!rows.length) rows.push({ text: "Not clearly stated in the listing.", bullet: false });
  const out: string[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (!bullets.length) return;
    out.push(`<ul style="margin:0 0 8px;padding-left:20px;line-height:1.7">${bullets.map((q) => `<li style="margin-bottom:8px">${escapeHtml(q)}</li>`).join("")}</ul>`);
    bullets = [];
  };
  for (const r of rows) {
    if (r.bullet) { bullets.push(r.text); continue; }
    flush();
    out.push(`<p style="margin:0 0 8px;line-height:1.7">${escapeHtml(r.text)}</p>`);
  }
  flush();
  return `
    <h2 style="margin:28px 0 8px;font-size:17px;color:#2D5A4A">${escapeHtml(title)}</h2>
    ${out.join("")}`;
}

export const sendTrialQuestions = createServerFn({ method: "POST" })
  .inputValidator((d: Input) => ({
    toEmail: String(d?.toEmail ?? "").trim().slice(0, 320),
    trialName: String(d?.trialName ?? "").slice(0, 500),
    phase: String(d?.phase ?? "").slice(0, 100),
    status: String(d?.status ?? "").slice(0, 100),
    location: String(d?.location ?? "").slice(0, 500),
    testing: String(d?.testing ?? "").slice(0, 8000),
    forWhom: String(d?.forWhom ?? "").slice(0, 8000),
    cannot: String(d?.cannot ?? "").slice(0, 8000),
    questions: String(d?.questions ?? "").slice(0, 8000),
  }))
  .handler(async ({ data }) => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.toEmail)) {
      return { success: false as const, error: "Please enter a valid email address." };
    }
    const resendKey = process.env["RESEND_API_KEY"];
    if (!resendKey) {
      console.error("Email service is not configured.");
      return { success: false as const, error: "Email service is not configured." };
    }

    const html = `
      <div style="font-family:Helvetica,Arial,sans-serif;max-width:560px;color:#2D2D2D">
        <p>Hello,</p>
        <p>Here is the FindMyTrial summary you saved. We hope it helps you feel prepared for your next conversation with your care team.</p>
        <h1 style="margin:24px 0 4px;font-size:20px;line-height:1.4;color:#2D2D2D">${escapeHtml(data.trialName)}</h1>
        <p style="margin:0;color:#6B6560">${escapeHtml([data.phase, data.status].filter(Boolean).join(" · "))}</p>
        ${data.location ? `<p style="margin:8px 0 0;color:#6B6560">Nearest location: ${escapeHtml(data.location)}</p>` : ""}
        ${section("In Plain English", data.testing)}
        ${section("Who This Might Be For", data.forWhom)}
        ${section("Who Cannot Join", data.cannot)}
        ${section("Questions to Ask Your Care Team", data.questions)}
        <p style="margin-top:28px;font-size:13px;color:#6B6560">This summary is for informational purposes only and is not health advice. Always speak with your care team before making any decisions.</p>
        <p style="font-size:13px;color:#6B6560">Source: ClinicalTrials.gov — Sent via FindMyTrial</p>
      </div>`;

    const res = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: "FindMyTrial <onboarding@resend.dev>",
        to: [data.toEmail],
        subject: `Your FindMyTrial summary: ${data.trialName}`,
        html,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error(`Resend request failed [${res.status}]: ${body}`);
      return { success: false as const, error: "Unable to send email right now." };
    }
    return { success: true as const };
  });
