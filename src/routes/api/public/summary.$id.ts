import { createFileRoute } from "@tanstack/react-router";
import { buildSummaryPrompt, buildQuestionsSpellingPrompt, QUESTIONS_SPELLING_VERSION } from "@/lib/summary-prompt";
import { questionSection, replaceQuestions } from "@/lib/summary-questions";
import { logLoadingTiming } from "@/lib/loading-timing";
import { summaryMatchesUpdate } from "@/lib/summary-cache";

// Public: trial listings and their summaries are public data. The server reads
// the trial itself from ClinicalTrials.gov, so callers can only pick a trial ID —
// they can never inject text into a remembered summary.
export const Route = createFileRoute("/api/public/summary/$id")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: async ({ params }) => {
        const started = performance.now();
        const id = params.id.toUpperCase();
        if (!/^NCT\d{8}$/.test(id)) return new Response("Invalid trial ID", { status: 400 });
        const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
        const supabaseAdmin = admin;
        const registryStarted = performance.now();
        const [t, { data: hit, error: cacheError }] = await Promise.all([
          fetch(`https://clinicaltrials.gov/api/v2/studies/${id}?fields=NCTId,BriefTitle,BriefSummary,EligibilityCriteria,LastUpdatePostDate,PrimaryOutcome`).then(async (response) => {
            if (!response.ok) return { ok: false, protocolSection: null };
            const data = await response.json() as { protocolSection?: {
              identificationModule?: { briefTitle?: string };
              descriptionModule?: { briefSummary?: string };
              eligibilityModule?: { eligibilityCriteria?: string };
              statusModule?: { lastUpdatePostDateStruct?: { date?: string } };
              outcomesModule?: { primaryOutcomes?: Array<{ measure?: string; description?: string; timeFrame?: string }> };
            } };
            logLoadingTiming("trial", "registry-request-server", registryStarted);
            return { ok: true, protocolSection: data.protocolSection };
          }),
          supabaseAdmin.from("trial_summaries").select("summary,study_last_update_date,questions_spelling_version").eq("nct_id", id).maybeSingle(),
        ]);
        if (cacheError) console.error("Summary cache read failed", cacheError.code);
        if (!t.ok) return new Response("Trial not found", { status: 404 });
        const ps = t.protocolSection ?? {};
        const lastUpdateDate = ps.statusModule?.lastUpdatePostDateStruct?.date;
        const headers = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Study-Last-Update": lastUpdateDate ?? "" };
        if (summaryMatchesUpdate(hit, lastUpdateDate) && hit) {
          if (hit.questions_spelling_version < QUESTIONS_SPELLING_VERSION) {
            const section = questionSection(hit.summary);
            const key = process.env["OPENROUTER_API_KEY"];
            if (!section?.questions || !key) return new Response("Unable to refresh questions right now.", { status: 503 });
            const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
              method: "POST",
              headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
              body: JSON.stringify({ model: "anthropic/claude-sonnet-4.6", messages: [{ role: "user", content: buildQuestionsSpellingPrompt(section.questions) }] }),
            });
            if (!response.ok) return new Response("Unable to refresh questions right now.", { status: 502 });
            const result = await response.json() as { choices?: Array<{ finish_reason?: string; message?: { content?: string } }> };
            const choice = result.choices?.[0];
            const questions = choice?.message?.content?.trim();
            if (choice?.finish_reason !== "stop" || !questions) return new Response("Unable to refresh questions right now.", { status: 502 });
            const refreshed = replaceQuestions(hit.summary, questions);
            const { error } = await supabaseAdmin.from("trial_summaries").update({ summary: refreshed, questions_spelling_version: QUESTIONS_SPELLING_VERSION }).eq("nct_id", id).eq("study_last_update_date", lastUpdateDate ?? "");
            if (error) return new Response("Unable to save refreshed questions right now.", { status: 503 });
            return new Response(refreshed, { headers: { ...headers, "X-Summary-Cache": "questions-refreshed" } });
          }
          logLoadingTiming("trial", "summary-cache", started);
          return new Response(hit.summary, { headers: { ...headers, "X-Summary-Cache": "hit", "Server-Timing": `summary-cache;dur=${Math.round(performance.now() - started)}` } });
        }
        const key = process.env["OPENROUTER_API_KEY"];
        if (!key) return new Response("Summary service is not configured.", { status: 500 });
        const prompt = buildSummaryPrompt({
          briefTitle: String(ps.identificationModule?.briefTitle ?? "").slice(0, 500),
          briefSummary: String(ps.descriptionModule?.briefSummary ?? "").slice(0, 5000),
          eligibilityCriteria: String(ps.eligibilityModule?.eligibilityCriteria ?? "").slice(0, 3000),
          primaryOutcomes: (ps.outcomesModule?.primaryOutcomes ?? []).slice(0, 5).map((o) => [o.measure, o.description, o.timeFrame && `Time frame: ${o.timeFrame}`].filter(Boolean).join(". ")).join("\n").slice(0, 3000),
        });

        const aiStarted = performance.now();
        const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model: "anthropic/claude-sonnet-4.6", stream: true, messages: [{ role: "user", content: prompt }] }),
        });
        if (!upstream.ok || !upstream.body) {
          console.error("OpenRouter error", upstream.status, await upstream.text());
          return new Response("We couldn't create a summary right now.", { status: 502 });
        }

        const reader = upstream.body.getReader();
        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        let buf = "";
        let full = "";
        let firstToken = true;
        let completed = false;
        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            try {
              for (;;) {
                const { done, value } = await reader.read();
                if (done) break;
                buf += decoder.decode(value, { stream: true });
                const lines = buf.split("\n");
                buf = lines.pop() ?? "";
                for (const line of lines) {
                  const l = line.trim();
                  if (!l.startsWith("data:")) continue;
                  const payload = l.slice(5).trim();
                  if (payload === "[DONE]") { completed = true; continue; }
                  try {
                    const event = JSON.parse(payload);
                    if (event.error) throw new Error("Summary stream failed");
                    const choice = event.choices?.[0];
                    if (choice?.finish_reason === "stop") completed = true;
                    const piece = choice?.delta?.content;
                    if (piece) {
                      if (firstToken) { logLoadingTiming("trial", "ai-first-token-server", aiStarted); firstToken = false; }
                      full += piece;
                      controller.enqueue(encoder.encode(piece));
                    }
                  } catch {
                    /* keep-alive comments */
                  }
                }
              }
              if (completed && lastUpdateDate && full.trim().length > 200) {
                const { error } = await supabaseAdmin.from("trial_summaries").upsert({ nct_id: id, summary: full, study_last_update_date: lastUpdateDate, questions_spelling_version: QUESTIONS_SPELLING_VERSION });
                if (error) console.error("Summary cache write failed", error.code);
              }
              logLoadingTiming("trial", "ai-generation-server", aiStarted);
              logLoadingTiming("trial", "summary-total-server", started);
              controller.close();
            } catch (err) {
              controller.error(err);
            }
          },
          cancel() {
            reader.cancel();
          },
        });
        return new Response(stream, { headers: { ...headers, "X-Summary-Cache": "miss", "Server-Timing": `summary-setup;dur=${Math.round(performance.now() - started)}` } });
      },
    },
  },
});
