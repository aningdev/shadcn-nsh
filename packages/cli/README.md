# shadcn-nsh

CLI for adding styled NSH components (copy-into-app) from the shadcn-nsh registry.

```sh
bunx shadcn-nsh@latest create my-app      # a new app from the app template
bunx shadcn-nsh@latest init -c apps/web   # or bring the components to an app you have
bunx shadcn-nsh@latest add button
```

Default registry: `https://raw.githubusercontent.com/aningdev/shadcn-nsh/v<version>/public/r/{name}.json`, where `<version>` is this package's version. A CLI reads the files its own release published.

`create <dir>` makes a new app: `nsh init`, then `init --theme native`, then the template's files and the components they use (`--template`, default `app`). `init` writes `nsh-ui.json`, installs a theme (`theme.json`, `DESIGN.md`, the readers under `lib/ui/`), points each `nsh.json` at it, and sets up the `@/` alias in an app. `add [items…]` copies the items and their `registryDependencies` into the app, dependencies first. `update [items…]` replaces a file the app has not edited since it was installed and keeps one it has. `list`, `view` and `diff` mark what the app has, print what `add` would write, and show where the copies drifted; `build` and `serve` maintain a registry.

Every command takes `-c, --cwd <cwd>`, and `create`, `init`, `add`, `update`, `list`, `view` and `diff` take `--registry <url>`, a template with `{name}` in it. [Every command, flag and default](https://shadcn-nsh.aning.dev/docs/cli) is in the docs.

## add

```sh
shadcn-nsh add button -c apps/web
shadcn-nsh add --all
shadcn-nsh add button --dry-run
shadcn-nsh add button --overwrite
```

- A file the app does not have is written; one identical to the registry's is skipped.
- A file the app changed is kept and reported: `kept components/ui/button.tsx, differs (run diff)`.
  `--overwrite` (`-o`) replaces it and prints the change: `overwrite components/ui/button.tsx (+2 -1)`.
- `theme.json` is merged by key: the app keeps its colors and gains any keys it lacks.
  `DESIGN.md` is an ordinary file: a local edit is kept unless `--overwrite` replaces it.
- `theme`, named or as a dependency, is the theme in `nsh-ui.json`: in an app on `theme-shadcn`
  it writes shadcn's data at the build-time paths — `theme.json`, `DESIGN.md`, `lib/ui/preset.ts`,
  `themes/shadcn.ts` — so `add theme --overwrite`, `add button --overwrite` and `add --all --overwrite`
  never write another theme back.
- Naming another theme (`add theme-shadcn`) installs **one more**: `themes/shadcn.ts`, a sparse
  `defineTheme()` delta the app switches to while it runs (`selectTheme`). It does not touch the
  app's build-time theme, and `nsh-ui.json` stays as it is; to make a theme the build-time one,
  re-run `init --theme <name> --overwrite`.
- `--all` (`-a`) adds every `registry:ui` item the catalog lists, dependencies included.
- UI components ship built-in icon paths and declare zero runtime npm dependencies. When a
  custom registry item declares npm `dependencies`, they are installed with the app's package
  manager, keeping existing versions already in range (`keep <pkg> (package.json has it in range)`).
- `--dry-run` prints the same lines as `would write …` / `would overwrite …` and writes nothing —
  not even `nsh-ui.json` or the theme `init` would install first.
- A file written, or skipped because it matches, is recorded in `nsh-ui.json`'s `files`. A file
  the app changed is not. `theme.json` is never recorded.

## update

```sh
shadcn-nsh update
shadcn-nsh update button
shadcn-nsh update button --overwrite
shadcn-nsh update --dry-run
```

- With no names, every installed item. Dependencies come along, and a new one is installed.
  A name the app does not have is an error and points at `add`. No `nsh-ui.json` points at `init`.
- A missing file is written. An identical one is skipped and recorded. One whose bytes still
  match `files` is updated. One the app edited is kept unless `--overwrite`.
- `theme.json` only gains keys it lacks. `--overwrite` does not replace its colors.
- The summary is `Updated N, added N, kept N.` Kept paths are listed, with `diff` and `--overwrite` as the ways on.
- With no names, a file the registry has renamed or removed is listed (`from → to`, or
  `from → deleted`) when it is still on disk. The file is not deleted and imports are not rewritten.
- A stored public registry of `…/main/…` or an older `…/v<version>/…` is read from this CLI's
  release instead, and `nsh-ui.json` is updated. A URL the app chose is left as it is.
- Exit `0` when files were kept. Exit `1` when a package or `nshm` install fails.
- `--dry-run` writes nothing: no files, no `files` record, no registry field.

## nsh-ui.json

`init` writes it where components install:

```json
{
  "registry": "https://raw.githubusercontent.com/aningdev/shadcn-nsh/v<version>/public/r/{name}.json",
  "theme": "theme",
  "aliases": {
    "ui": "./components/ui",
    "lib": "./lib/ui",
    "theme": "./lib/ui/theme"
  },
  "files": {
    "DESIGN.md": "<sha256, first 16 hex chars>",
    "components/ui/button.tsx": "<sha256, first 16 hex chars>"
  }
}
```

`theme` is the `registry:theme` item the app's **build-time** theme came from (`theme`, or
`theme-shadcn` after `init --theme shadcn`); a file without it is on `theme`. A theme added later
(`add theme-shadcn`) changes nothing here: it lives in `themes/shadcn.ts`, and the app lists it.

`aliases` says where the library goes, relative to this file: `ui` the components, `lib` the modules
they share, `theme` the theme module (no extension). Change them before the first `add`; files
already installed are not moved. `themes/`, `locales/`, `theme.json` and `DESIGN.md` have no alias.

`files` records the content last written, keyed by the posix path relative to this file. `update`
replaces a file whose bytes still match and keeps one that does not. `theme.json` is absent.
An app installed before the record existed has no `files`; `update` then keeps every difference.

In a monorepo (`apps/*` + `packages/ui`) it lives in `packages/ui`, and `add -c apps/web`
installs there.

## Develop in this monorepo

```sh
bun run shadcn-nsh -- --help
bun run cli:build
bun run registry:build   # public/r, then e2e against it
bun run shadcn-nsh -- add button -c apps/web --registry "file://$PWD/public/r/{name}.json"
```

`bun test packages/cli` runs the command tests against a temporary app and a `file://` registry
built from `public/r`.
