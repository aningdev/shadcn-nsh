---
title: CLI
description: Every shadcn-nsh@latest command, with its flags and defaults.
---

`shadcn-nsh@latest` copies registry items into an existing NSH app. The component pages use `npx shadcn-nsh@latest add <name>`; this page is the command reference.

`-c, --cwd <cwd>` is the app or monorepo directory (default: the current directory). `--registry <url>` is a template containing `{name}`; `add`, `update`, `list`, `view` and `diff` use the `registry` in `nsh-ui.json` when it is omitted, or the public registry at `https://raw.githubusercontent.com/aningdev/shadcn-nsh/v<version>/public/r/{name}.json` — the one published with the release your CLI came from, so the files match the CLI you are running. `init` uses that public registry. `update` rewrites a stored public URL that still says `main` or an older `v<version>` to the CLI's own release, and leaves a URL you chose. Every command takes `-h, --help`; `shadcn-nsh --version` prints the version.

## create

Makes a new app from a template: it runs `nsh init`, then `init --theme native`, copies the template's files into the app's root with the components they use, and gives `nsh.json` the template's window settings.

```sh
shadcn-nsh@latest create [options] <dir>
```

| Flag                    | What it does                                                        | Default               |
| ----------------------- | ------------------------------------------------------------------- | --------------------- |
| `-c, --cwd <cwd>`       | Directory `<dir>` is resolved against.                              | The current directory |
| `--name <name>`         | The app's display name: `nsh.json`'s `name` and the window's title. | The directory's name  |
| `-t, --template <name>` | The template to start from: the registry item `template-<name>`.    | `app`                 |
| `--registry <url>`      | Registry URL template containing `{name}`.                          | The public registry   |

```npm
npx shadcn-nsh@latest create my-app
npx shadcn-nsh@latest create my-showcase -t showcase
```

`create` reads the registry's `index.json` and refuses a name that is not a published template (`Unknown template "…"`, then the names that are) before it writes a file. When `-t` is omitted, both standard input and standard output are a terminal, and the registry publishes more than one template, it lists each name and description and waits (`Template [app]:`; an empty answer is `app`). Otherwise it uses `app`.

