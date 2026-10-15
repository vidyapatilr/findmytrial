import { createServerFn } from "@tanstack/react-start";

type Input = { briefTitle: string; briefSummary: string; eligibilityCriteria: string };

export const getTrialSummary = createServerFn({ method: "POST" })
  .inputValidator((d: Input) => ({
    briefTitle: String(d?.briefTitle ?? "").slice(0, 500),
    briefSummary: String(d?.briefSummary ?? "").slice(0, 5000),
    eligibilityCriteria: String(d?.eligibilityCriteria ?? "").slice(0, 3000),
  }))
  .handler(async ({ data }) => {
    const key = process.env["OPENROUTER_API_KEY"];
    if (!key) throw new Error("Summary service is not configured.");
    const prompt = `You are helping someone understand a clinical trial listing. Rewrite the following information in plain English for someone with no scientific background. Be warm, clear, and honest. Do not give health advice or make any recommendation about whether someone should join a trial.
TRIAL NAME: ${data.briefTitle}
WHAT THIS STUDY IS ABOUT: ${data.briefSummary}
WHO CAN JOIN (raw eligibility criteria): ${data.eligibilityCriteria}
Please write:
1. WHAT THIS STUDY IS TESTING (2-3 sentences, plain English)
2. WHO THIS MIGHT BE FOR (key requirements in plain language, bullet points, avoid jargon)
3. WHO CANNOT JOIN (main exclusions, plain language, bullet points, keep it short)
4. QUESTIONS TO ASK YOUR CARE TEAM (3-5 questions someone could bring to their next appointment)
Keep each section brief. Replace all scientific jargon with plain language. If something is unclear, say so honestly. End with: 'This summary is for informational purposes only and is not health advice. Always speak with your care team before making any decisions.'`;
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "anthropic/claude-sonnet-4-5", messages: [{ role: "user", content: prompt }] }),
    });
    if (!res.ok) {
      console.error("OpenRouter error", res.status, await res.text());
      throw new Error("We couldn't create a summary right now.");
    }
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return { summary: json.choices?.[0]?.message?.content ?? "" };
  });

export type SummarySections = { testing: string; for: string; cannot: string; questions: string; note: string };

export function splitSummary(text: string): SummarySections {
  const clean = text.replace(/\*\*/g, "").replace(/^#+\s*/gm, "");
  const re = /^\s*(?:\d\.\s*)?(WHAT THIS STUDY IS TESTING|WHO THIS MIGHT BE FOR|WHO CANNOT JOIN|QUESTIONS TO ASK YOUR CARE TEAM)[^\n]*\n?/gim;
  const parts: Record<string, string> = {};
  const marks = [...clean.matchAll(re)];
  marks.forEach((m, i) => {
    const start = m.index! + m[0].length;
    const end = i + 1 < marks.length ? marks[i + 1]!.index! : clean.length;
    parts[m[1]!.toUpperCase()] = clean.slice(start, end).trim();
  });
  let q = parts["QUESTIONS TO ASK YOUR CARE TEAM"] ?? "";
  let note = "";
  const ni = q.search(/This summary is for informational/i);
  if (ni >= 0) { note = q.slice(ni).replace(/[*_'"]+\s*$/g, "").trim(); q = q.slice(0, ni).trim(); }
  return {
    testing: parts["WHAT THIS STUDY IS TESTING"] ?? (marks.length ? "" : clean),
    for: parts["WHO THIS MIGHT BE FOR"] ?? "",
    cannot: parts["WHO CANNOT JOIN"] ?? "",
    questions: q.replace(/(\s*(-{3,}|\*+|_+)\s*)+$/, "").trim(),
    note,
  };
}

export type RenderLine = { text: string; bullet: boolean };

// Turns "1. foo", "- foo", "* foo", "• foo" into bullet rows; plain prose stays prose.
export function toRenderLines(text: string): RenderLine[] {
  return (text || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
      return m ? { text: m[1]!.trim(), bullet: true } : { text: l, bullet: false };
    });
}
