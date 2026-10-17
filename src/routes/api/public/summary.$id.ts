import { createFileRoute } from "@tanstack/react-router";
import { buildSummaryPrompt } from "@/lib/summary-prompt";
import { logLoadingTiming } from "@/lib/loading-timing";

// Public: trial listings and their summaries are public data. The server reads
// the trial itself from ClinicalTrials.gov, so callers can only pick a trial ID —
// they can never inject text into a remembered summary.
export const Route = createFileRoute("/api/public/summary/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const started = performance.now();
        const id = params.id.toUpperCase();
        if (!/^NCT\d{8}$/.test(id)) return new Response("Invalid trial ID", { status: 400 });
        const { supabaseAdmin: admin } = await import("@/integrations/supabase/client.server");
        // trial_summaries is newer than the generated types.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const supabaseAdmin = admin as any;

        const { data: hit } = await supabaseAdmin.from("trial_summaries").select("summary").eq("nct_id", id).maybeSingle();
        if (hit?.summary) {
          logLoadingTiming("trial", "summary-cache", started);
          return new Response(hit.summary, { headers: { "Content-Type": "text/plain; charset=utf-8", "X-Summary-Cache": "hit" } });
        }

        const key = process.env["OPENROUTER_API_KEY"];
        if (!key) return new Response("Summary service is not configured.", { status: 500 });

        const registryStarted = performance.now();
        const t = await fetch(
          `https://clinicaltrials.gov/api/v2/studies/${id}?fields=NCTId,BriefTitle,BriefSummary,EligibilityCriteria`,
        );
        if (!t.ok) return new Response("Trial not found", { status: 404 });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const ps = ((await t.json()) as any).protocolSection ?? {};
        logLoadingTiming("trial", "registry-request-server", registryStarted);
        const prompt = buildSummaryPrompt({
          briefTitle: String(ps.identificationModule?.briefTitle ?? "").slice(0, 500),
          briefSummary: String(ps.descriptionModule?.briefSummary ?? "").slice(0, 5000),
          eligibilityCriteria: String(ps.eligibilityModule?.eligibilityCriteria ?? "").slice(0, 3000),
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
                  if (payload === "[DONE]") continue;
                  try {
                    const piece = JSON.parse(payload).choices?.[0]?.delta?.content;
                    if (piece) {
                      full += piece;
                      controller.enqueue(encoder.encode(piece));
                    }
                  } catch {
                    /* keep-alive comments */
                  }
                }
              }
              if (full.trim().length > 200) {
                await supabaseAdmin.from("trial_summaries").upsert({ nct_id: id, summary: full });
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
        return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "X-Summary-Cache": "miss" } });
      },
    },
  },
});