`<dir>` must be new or empty, and the [NSH CLI](https://nsh.dev/) must be on your `PATH`. The `app` template is a sidebar on desktops and wide screens, a tab bar on phones, an inbox with a detail page and a settings screen; its `README.md` says where each part lives. The `showcase` template is a scene for every component; see [Templates](./templates#the-showcase-template). `nsh.json` keeps the name, `id` and version `nsh init` wrote; set the `id` you ship under before you build. Then `cd my-app && nsh run` opens it in this computer's own window, `nsh run --target ios` (or `android`, `web`, …) on another platform, and `nsh test` runs its tests.

The template's other `nsh.json` settings (window, locales, capabilities) are merged in. Its `updater`, `store`, `extensions` and `minRuntime` are not: those belong to your own release. A template's URL scheme is replaced with one made from the directory's name (`My Notes` becomes `my-notes`), so two apps never claim the same links.

## init

Writes `nsh-ui.json`, installs the theme, points every `nsh.json` at it, and sets up the `@/` import alias in an app. Run it once in an app that already has `nsh.json`.

```sh
shadcn-nsh@latest init [options]
```

| Flag               | What it does                                                                         | Default               |
| ------------------ | ------------------------------------------------------------------------------------ | --------------------- |
| `-c, --cwd <cwd>`  | App or monorepo directory.                                                           | The current directory |
| `--overwrite`      | Overwrite files that already exist.                                                  | `false`               |
| `--theme <name>`   | Theme to install: `nsh-gallery`, `shadcn`, `apple`, `material`, `winui` or `native`. | `nsh-gallery`         |
| `--registry <url>` | Registry URL template containing `{name}`.                                           | The public registry   |

```npm
npx shadcn-nsh@latest init -c apps/web
```

It writes `theme.json`, `DESIGN.md` and the theme's TypeScript under `lib/ui/` into the app (under `packages/ui` in a monorepo), and a `tsconfig.json` when the app has none. `lib/ui/NOTICE` credits the work the components are adapted from; keep it with them. `theme.json` and that TypeScript are the theme the app is **built** with; which theme they hold is recorded in `nsh-ui.json` (`"theme": "theme"`, or `"theme-shadcn"` for `--theme shadcn`), and `add` resolves a component's `theme` dependency to it, so taking a component later — `--overwrite` included — never writes the build-time theme back. `theme.json` is the build export — the roles of both appearances, the radii and the fixed `scrim`; `MEDIA_GROUND` / `MEDIA_INK` are constants in `lib/ui/media.ts`, not keys — `DESIGN.md` gives coding agents the same theme in words, and neither follows later edits to the TypeScript. `lib/ui/preset.ts` points the build-time theme at the chosen one, and `--theme shadcn` also writes `themes/shadcn.ts`: the same palette as a theme the app can switch to while it runs.

In an app, `init` also sets up the `@/` import alias the docs' snippets use (`@/components/ui/<name>`, `@/lib/ui/theme`): `tsconfig.json` gains `"@/*": ["./*"]` under `compilerOptions.paths` — restating the NSH mappings `.nsh/tsconfig.json` declares, because a child's `paths` replace the base's — and `nsh.json` gains `"resolve": { "alias": { "@": "./" } }` for `nsh run`/`build`/`test`, which read `nsh.json`, not tsconfig. Values it finds already there are left alone with a warning. A monorepo imports from `@workspace/ui` instead, so it is not touched.

To keep the library in other directories, write `nsh-ui.json` before you run `init`. `ui` is where components go, `lib` the modules they share, and `theme` the theme module, each relative to the file; leave one out and it keeps its default. Every import between the installed files follows. Files already installed are not moved, and `themes/`, `locales/`, `theme.json` and `DESIGN.md` stay at the top of the app.

```json
{
  "aliases": {
    "ui": "./src/components/ui",
    "lib": "./src/lib/ui",
    "theme": "./src/lib/ui/theme"
  }
}
```

If `nsh.json` names `tailwind.colors`, `init` ends with one line naming the theme tokens those colors shadow — a class takes the Tailwind color while `token()` and the theme take the theme's ([Override from `nsh.json`](https://shadcn-nsh.aning.dev/docs/theme#override-from-nshjson)). It is a warning: the command never fails over it, and `add` prints the same line.

## add

Copies items and their `registryDependencies` into the app, dependencies first.

```sh
shadcn-nsh@latest add [options] [components...]
```

Name at least one item, or pass `--all`.

| Flag               | What it does                                 | Default                                       |
| ------------------ | -------------------------------------------- | --------------------------------------------- |
| `-c, --cwd <cwd>`  | App or monorepo directory.                   | The current directory                         |
| `-o, --overwrite`  | Replace files the app has changed.           | `false`                                       |
| `-a, --all`        | Every `registry:ui` item the registry lists. | `false`                                       |
| `--dry-run`        | Print what would be written; write nothing.  | `false`                                       |
| `--registry <url>` | Registry URL template containing `{name}`.   | `nsh-ui.json`'s registry, else the public one |

```npm
npx shadcn-nsh@latest add button
npx shadcn-nsh@latest add --all
npx shadcn-nsh@latest add button --dry-run
npx shadcn-nsh@latest add button --overwrite
```

A file the app lacks is written, one identical to the registry's is skipped, and one the app changed is kept unless `--overwrite`. Without `--overwrite`, `theme.json` gains only the keys it lacks (keeping the app's own colors). `theme` — named, or the dependency every component has — is the theme `nsh-ui.json` records, so in an app on `theme-shadcn`, `add theme --overwrite` writes shadcn's data back, not the default one's.

No item declares an npm dependency: built-in icon paths ship in `lib/ui/icons.tsx`. A custom registry item that does declare `dependencies` gets them installed with the app's own package manager, unless its `package.json` already has one at a version in range: an exact `"lucide": "1.66.0"` is left as written.

