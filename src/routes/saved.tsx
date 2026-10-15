import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { sendMagicLink } from "@/lib/saved";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved Trials — FindMyTrial" },
      { name: "description", content: "Your saved clinical trial listings on FindMyTrial." },
      { property: "og:title", content: "Saved Trials — FindMyTrial" },
      { property: "og:description", content: "Your saved clinical trial listings on FindMyTrial." },
    ],
  }),
  component: SavedPage,
});

type Row = { id: string; nct_id: string; trial_name: string; phase: string | null; saved_at: string };

function SavedPage() {
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.auth.getUser();
      setEmail(data.user?.email ?? null);
      setReady(true);
      if (data.user) {
        const { data: r } = await supabase.from("saved_trials").select("*").order("saved_at", { ascending: false });
        setRows((r as Row[]) ?? []);
      }
    };
    load();
    const { data: sub } = supabase.auth.onAuthStateChange((e) => {
      if (e === "SIGNED_IN" || e === "SIGNED_OUT") load();
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    try {
      await sendMagicLink(new FormData(e.currentTarget).get("email") as string, "/saved");
      setSent(true);
    } catch {
      setErr("We couldn't send the link. Please try again.");
    }
  }

  async function remove(id: string) {
    await supabase.from("saved_trials").delete().eq("id", id);
    setRows((r) => r?.filter((x) => x.id !== id) ?? null);
  }

  const card = "rounded-[14px] border border-border bg-card p-5";

  return (
    <div className="space-y-4 text-[0.95rem] leading-[1.6]">
      <h1 className="font-display text-[1.6rem] font-normal leading-[1.25]">Saved Trials</h1>
      {!ready ? (
        <p className="animate-pulse text-muted-foreground">Loading…</p>
      ) : !email ? (
        <div className={card}>
          <h2 className="font-display text-[1.2rem] font-normal">Sign in to save trials</h2>
          {sent ? (
            <p className="mt-3 text-primary" role="status">Check your inbox for a sign-in link.</p>
          ) : (
            <>
              <p className="mt-2 text-muted-foreground">We'll email you a sign-in link — no password needed.</p>
              <form onSubmit={signIn} className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input name="email" type="email" required placeholder="you@example.com" aria-label="Your email" className="flex-1 rounded-lg border border-border bg-background px-4 py-2" />
                <button className="rounded-lg bg-accent px-4 py-2 text-[0.9rem] font-medium text-accent-foreground">Send sign-in link</button>
              </form>
              {err && <p className="mt-2 text-destructive" role="alert">{err}</p>}
            </>
          )}
        </div>
      ) : (
        <>
          <p className="text-muted-foreground">Signed in as {email} · <button className="text-accent underline" onClick={() => supabase.auth.signOut()}>Sign out</button></p>
          {rows === null ? (
            <p className="animate-pulse text-muted-foreground">Loading…</p>
          ) : rows.length === 0 ? (
            <p className="text-muted-foreground">No saved trials yet. <Link to="/search" className="text-accent underline">Start a search</Link>.</p>
          ) : (
            <ul className="space-y-4">
              {rows.map((r) => (
                <li key={r.id} className={card}>
                  <h2 className="text-[1rem] font-semibold leading-[1.4]">{r.trial_name}</h2>
                  {r.phase && <span className="mt-2 inline-block rounded-full bg-secondary px-3 py-1 text-[0.8rem] text-secondary-foreground">{r.phase}</span>}
                  <div className="mt-4 flex items-center gap-4">
                    <Link to="/trial/$id" params={{ id: r.nct_id }} className="rounded-lg bg-accent px-4 py-2 text-[0.9rem] font-medium text-accent-foreground">View Details</Link>
                    <button onClick={() => remove(r.id)} className="text-muted-foreground underline">Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
