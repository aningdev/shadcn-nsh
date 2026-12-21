/// <reference types="vite/client" />

/** Set by `define` in `vite.config.ts` at build time. */
interface ImportMetaEnv {
  /** The released version the site documents: `packages/cli/package.json`'s. */
  readonly DOCS_VERSION: string;
}
