import { z } from "zod";
import { geocodeZip, isValidUSZip } from "@/lib/trials";

const zipSchema = z.string().regex(/^\d{5}$/).refine(isValidUSZip);

/** Confirmation is optional; lookup failures never prevent searching. */
export async function lookupZipConfirmation(zip: string): Promise<string | null> {
  const parsed = zipSchema.safeParse(zip);
  if (!parsed.success) return null;
  try {
    const place = await geocodeZip(parsed.data);
    return place?.city && place.state ? `${place.city}, ${place.state}` : null;
  } catch {
    return null;
  }
}