Naming a theme (`add theme-shadcn`) installs **one more**: `themes/shadcn.ts` alone, a sparse `defineTheme()` delta that states only what it changes. The app switches to it with `selectTheme`. It writes nothing over the app's build-time theme, and `nsh-ui.json` stays as it is; that theme is `init --theme <name> --overwrite`.

Every file `add` writes or skips because it already matches is recorded in `nsh-ui.json` under `files`: the path relative to that file, and the first 16 hex characters of the sha256 of the bytes written. `theme.json` is not recorded. `--dry-run` writes no record.

## update

Refreshes installed items from the registry. A file you have not edited since it was installed is replaced; a file you have edited is kept. With no names, every installed item is refreshed, including dependencies that are new since then.

```sh
shadcn-nsh@latest update [options] [items...]
```

| Flag               | What it does                                                                | Default                                       |
| ------------------ | --------------------------------------------------------------------------- | --------------------------------------------- |
| `-c, --cwd <cwd>`  | App or monorepo directory.                                                  | The current directory                         |
| `-o, --overwrite`  | Replace files the app has changed. Does not replace colors in `theme.json`. | `false`                                       |
| `--dry-run`        | Print what would be written; write nothing.                                 | `false`                                       |
| `--registry <url>` | Registry URL template containing `{name}`.                                  | `nsh-ui.json`'s registry, else the public one |

```npm
npx shadcn-nsh@latest update
npx shadcn-nsh@latest update button
npx shadcn-nsh@latest update button --overwrite
npx shadcn-nsh@latest diff
```

A file the app lacks is written. One identical to the registry is skipped. One that still matches the `files` record is updated. One you changed is kept, and the summary names it: `diff <item>` shows the lines, `--overwrite` replaces the file. An app installed before the record existed has none, so its first `update` keeps every file that differs: if you have not edited them, `update --overwrite` takes the new ones and starts the record. `theme.json` gains keys it lacks and keeps the app's colors either way.

`update` with no names also lists a file the registry has renamed or removed (`lib/ui/surface.tsx` → `lib/ui/surface-look.tsx`, or `→ deleted`) when that old file is still in the app. It does not delete the file or rewrite imports. A recorded path the registry no longer ships is listed the same way.

A stored registry of `https://raw.githubusercontent.com/aningdev/shadcn-nsh/main/public/r/{name}.json`, or the same URL with an older `v<version>`, is read from this CLI's release instead and the field is updated. Any other URL is left as it is.

Naming an item the app does not have is an error and points at `add`. No `nsh-ui.json` points at `init`. An app template is refused, as it is with `add`. The command exits `0` when files were kept, and `1` when a package or `nshm` install fails.

## list

Lists the registry's items, marking the ones the app has.

```sh
shadcn-nsh@latest list [options]
```

| Flag               | What it does                                       | Default                                       |
| ------------------ | -------------------------------------------------- | --------------------------------------------- |
| `-c, --cwd <cwd>`  | App or monorepo directory.                         | The current directory                         |
| `--json`           | Print the catalog as JSON.                         | `false`                                       |
| `--type <type>`    | Only one kind: `ui`, `lib`, `theme` or `template`. | The text list's kinds                         |
| `--registry <url>` | Registry URL template containing `{name}`.         | `nsh-ui.json`'s registry, else the public one |

```npm
npx shadcn-nsh@latest list
npx shadcn-nsh@latest list --type template
```

The text list groups items under Components, Themes, Templates, Files and Libraries, in that order, and leaves out the internal `registry:lib` items. `--type lib` shows those, under Libraries. `--json` prints every item in catalog order, and `--type` filters that list too. `✓` marks an item when any of its files is in the app; the last line counts the rows that were printed and how many of them the app has.

## view

Prints the files `add` would write, dependencies first, at their target paths and with imports rewritten for the app. Writes nothing.

```sh
shadcn-nsh@latest view [options] <items...>
```

