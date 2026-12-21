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

/** The released version the site documents, read at build time (`vite.config.ts`). */
export const VERSION_LABEL = `v${import.meta.env.DOCS_VERSION}`;

/** The npm package an app installs the components from. */
export const NPM_URL = "https://www.npmjs.com/package/shadcn-nsh";
