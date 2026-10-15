import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "FindMyTrial" },
      { name: "description", content: "Find recruiting clinical trials near you, explained in plain English." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=DM+Serif+Display&display=swap" },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const welcomeActive = pathname === "/";
  const searchActive = ["/search", "/results", "/trial", "/saved"].some((p) => pathname.startsWith(p));
  const whatsNextActive = pathname.startsWith("/whats-next");
  const navCls = (active: boolean) =>
    `text-[15px] font-semibold text-foreground transition-colors hover:text-accent ${active ? "text-primary underline decoration-1 underline-offset-[6px]" : ""}`;

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <div className="flex min-h-screen flex-col">
        <header className="border-b border-border bg-background">
          <div className="flex h-12 items-center justify-between px-4 sm:px-8">
            <Link to="/" className="font-display text-[24px] font-bold leading-none text-ink transition-colors hover:text-accent">FindMyTrial</Link>
            <nav className="flex items-center gap-4 sm:gap-7">
              <Link to="/" className={navCls(welcomeActive)}>Welcome</Link>
              <Link to="/search" className={navCls(searchActive)}>Search</Link>
              <Link to="/whats-next" className={navCls(whatsNextActive)}>What's Next</Link>
            </nav>
          </div>
        </header>
        <main className={`mx-auto w-full max-w-3xl px-4 py-8 ${whatsNextActive ? "" : "flex-1"}`}><Outlet /></main>
        <footer className="border-t border-border bg-card">
          <div className="mx-auto max-w-3xl space-y-0.5 px-4 py-3 text-[13px] text-muted-foreground">
            <p>Data from ClinicalTrials.gov. This app does not provide medical advice.</p>
            <p className="font-medium text-foreground">If you are in crisis or need immediate help, call 911 or go to your nearest emergency room.</p>
          </div>
        </footer>
      </div>
    </QueryClientProvider>
  );
}
