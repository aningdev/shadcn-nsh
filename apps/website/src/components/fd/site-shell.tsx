import { Link, useLocation } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import type { ReactNode } from "react";

import { SHOWCASE_HREF, siteTheme, withParam } from "@/components/fd/frame-controls";
import { SiteSearch } from "@/components/fd/site-search";
import { SiteThemeToggle } from "@/components/fd/site-theme-toggle";
import { NPM_URL, NSH_SITE_URL, REPO_URL, SITE_TITLE, VERSION_LABEL } from "@/lib/layout.shared";

type NavArea = "components" | "themes" | "docs" | "studio";

function navArea(pathname: string): NavArea | undefined {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/components" || path.startsWith("/components/")) return "components";
  if (path === "/docs/themes" || path.startsWith("/docs/themes/")) return "themes";
  if (path === "/docs" || path.startsWith("/docs/")) return "docs";
  if (path === "/studio") return "studio";
  return undefined;
}

/** The showcase app filling a tab of its own, in the site's appearance. */
function ShowcaseLink({ className }: { className?: string }) {
  return (
    <a
      href={SHOWCASE_HREF}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(event) => {
        event.currentTarget.href = withParam(SHOWCASE_HREF, "theme", siteTheme());
      }}
    >
      Showcase
    </a>
  );
}

function NavLinks({ mobile = false }: { mobile?: boolean }) {
  const area = navArea(useLocation({ select: (location) => location.pathname }));
  const className = (active: boolean) =>
    [
      mobile ? "block" : "",
      "rounded-md px-2 py-1.5 text-sm",
      active
        ? `text-fd-foreground font-medium ${mobile ? "bg-fd-accent" : ""}`
        : `text-fd-muted-foreground hover:text-fd-foreground ${mobile ? "hover:bg-fd-accent" : ""}`,
    ]
      .filter(Boolean)
      .join(" ");
  const activeProps = (key: NavArea) => ({
    className: className(area === key),
    "aria-current": area === key ? ("page" as const) : undefined,
  });
  return (
    <>
      <Link to="/components" {...activeProps("components")}>
        Components
      </Link>
      <Link to="/docs/$" params={{ _splat: "themes" }} {...activeProps("themes")}>
        Themes
      </Link>
      <Link to="/docs/$" params={{ _splat: "getting-started" }} {...activeProps("docs")}>
        Docs
      </Link>
      <Link to="/studio" {...activeProps("studio")}>
        Studio
      </Link>
      <ShowcaseLink className={className(false)} />
      <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={className(false)}>
        GitHub
      </a>
    </>
  );
}

/** The top bar and footer shared by every website page. */
export function SiteShell({ children, main = true }: { children: ReactNode; main?: boolean }) {
  const Content = main ? "main" : "div";
  return (
    <div className="bg-fd-background text-fd-foreground flex min-h-screen flex-col">
      <header className="bg-fd-background/90 border-fd-border sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6">
          <Link to="/" aria-label={`${SITE_TITLE} home`} className="flex shrink-0 items-center">
            <span className="inline-flex sm:hidden">
              <img src="/brand/mark.svg" alt={SITE_TITLE} className="brand-for-light h-6 w-auto" />
              <img
                src="/brand/mark-dark.svg"
                alt={SITE_TITLE}
                className="brand-for-dark h-6 w-auto"
              />
            </span>
            <span className="hidden sm:inline-flex">
              <img
                src="/brand/lockup.svg"
                alt={SITE_TITLE}
                className="brand-for-light h-5 w-auto"
              />
              <img
                src="/brand/lockup-dark.svg"
                alt={SITE_TITLE}
                className="brand-for-dark h-5 w-auto"
              />
            </span>
          </Link>
          <span className="text-fd-muted-foreground inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 font-mono text-xs">
            {VERSION_LABEL}
          </span>
          <nav className="ml-auto hidden items-center gap-0.5 lg:flex">
            <NavLinks />
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <SiteSearch />
            <details className="relative lg:hidden">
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

      <Content className="flex-1">{children}</Content>

      <footer className="border-fd-border border-t">
        <div className="text-fd-muted-foreground mx-auto flex w-full max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-6 text-sm sm:px-6">
          <Link to="/" className="text-fd-foreground font-medium">
            {SITE_TITLE}
          </Link>
          <Link to="/components">Components</Link>
          <Link to="/docs/$" params={{ _splat: "themes" }}>
            Themes
          </Link>
          <Link to="/docs/$" params={{ _splat: "getting-started" }}>
            Docs
          </Link>
          <Link to="/studio">Studio</Link>
          <ShowcaseLink />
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
