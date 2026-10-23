import { beforeEach, describe, expect, it, vi } from "vitest";

const ai = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({ middleware() { return this; }, inputValidator() { return this; }, handler(fn: unknown) { return fn; } }),
}));
vi.mock("@tanstack/react-start/server", () => ({ getRequest: () => new Request("http://localhost/"), setResponseHeader: vi.fn() }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/lib/security-ai/explain.server", () => ({ explainSecurityRecords: ai }));
import { explainRecords } from "@/lib/security-explanation.functions";

type Handler = (args: { context: { userId: string; supabase: { rpc: unknown; from: unknown } }; data: { findings: string; publicationDates: string } }) => Promise<{ status: number; text: string; error: string }>;
const handler = explainRecords as unknown as Handler;
const input = { findings: "Public summary warning", publicationDates: "October 17, 2026" };

describe("owner explanation server authorization", () => {
  beforeEach(() => ai.mockReset());
  it("denies a signed-in non-owner before reads or AI calls", async () => {
    const from = vi.fn();
    const result = await handler({ data: input, context: { userId: "non-owner", supabase: { rpc: vi.fn().mockResolvedValue({ data: false, error: null }), from } } });
    expect(result.status).toBe(403);
    expect(from).not.toHaveBeenCalled();
    expect(ai).not.toHaveBeenCalled();
  });
  it("fails closed when owner verification fails", async () => {
    const from = vi.fn();
    const result = await handler({ data: input, context: { userId: "owner", supabase: { rpc: vi.fn().mockResolvedValue({ data: true, error: new Error("unavailable") }), from } } });
    expect(result.status).toBe(403);
    expect(ai).not.toHaveBeenCalled();
  });
  it("does not replay persisted blocked AI requests", async () => {
    const query = { select: () => query, eq: () => query, maybeSingle: () => Promise.resolve({ data: { blocked_status: 403, blocked_reason: "Access denied" }, error: null }) };
    const result = await handler({ data: input, context: { userId: "owner", supabase: { rpc: vi.fn().mockResolvedValue({ data: true, error: null }), from: () => query } } });
    expect(result.status).toBe(403);
    expect(ai).not.toHaveBeenCalled();
  });
});