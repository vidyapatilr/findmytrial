import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useOwner } from "@/hooks/use-owner";
import { listFeedbackSubmissions } from "@/lib/feedback-owner.functions";
import { FEEDBACK_KINDS } from "@/lib/feedback.schemas";

export const Route = createFileRoute("/owner-feedback")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "FindMyTrial — Owner feedback" },
      { name: "description", content: "Private owner review of feedback submissions." },
      { property: "og:title", content: "FindMyTrial — Owner feedback" },
      { property: "og:description", content: "Private owner review of feedback submissions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: OwnerFeedback,
});

const kindLabel = (value: string) =>
  FEEDBACK_KINDS.find((k) => k.value === value)?.label ?? value;

function OwnerFeedback() {
  const { user, openSignIn } = useAuth();
  const { isOwner, pending, error: accessError } = useOwner();
  const list = useServerFn(listFeedbackSubmissions);

  const query = useQuery({
    queryKey: ["owner-feedback"],
    enabled: !!user && isOwner,
    retry: false,
    queryFn: () => list(),
  });

  if (pending) return <p role="status">Checking access…</p>;
  if (!user) return <p>Sign in as the app owner to read feedback. <button type="button" onClick={() => openSignIn()} className="font-semibold text-green-text underline">Sign in</button></p>;
  if (!isOwner) return <p role="alert">{accessError ? "Could not check owner access." : "This page is available only to the app owner."}</p>;

  return (
    <div className="relative left-1/2 -my-8 w-screen -translate-x-1/2">
      <section className="mx-auto max-w-[860px] px-5 pb-12 pt-6 sm:pb-20 sm:pt-14">
        <h1 className="font-display text-[1.5rem] italic leading-snug text-foreground">Feedback submissions</h1>
        <p className="mt-3 text-[0.85rem] text-muted-foreground">
          Newest first. Only you can see these. Each message was sent through the feedback form.
        </p>
        <button
          type="button"
          onClick={() => query.refetch()}
          className="mt-4 h-11 rounded-[10px] border-[1.5px] border-primary bg-card px-5 text-[0.95rem] font-semibold text-green-text transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          Refresh
        </button>

        {query.isPending && <p className="mt-6 text-[0.9rem] text-muted-foreground">Loading…</p>}
        {query.data?.error && <p role="alert" className="mt-6 text-[0.85rem] text-[#B04A3F]">{query.data.error}</p>}
        {query.data && query.data.rows.length === 0 && !query.data.error && (
          <p className="mt-6 text-[0.9rem] text-muted-foreground">No feedback has been submitted yet.</p>
        )}

        <div className="mt-6 space-y-4">
          {query.data?.rows.map((row) => (
            <article key={row.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.85rem] text-muted-foreground">
                <span className="font-semibold text-foreground">{kindLabel(row.kind)}</span>
                <span>{new Date(row.created_at).toLocaleString()}</span>
              </div>
              <p className="mt-2 text-[0.9rem] font-semibold text-foreground">
                {row.email}
                {row.name ? <span className="font-normal text-muted-foreground"> · {row.name}</span> : null}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-[1.55] text-foreground">{row.message}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
