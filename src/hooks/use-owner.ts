import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { hasOwnerAccess } from "@/lib/security-records";

export function useOwner() {
  const { user, ready } = useAuth();
  const query = useQuery({
    queryKey: ["owner-access", user?.id],
    enabled: ready && !!user,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("is_project_owner");
      if (error) throw new Error("Could not check owner access.");
      return hasOwnerAccess(data);
    },
  });
  return { isOwner: !!user && query.data === true, pending: !ready || (!!user && query.isPending), error: query.error };
}