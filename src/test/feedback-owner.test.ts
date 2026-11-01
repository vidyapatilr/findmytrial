import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validator: { parse: (input: unknown) => unknown };
    const chain = {
      middleware: () => chain,
      inputValidator: (schema: typeof validator) => { validator = schema; return chain; },
      handler: (handler: (input: unknown) => unknown) => (input: { data: unknown; context: unknown }) =>
        handler({ ...input, data: validator.parse(input.data) }),
    };
    return chain;
  },
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));

import { archiveFeedbackSubmission, deleteFeedbackSubmission } from "@/lib/feedback-owner.functions";

const id = "7d5b2d8a-5f34-4cf7-a9a8-5da32417acba";
function setup(owner: boolean) {
  const query = {
    update: vi.fn().mockReturnThis(), delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: { id }, error: null }),
  };
  const from = vi.fn().mockReturnValue(query);
  return { query, from, context: { supabase: { rpc: vi.fn().mockResolvedValue({ data: owner, error: null }), from } } };
}

// The mock executes the handler with an authenticated context, without transport.
const archive = archiveFeedbackSubmission as unknown as (input: { data: { id: string; archived: boolean }; context: unknown }) => Promise<unknown>;
const remove = deleteFeedbackSubmission as unknown as (input: { data: { id: string }; context: unknown }) => Promise<unknown>;

describe("owner feedback management", () => {
  it("archives an owner's message with a timestamp and targets only its ID", async () => {
    const { query, context } = setup(true);
    await archive({ data: { id, archived: true }, context });
    expect(query.update).toHaveBeenCalledWith({ archived_at: expect.any(String) });
    expect(query.eq).toHaveBeenCalledWith("id", id);
  });
  it("restores an owner's archived message", async () => {
    const { query, context } = setup(true);
    await archive({ data: { id, archived: false }, context });
    expect(query.update).toHaveBeenCalledWith({ archived_at: null });
  });
  it("deletes only the message selected by the owner", async () => {
    const { query, context } = setup(true);
    await remove({ data: { id }, context });
    expect(query.delete).toHaveBeenCalledOnce();
    expect(query.eq).toHaveBeenCalledWith("id", id);
  });
  it("prevents non-owners from archiving messages", async () => {
    const { from, context } = setup(false);
    await expect(archive({ data: { id, archived: true }, context })).rejects.toThrow();
    expect(from).not.toHaveBeenCalled();
  });
  it("prevents non-owners from deleting messages", async () => {
    const { from, context } = setup(false);
    await expect(remove({ data: { id }, context })).rejects.toThrow();
    expect(from).not.toHaveBeenCalled();
  });
});