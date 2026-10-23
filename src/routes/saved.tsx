import { TrialCard } from "@/components/TrialCard";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SignInForm, useAuth } from "@/lib/auth";

export const Route = createFileRoute("/saved")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Your saved trials on FindMyTrial" },
      { name: "description", content: "The clinical trials you saved on FindMyTrial, kept for your care team visits." },
      { property: "og:title", content: "Your saved trials on FindMyTrial" },
      { property: "og:description", content: "The clinical trials you saved on FindMyTrial, kept for your care team visits." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SavedPage,
});

type Row = { id: string; nct_id: string; trial_name: string; phase: string | null; saved_at: string };

const savedOn = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

function SavedPage() {
  const { user, ready, savedIds, unsave, refreshSaved } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);

  const reload = useCallback(() => {
    supabase
      .from("saved_trials")
      .select("*")
      .order("saved_at", { ascending: false })
      .then(({ data }) => setRows((data as Row[]) ?? []));
  }, []);

  useEffect(() => {
    if (!user) { setRows(null); return; }
    reload();
  }, [user, savedIds, reload]);

  async function restore(row: Row) {
    const { error } = await supabase
      .from("saved_trials")
      .insert({ nct_id: row.nct_id, trial_name: row.trial_name, phase: row.phase });
    if (error) {
      toast.error("We couldn't put this trial back. Please try again.");
      return;
    }
    await refreshSaved();
    reload();
  }

  async function remove(row: Row) {
    setRows((s) => (s ?? []).filter((r) => r.id !== row.id));
    try {
      await unsave(row.nct_id, { silent: true });
      toast("Removed from saved", {
        duration: 6000,
        action: { label: "Undo", onClick: () => void restore(row) },
      });
    } catch {
      reload();
      toast.error("We couldn't remove this trial. Please try again.");
    }
  }

  return (
    <div className="page-shell pt-6 pb-10 text-[0.95rem] leading-[1.6]">
      <h1 className="font-display text-[1.6rem] font-normal leading-[1.25]">Your saved trials</h1>
      {user && <p className="mt-2 text-[0.85rem] text-muted-deep">Signed in as {user.email}. Only you can see this list.</p>}

      <div className="mt-4">
        {!ready ? (
          <p className="animate-pulse text-muted-foreground">Loading…</p>
        ) : !user ? (
          <div className="max-w-md rounded-[14px] border border-border bg-card p-5">
            <p className="font-medium">Sign in to see your saved trials</p>
            <SignInForm />
          </div>
        ) : rows === null ? (
          <p className="animate-pulse text-muted-foreground">Loading…</p>
        ) : rows.length === 0 ? (
          <div className="rounded-[14px] border border-border bg-card p-5">
            <p>You have not saved any trials yet. Search for trials and tap Save This Trial to keep them here.</p>
            <Link to="/search" className="btn-solid mt-4 inline-flex h-12 items-center rounded-[10px] px-5 text-[0.95rem]">
              Find Trials
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 min-[900px]:grid-cols-2">
            {rows.map((r) => (
              <TrialCard
                onOpen={() => { sessionStorage.removeItem("fmt_from_results"); sessionStorage.setItem("fmt_from_saved", "1"); }}
                key={r.id}
                nctId={r.nct_id}
                title={r.trial_name}
                phase={r.phase}
                meta={
                  <>
                    Saved {savedOn(r.saved_at)} · {r.nct_id}
                  </>
                }
                action={
                  <button
                    type="button"
                    onClick={() => void remove(r)}
                    className="absolute right-4 top-4 z-10 text-[0.85rem] font-semibold text-muted-deep underline hover:text-green-text"
                  >
                    Remove
                  </button>
                }
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
