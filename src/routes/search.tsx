import { createFileRoute, redirect } from "@tanstack/react-router";

// The search form now lives on the home page; the old address sends people there.
export const Route = createFileRoute("/search")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/", replace: true });
  },
});
