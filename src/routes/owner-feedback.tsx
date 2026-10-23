import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useOwner } from "@/hooks/use-owner";

export const Route = createFileRoute("/owner-feedback")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Feedback inbox: FindMyTrial" },
      { name: "description", content: "Private inbox of feedback messages sent from the app." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OwnerFeedback,
});

function OwnerFeedback() {
  const { isOwner, pending } = useOwner();
  const query = useQuery({
    queryKey: ["feedback-messages"],
    enabled: isOwner,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("feedback_messages")
        .select("id, message, reply_to, created_at")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw new Error("Could not load feedback.");
      return data ?? [];
    },
  });

  if (pending) return <p className="text-[0.95rem] text-muted-foreground">Checking access…</p>;

  if (!isOwner) {
    return (
      <div className="text-[0.95rem] leading-[1.6]">
        <h1 className="font-display text-[1.6rem] font-normal leading-[1.25]">Not available</h1>
        <p className="mt-3 text-muted-foreground">This inbox is only open to the person who owns this app.</p>
        <Link to="/" className="mt-5 inline-block font-semibold text-green-text underline underline-offset-2">Back to search</Link>
      </div>
    );
  }

  return (
    <div className="text-[0.95rem] leading-[1.6]">
      <h1 className="font-display text-[1.6rem] font-normal leading-[1.25]">Feedback inbox</h1>
      <p className="mt-2 text-[0.85rem] text-muted-foreground">
        Messages people sent from the app's feedback page. Only you can see them.
      </p>
      {query.isPending ? (
        <p className="mt-5 text-muted-foreground">Loading…</p>
      ) : query.isError ? (
        <p className="mt-5 text-[#B04A3F]">Could not load the messages. Please try again in a moment.</p>
      ) : query.data.length === 0 ? (
        <p className="mt-5 text-muted-foreground">No messages yet.</p>
      ) : (
        <ul className="mt-5 space-y-3">
          {query.data.map((m) => (
            <li key={m.id} className="rounded-2xl border border-border bg-card p-4">
              <p className="text-[0.8rem] text-muted-foreground">
                {new Date(m.created_at).toLocaleString()}
                {m.reply_to ? ` · reply to ${m.reply_to}` : ""}
              </p>
              <p className="mt-1.5 whitespace-pre-wrap">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
