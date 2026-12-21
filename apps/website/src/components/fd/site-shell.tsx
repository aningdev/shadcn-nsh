import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import type { ReactNode } from "react";

import { SiteThemeToggle } from "@/components/fd/site-theme-toggle";
import { NPM_URL, NSH_SITE_URL, REPO_URL, SITE_TITLE, VERSION_LABEL } from "@/lib/layout.shared";

function NavLinks({ mobile = false }: { mobile?: boolean }) {
  const className = mobile
    ? "text-fd-foreground hover:bg-fd-accent block rounded-md px-2 py-1.5 text-sm"
    : "text-fd-muted-foreground hover:text-fd-foreground rounded-md px-2 py-1.5 text-sm";
  return (
    <>
      <Link to="/components" className={className}>
        Components
      </Link>
      <Link to="/docs/$" params={{ _splat: "themes" }} className={className}>
        Themes
      </Link>
      <Link to="/docs/$" params={{ _splat: "getting-started" }} className={className}>
        Get started
      </Link>
      <Link to="/studio" className={className}>
        Studio
      </Link>
      <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={className}>
        GitHub
      </a>
    </>
  );
}

/** The top bar and footer shared by the home page and the new component pages. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-fd-background text-fd-foreground flex min-h-screen flex-col">
      <header className="bg-fd-background/90 border-fd-border sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6">
          <Link to="/" aria-label={`${SITE_TITLE} home`} className="flex shrink-0 items-center">
            <img src="/brand/lockup.svg" alt={SITE_TITLE} className="brand-for-light h-7 w-auto" />
            <img
              src="/brand/lockup-dark.svg"
              alt={SITE_TITLE}
              className="brand-for-dark h-7 w-auto"
            />
          </Link>
          <span className="text-fd-muted-foreground inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 font-mono text-xs">
            {VERSION_LABEL}
          </span>
          <nav className="ml-auto hidden items-center gap-0.5 md:flex">
            <NavLinks />
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <details className="relative md:hidden">
              <summary
                aria-label="Navigation"
                className="border-fd-border text-fd-foreground hover:bg-fd-accent inline-flex size-8 cursor-pointer list-none items-center justify-center rounded-lg border [&::-webkit-details-marker]:hidden"
              >
                <Menu aria-hidden="true" className="size-4" />
              </summary>
              <div className="border-fd-border bg-fd-card absolute right-0 mt-2 flex w-44 flex-col gap-0.5 rounded-lg border p-1.5 shadow-lg">
                <NavLinks mobile />
              </div>
            </details>
            <SiteThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-fd-border border-t">
        <div className="text-fd-muted-foreground mx-auto flex w-full max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-6 text-sm sm:px-6">
          <Link to="/" className="text-fd-foreground font-medium">
            {SITE_TITLE}
          </Link>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={NPM_URL} target="_blank" rel="noopener noreferrer">
            npm
          </a>
          <a href={NSH_SITE_URL} target="_blank" rel="noopener noreferrer">
            NSH
          </a>
          <a href={`${REPO_URL}/blob/main/LICENSE`} target="_blank" rel="noopener noreferrer">
            MIT
          </a>
          <a href="/llms.txt">llms.txt</a>
        </div>
      </footer>
    </div>
  );
}
