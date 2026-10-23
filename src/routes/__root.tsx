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
import { Wordmark } from "@/components/Wordmark";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Heart } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/lib/auth";
import { useOwner } from "@/hooks/use-owner";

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
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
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
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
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
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "FindMyTrial" },
      { name: "description", content: "Find clinical trials near you, explained in plain English." },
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
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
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
  const searchActive = ["/search", "/results", "/trial"].some((p) => pathname.startsWith(p));
  const appPage = searchActive || pathname.startsWith("/saved");
  const whatsNextActive = pathname.startsWith("/whats-next");
  const navCls = (active: boolean) =>
    `text-[15px] font-semibold text-foreground transition-colors hover:text-accent ${active ? "text-green-text underline decoration-primary decoration-2 underline-offset-[6px]" : ""}`;

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-border bg-background">
          <div className="page-shell flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-[18px] pb-1.5 sm:pt-[11px] sm:h-12 sm:flex-nowrap sm:pb-0">
            <Link to="/" aria-label="FindMyTrial" className="shrink-0 font-display text-[24px] font-bold leading-none text-ink transition-colors hover:text-accent">
              <Wordmark />
            </Link>
            <nav className="flex flex-wrap items-center gap-x-3 gap-y-1 whitespace-nowrap sm:gap-7">
              <Link to="/" className={navCls(welcomeActive)}>Home</Link>
              <Link to="/search" className={navCls(searchActive)}>Search</Link>
              <AuthLinks navCls={navCls} savedActive={pathname.startsWith("/saved")} roadmap={<Link to="/whats-next" className={navCls(whatsNextActive)}>Roadmap</Link>} />
            </nav>
          </div>
        </header>
        <main className={appPage ? "w-full flex-1" : "mx-auto w-full max-w-3xl flex-1 px-4 py-8"}><Outlet /></main>
        <footer className="mt-auto border-t border-border bg-card">
          {pathname === "/" && (
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-[14px] text-sm">
              <span className="flex items-center gap-1.5 font-semibold text-foreground"><Heart className="h-5 w-5 fill-lovable text-lovable" />Lovable</span>
              <span className="h-8 w-px bg-border" />
              <span className="leading-tight"><span className="block font-bold text-foreground">SheBuilds</span><span className="block text-[10px] tracking-[0.16em] text-shebuilds">SEASON 04</span></span>
              <span className="hidden h-8 w-px bg-border sm:block" />
              <span className="text-[0.85rem] font-normal text-muted-foreground sm:ml-auto">Built by Women. Backed by Community. Shaping What's Next.</span>
              {/* gap-x-5 (20px) + ml-1 (4px) = 24px between the tagline and the credit */}
              <span className="ml-1 whitespace-nowrap text-[0.95rem]"><span className="font-medium text-credit-label">Built by</span>{" "}<span className="font-bold text-green-text">Vidya Patil</span></span>
            </div>
          )}
          <div className={`${pathname === "/" ? "mx-auto max-w-6xl border-t border-border px-5 py-[14px]" : pathname.startsWith("/trial/") ? "page-shell py-3" : "mx-auto max-w-3xl px-4 py-3"} space-y-0.5 text-[13px] text-muted-foreground`}>
            <p>Data from ClinicalTrials.gov. This app does not provide medical advice.</p>
            <p className="font-medium text-foreground">If you are in crisis or need immediate help, call 911 or go to your nearest emergency room.</p>
          </div>
        </footer>
      </div>
      <Toaster position="top-center" />
      </AuthProvider>
    </QueryClientProvider>
  );
}

function AuthLinks({ navCls, savedActive, roadmap }: { navCls: (a: boolean) => string; savedActive: boolean; roadmap: ReactNode }) {
  const { user, ready, openSignIn, signOut } = useAuth();
  const { isOwner } = useOwner();
  if (!ready || !user) {
    return (
      <>
        {roadmap}
        {ready && (
          <button type="button" onClick={() => openSignIn()} className="shrink-0 rounded-full border-[1.5px] border-primary bg-transparent px-4 py-1.5 text-[0.88rem] font-semibold text-green-text transition-colors hover:bg-tag">
            Sign in
          </button>
        )}
      </>
    );
  }
  const email = user.email ?? "";
  return (
    <>
      <Link to="/saved" className={navCls(savedActive)}>Saved Trials</Link>
      {roadmap}
      {isOwner && <Link to="/owner-security" className={navCls(false)}>Security</Link>}
      <span className="flex shrink-0 items-center gap-2">
        <span title={email} className="flex h-[30px] w-[30px] items-center justify-center rounded-full border border-primary bg-tag text-[0.85rem] font-bold text-green-text">
          {(email[0] ?? "?").toUpperCase()}
        </span>
        <button type="button" onClick={signOut} className="text-[0.85rem] font-semibold text-muted-foreground underline transition-colors hover:text-green-text">
          Sign out
        </button>
      </span>
    </>
  );
}
