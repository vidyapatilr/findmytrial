import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SignInForm, useAuth } from "@/lib/auth";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved Trials — FindMyTrial" },
      { name: "description", content: "Your saved clinical trial listings on FindMyTrial." },
      { property: "og:title", content: "Saved Trials — FindMyTrial" },
      { property: "og:description", content: "Your saved clinical trial listings on FindMyTrial." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SavedPage,
});

type Row = { id: string; nct_id: string; trial_name: string; phase: string | null; saved_at: string };

function SavedPage() {
  const { user, ready, savedIds, unsave } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);

  useEffect(() => {
    if (!user) { setRows(null); return; }
    supabase.from("saved_trials").select("*").order("saved_at", { ascending: false })
      .then(({ data }) => setRows((data as Row[]) ?? []));
  }, [user, savedIds]);

  return (
    <div className="space-y-4 text-[0.95rem] leading-[1.6]">
      <h1 className="font-display text-[1.6rem] font-normal leading-[1.25]">Saved Trials</h1>
      {!ready ? (
        <p className="animate-pulse text-muted-foreground">Loading…</p>
      ) : !user ? (
        <div className="max-w-md rounded-[14px] border border-border bg-card p-5">
          <p className="font-medium">Sign in to see your saved trials.</p>
          <SignInForm />
        </div>
      ) : rows === null ? (
        <p className="animate-pulse text-muted-foreground">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-muted-foreground">No saved trials yet. Search for a trial and tap Save This Trial.</p>
      ) : (
        <ul className="grid gap-4 min-[900px]:grid-cols-2">
          {rows.map((r) => (
            <li key={r.id} className="flex h-full flex-col rounded-[14px] border border-border bg-card p-5">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-tag px-3 py-1 text-[0.8rem] font-medium text-tag-foreground">{r.phase || "N/A"}</span>
              </div>
              <h2 className="mt-3 mb-4 line-clamp-3 text-[1rem] font-semibold leading-[1.4]">{r.trial_name}</h2>
              <div className="mt-auto flex items-center gap-4">
                <Link to="/trial/$id" params={{ id: r.nct_id }} className="inline-block rounded-lg bg-accent px-4 py-2 text-[0.9rem] font-medium text-accent-foreground hover:bg-primary-hover">Learn More</Link>
                <button onClick={() => unsave(r.nct_id)} className="text-[0.9rem] text-muted-deep underline hover:text-foreground">Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
