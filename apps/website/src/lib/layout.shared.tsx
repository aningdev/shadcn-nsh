import Link from "fumadocs-core/link";
import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

/** The site's name and description, for the chrome and every page's head. */
export const SITE_TITLE = "shadcn-nsh";

export const SITE_DESCRIPTION =
  "Styled, themeable UI for Native Shell, built on nsh/base. Install with TSX nshm or the copy-into-app CLI. No third-party runtime dependency.";

/** The repository the docs are edited in; the URLs below are read from it. */
export const gitConfig = {
  user: "aningdev",
  repo: "shadcn-nsh",
  branch: "main",
};

export const REPO_URL = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;

export const EDIT_BASE = `${REPO_URL}/edit/${gitConfig.branch}/`;

export const NSH_SITE_URL = "https://nsh.dev";

/** The component pages, outside the docs layout (`/components`). */
export const COMPONENTS_LINK = { text: "Components", url: "/components" } as const;

/** The Theme Studio, a page of its own (`/studio`) rather than a docs page. */
export const STUDIO_LINK = { text: "Theme Studio", url: "/studio" } as const;

/**
 * The top navigation of the pages outside the docs (home, studio). Router paths: the layout
 * renders these through the router's `Link` — as the sidebar's `/docs/…` from `source.ts`.
 */
export const TOP_LINKS = [
  { text: "Get started", url: "/docs/getting-started" },
  COMPONENTS_LINK,
  { text: "Themes", url: "/docs/themes" },
  { text: "Architecture", url: "/docs/architecture" },
  STUDIO_LINK,
];

/** The released version the site documents, read at build time (`vite.config.ts`). */
export const VERSION_LABEL = `v${import.meta.env.DOCS_VERSION}`;

/** The npm package an app installs the components from. */
export const NPM_URL = "https://www.npmjs.com/package/shadcn-nsh";

/**
 * The chrome the home layout and the docs layout share: the name linking home and the version it
 * documents next to it. The links are not here: the docs layout draws `links` in its sidebar,
 * whose tree already starts with Get started and Theming, so it takes only `COMPONENTS_LINK` and
 * `STUDIO_LINK`.
 */
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      // A function so the name stays the home link while the version label sits beside it.
      title: ({ href, ...props }) => (
        <span className="flex items-center gap-2">
          <Link href={href} {...props}>
            {SITE_TITLE}
          </Link>
          <span className="text-fd-muted-foreground inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-xs font-normal">
            {VERSION_LABEL}
          </span>
        </span>
      ),
    },
    githubUrl: REPO_URL,
  };
}
