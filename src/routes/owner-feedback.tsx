import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Archive, ArchiveRestore, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth";
import { useOwner } from "@/hooks/use-owner";
import { listFeedbackSubmissions, archiveFeedbackSubmission, deleteFeedbackSubmission, type FeedbackRow } from "@/lib/feedback-owner.functions";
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
  const archive = useServerFn(archiveFeedbackSubmission);
  const remove = useServerFn(deleteFeedbackSubmission);
  const queryClient = useQueryClient();
  const [archived, setArchived] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FeedbackRow | null>(null);
  const [notice, setNotice] = useState("");
  const mutation = useMutation({
    mutationFn: async (action: { id: string; kind: "archive" | "restore" | "delete" }) => {
      if (action.kind === "delete") await remove({ data: { id: action.id } });
      else await archive({ data: { id: action.id, archived: action.kind === "archive" } });
      return action.kind;
    },
    onSuccess: async (kind) => {
      setDeleteTarget(null);
      setNotice(kind === "delete" ? "Message deleted." : kind === "archive" ? "Message archived." : "Message restored to inbox.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["owner-feedback"] }),
        queryClient.invalidateQueries({ queryKey: ["owner-feedback-count"] }),
      ]);
    },
  });

  const query = useQuery({
    queryKey: ["owner-feedback", archived],
    enabled: !!user && isOwner,
    retry: false,
    queryFn: () => list({ data: { archived } }),
  });

  if (pending) return <p role="status">Checking access…</p>;
  if (!user) return <p>Sign in as the app owner to read feedback. <Button variant="link" onClick={() => openSignIn()} className="font-semibold text-green-text underline">Sign in</Button></p>;
  if (!isOwner) return <p role="alert">{accessError ? "Could not check owner access." : "This page is available only to the app owner."}</p>;

  return (
    <div className="relative left-1/2 -my-8 w-screen -translate-x-1/2">
      <section className="mx-auto max-w-[860px] px-5 pb-12 pt-6 sm:pb-20 sm:pt-14">
        <h1 className="font-display text-[1.5rem] leading-snug text-foreground">Feedback submissions</h1>
        <p className="mt-3 text-[0.85rem] text-muted-foreground">
          Newest first. Only you can see these. Each message was sent through the feedback form.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Feedback folders" className="flex gap-2">
            <Button variant={archived ? "outline" : "default"} aria-pressed={!archived} onClick={() => { setArchived(false); mutation.reset(); setNotice(""); }}>Inbox</Button>
            <Button variant={archived ? "default" : "outline"} aria-pressed={archived} onClick={() => { setArchived(true); mutation.reset(); setNotice(""); }}>Archived</Button>
          </div>
          <Button variant="outline" disabled={query.isFetching} onClick={() => query.refetch()}><RefreshCw />Refresh</Button>
        </div>
        {notice && <p role="status" className="mt-4 text-sm text-muted-foreground">{notice}</p>}
        {mutation.isError && !deleteTarget && <p role="alert" className="mt-4 text-sm text-destructive">{mutation.error.message}</p>}

        {query.isPending && <p className="mt-6 text-[0.9rem] text-muted-foreground">Loading…</p>}
        {(query.data?.error || query.isError) && <p role="alert" className="mt-6 text-[0.85rem] text-destructive">{query.data?.error ?? "Could not load feedback. Please try again."}</p>}
        {query.data && query.data.rows.length === 0 && !query.data.error && (
          <p className="mt-6 text-[0.9rem] text-muted-foreground">{archived ? "No archived messages." : "Your feedback inbox is empty."}</p>
        )}

        <div className="mt-6 space-y-4">
          {query.data?.rows.map((row) => (
            <article key={row.id} className="rounded-2xl border border-border bg-card p-5 break-words">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.85rem] text-muted-foreground">
                <span className="font-semibold text-foreground">{kindLabel(row.kind)}</span>
                <span>{new Date(row.created_at).toLocaleString()}</span>
              </div>
              <p className="mt-2 text-[0.9rem] font-semibold text-foreground">
                {row.email}
                {row.name ? <span className="font-normal text-muted-foreground"> · {row.name}</span> : null}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-[1.55] text-foreground">{row.message}</p>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" disabled={mutation.isPending} onClick={() => { mutation.reset(); mutation.mutate({ id: row.id, kind: archived ? "restore" : "archive" }); }}>
                  {archived ? <ArchiveRestore /> : <Archive />}{archived ? "Restore" : "Archive"}
                </Button>
                <Button variant="ghost" className="text-destructive" disabled={mutation.isPending} onClick={() => { mutation.reset(); setDeleteTarget(row); }}><Trash2 />Delete</Button>
              </div>
            </article>
          ))}
        </div>
        <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => { if (!open && !mutation.isPending) setDeleteTarget(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this feedback message?</AlertDialogTitle>
              <AlertDialogDescription>This permanently removes the message. It cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            {mutation.isError && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={mutation.isPending}>Cancel</AlertDialogCancel>
              <Button variant="destructive" disabled={mutation.isPending} onClick={() => { if (deleteTarget) mutation.mutate({ id: deleteTarget.id, kind: "delete" }); }}>
                <Trash2 />{mutation.isPending ? "Deleting…" : "Delete permanently"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </div>
  );
}
