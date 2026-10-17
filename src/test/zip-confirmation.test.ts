import { beforeEach, describe, expect, it, vi } from "vitest";
import { lookupZipConfirmation } from "@/lib/zip-confirmation";
import { geocodeZip } from "@/lib/trials";

vi.mock("@/lib/trials", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/trials")>();
  return { ...original, geocodeZip: vi.fn() };
});

describe("zip confirmation", () => {
  beforeEach(() => vi.resetAllMocks());

  it("only looks up a complete five-digit US zip", async () => {
    for (const zip of ["", "3", "3278", "327899", "abcde", "00000", "../us"]) {
      expect(await lookupZipConfirmation(zip)).toBeNull();
    }
    expect(geocodeZip).not.toHaveBeenCalled();
  });

  it("returns the city and state for a complete zip", async () => {
    vi.mocked(geocodeZip).mockResolvedValue({ lat: 28.6, lon: -81.3, city: "Winter Park", state: "FL" });
    expect(await lookupZipConfirmation("32789")).toBe("Winter Park, FL");
    expect(geocodeZip).toHaveBeenCalledWith("32789");
  });

  it("keeps failed or unknown lookups optional", async () => {
    vi.mocked(geocodeZip).mockResolvedValueOnce(null).mockRejectedValueOnce(new Error("Unavailable"));
    expect(await lookupZipConfirmation("32789")).toBeNull();
    expect(await lookupZipConfirmation("32789")).toBeNull();
  });
});