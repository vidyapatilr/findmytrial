import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useOwner } from "@/hooks/use-owner";

/** Footer link to the private feedback inbox, shown only to the verified owner. */
export function OwnerFeedbackLink() {
  const { isOwner } = useOwner();
  const count = useQuery({
    queryKey: ["owner-feedback-count"],
    enabled: isOwner,
    retry: false,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("feedback_submissions")
        .select("id", { count: "exact", head: true })
        .is("archived_at", null);
      if (error) throw error;
      return count ?? 0;
    },
  });
  if (!isOwner) return null;
  return (
    <Link to="/owner-feedback" className="underline-offset-2 transition-colors hover:text-green-text hover:underline">
      Feedback inbox{typeof count.data === "number" ? ` (${count.data})` : ""}
    </Link>
  );
}
