import { Link } from "@tanstack/react-router";

import { SiteShell } from "@/components/fd/site-shell";

const button =
  "inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium no-underline transition-colors";

export function NotFound() {
  return (
    <SiteShell>
      <section className="mx-auto flex w-full max-w-[1440px] flex-col items-center px-4 py-24 text-center sm:px-6 sm:py-32">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Page not found</h1>
        <p className="text-fd-muted-foreground mt-3 max-w-md text-base">
          The page you are looking for does not exist or has moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/components"
            className={`${button} bg-fd-primary text-fd-primary-foreground hover:bg-fd-primary/80`}
          >
            Browse components
          </Link>
          <Link
            to="/docs/$"
            params={{ _splat: "getting-started" }}
            className={`${button} border-fd-border text-fd-foreground hover:bg-fd-accent border`}
          >
            Get started
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
