import { supabase } from "@/integrations/supabase/client";

const PENDING = "fmt-pending-save";

export type PendingSave = { nct_id: string; trial_name: string; phase: string };

export function setPendingSave(p: PendingSave) {
  localStorage.setItem(PENDING, JSON.stringify(p));
}

export function takePendingSave(nctId?: string): PendingSave | null {
  try {
    const raw = localStorage.getItem(PENDING);
    if (!raw) return null;
    const p = JSON.parse(raw) as PendingSave;
    if (nctId && p.nct_id !== nctId) return null;
    localStorage.removeItem(PENDING);
    return p;
  } catch {
    return null;
  }
}

export async function saveTrial(p: PendingSave) {
  const { error } = await supabase
    .from("saved_trials")
    .upsert(p, { onConflict: "user_id,nct_id", ignoreDuplicates: true });
  if (error) throw error;
}

// The sign-in link must land the person back on the page they were reading, so
// callers pass the full current URL rather than a fixed path.
export async function sendMagicLink(email: string, redirectTo: string) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectTo },
  });
  if (error) throw error;
}
