import { createFileRoute } from "@tanstack/react-router";

const stages = new Set(["registry-request", "search-total", "ai-summary", "first-content-render"]);

// Public, nonpersistent diagnostic events. Accept only bounded timing values;
// caller strings and health-related search inputs are never logged or stored.
export const Route = createFileRoute("/api/public/loading-timing")({
  staticData: { sitemap: false },
  server: { handlers: { POST: async ({ request }) => {
    if (request.headers.get("origin") !== new URL(request.url).origin) return new Response(null, { status: 403 });
    const raw = await request.text();
    if (raw.length > 256) return new Response(null, { status: 413 });
    try {
      const data = JSON.parse(raw) as { page?: unknown; step?: unknown; ms?: unknown };
      if ((data.page !== "results" && data.page !== "trial") || typeof data.step !== "string" || !stages.has(data.step) || typeof data.ms !== "number" || !Number.isFinite(data.ms) || data.ms < 0 || data.ms > 3_600_000) return new Response(null, { status: 400 });
      console.info("[FindMyTrial timing]", JSON.stringify({ source: "browser", page: data.page, step: data.step, ms: data.ms }));
      return new Response(null, { status: 204 });
    } catch { return new Response(null, { status: 400 }); }
  } } },
});