| Flag               | What it does                               | Default                                       |
| ------------------ | ------------------------------------------ | --------------------------------------------- |
| `-c, --cwd <cwd>`  | App or monorepo directory.                 | The current directory                         |
| `--registry <url>` | Registry URL template containing `{name}`. | `nsh-ui.json`'s registry, else the public one |

```npm
npx shadcn-nsh@latest view button
```

A binary file — one that is not valid UTF-8, or that contains a NUL — is one line, `file <path>  binary, 8.4 KB`, and its bytes are not printed.

## diff

Compares the app's installed files with the registry's. Exits `1` when they differ, `2` when it could not compare.

```sh
shadcn-nsh@latest diff [options] [items...]
```

| Flag               | What it does                               | Default                                       |
| ------------------ | ------------------------------------------ | --------------------------------------------- |
| `-c, --cwd <cwd>`  | App or monorepo directory.                 | The current directory                         |
| `--registry <url>` | Registry URL template containing `{name}`. | `nsh-ui.json`'s registry, else the public one |

```npm
npx shadcn-nsh@latest diff
npx shadcn-nsh@latest diff button
```

Without an item it lists the installed items that differ and marks each file `outdated` (it still matches the install record) or `changed` (you edited it, or the app has no record). It ends by pointing at `update`. With one item it prints the changed lines. `-` is a line of the app's file that overwriting would drop, `+` one it would add. A recolored `theme.json` is not a difference; a missing key is. A binary file is one line, `<path>  binary, 8.4 KB`. With no item, a renamed or removed file that is still in the app is a difference too: the line gives the new path, and the old file stays until you change the imports and delete it.

| Exit | Meaning                                                                 |
| ---- | ----------------------------------------------------------------------- |
| `0`  | No differences.                                                         |
| `1`  | Something differs (or there is no `nsh-ui.json`).                       |
| `2`  | The registry cannot be reached and nothing is cached: compared nothing. |

Every registry file the CLI fetches over HTTP is kept in `~/.cache/shadcn-nsh` (`$XDG_CACHE_HOME`, or `SHADCN_NSH_CACHE_DIR` when set). Offline, `diff` compares with those copies and says when they were fetched; the public registry's URL is pinned to the CLI's release, so they are that registry exactly. With no copy, it prints `diff skipped` and exits `2`, so a check can tell "could not check" from "differs":

```sh
npx shadcn-nsh@latest diff; code=$?
[ $code -eq 1 ] && echo "run shadcn-nsh@latest update"
[ $code -eq 2 ] && echo "offline — diff skipped"
```

## Hosting a registry

The public registry is `registry.json` built into `public/r` and served from GitHub. To host your own, build the same files and pass its URL to `--registry`.

This repository has both steps as scripts: `bun run registry:build` and `bun run registry:serve`.

### build

Builds a registry into one JSON per item plus the `index.json` that `list` and `add --all` read.

```sh
shadcn-nsh@latest build [options] [registry]
```

The argument is the registry file (default `./registry.json`). It fails when an item's `registryDependencies` disagree with its imports. A text file is stored as its source bytes. A file that is not UTF-8, or that contains a NUL, is stored as base64 with `"encoding": "base64"` and written back as those bytes.

| Flag                  | What it does       | Default               |
| --------------------- | ------------------ | --------------------- |
| `-o, --output <path>` | Output directory.  | `./public/r`          |
| `-c, --cwd <cwd>`     | Working directory. | The current directory |

```npm
npx shadcn-nsh@latest build
```

### serve

Serves the built registry over HTTP at `127.0.0.1` for local testing.

```sh
shadcn-nsh@latest serve [options]
```

| Flag                | What it does        | Default               |
| ------------------- | ------------------- | --------------------- |
| `-p, --port <port>` | Port.               | `4173`                |
| `-d, --dir <path>`  | Registry directory. | `./public/r`          |
| `-c, --cwd <cwd>`   | Working directory.  | The current directory |

```npm
npx shadcn-nsh@latest serve
npx shadcn-nsh@latest add button --registry "http://127.0.0.1:4173/{name}.json"
```

`serve` prints the `--registry` URL to use.
