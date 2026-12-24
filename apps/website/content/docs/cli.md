---
title: CLI
description: Every shadcn-nsh@latest command, with its flags and defaults.
---

`shadcn-nsh@latest` copies registry items into an existing NSH app.

- `-c, --cwd <cwd>` is the app or monorepo directory. It defaults to the current directory.
- `--registry <url>` is a URL template containing `{name}`. Without it, `add`, `update`, `list`, `view` and `diff` use the `registry` in `nsh-ui.json`, then the public registry; `create` and `init` use the public registry.
- The public registry is `https://raw.githubusercontent.com/aningdev/shadcn-nsh/v<version>/public/r/{name}.json`, pinned to the release of your CLI.
- Every command takes `-h, --help`; `shadcn-nsh --version` prints the version.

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

- An unknown template is refused before any file is written, with the published names.
- Without `-t`, `create` asks which template to use when it runs in a terminal and the registry publishes more than one. Otherwise it uses `app`.
- `<dir>` must be new or empty, and the [NSH CLI](https://nsh.dev/) must be on your `PATH`.
- `nsh.json` keeps the name, `id` and version `nsh init` wrote. Set the `id` you ship under before you build.
- The template's window, locale and capability settings are merged into `nsh.json`. Its `updater`, `store`, `extensions` and `minRuntime` are not.
- The template's URL scheme is replaced with one made from the directory's name (`My Notes` becomes `my-notes`).

[Templates](./templates) describes each template and how to run it.

## init

Writes `nsh-ui.json`, installs the theme, points every `nsh.json` at it, and sets up the `@/` import alias in an app. Run it once in an app that already has `nsh.json`.

```sh
shadcn-nsh@latest init [options]
```

| Flag               | What it does                                                                                                                                  | Default               |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `-c, --cwd <cwd>`  | App or monorepo directory.                                                                                                                    | The current directory |
| `--overwrite`      | Overwrite files that already exist.                                                                                                           | `false`               |
| `--theme <name>`   | Theme to install: `nsh-gallery`, `shadcn`, `apple`, `material`, `winui`, `native`, or a [style preset](/docs/themes#style-presets) by its id. | `nsh-gallery`         |
| `--registry <url>` | Registry URL template containing `{name}`.                                                                                                    | The public registry   |

```npm
npx shadcn-nsh@latest init -c apps/web
```

It writes, under `packages/ui` in a monorepo:

| File               | What it is                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------- |
| `theme.json`       | The color roles of both appearances, the radii and the fixed `scrim`                        |
| `DESIGN.md`        | The same theme in words, for coding agents                                                  |
| `lib/ui/`          | The theme's TypeScript. `preset.ts` points at the chosen theme                              |
| `lib/ui/NOTICE`    | Credits for the work the components are adapted from. Keep it with them                     |
| `themes/shadcn.ts` | With `--theme shadcn` only: the same palette as a theme the app can switch to while it runs |
| `tsconfig.json`    | Only when the app has none                                                                  |

- `nsh-ui.json` records the build-time theme (`"theme"`, or `"theme-shadcn"` for `--theme shadcn`). A later `add` keeps to it, even with `--overwrite`.
- Later edits to the TypeScript do not update `theme.json` or `DESIGN.md`.

In an app, `init` also sets up the `@/` import alias (`@/components/ui/<name>`, `@/lib/ui/theme`). Existing values are left alone with a warning. A monorepo imports from `@workspace/ui` instead.

- `tsconfig.json` gains `"@/*": ["./*"]` under `compilerOptions.paths`, with the NSH mappings of `.nsh/tsconfig.json` restated beside it.
- `nsh.json` gains `"resolve": { "alias": { "@": "./" } }`, which `nsh run`, `nsh build` and `nsh test` read.

To keep the library in other directories, write `nsh-ui.json` before you run `init`. Each path is relative to that file, and one you leave out keeps its default. Files already installed are not moved. `themes/`, `locales/`, `theme.json` and `DESIGN.md` stay at the top of the app.

```json
{
  "aliases": {
    "ui": "./src/components/ui",
    "lib": "./src/lib/ui",
    "theme": "./src/lib/ui/theme"
  }
}
```

If `nsh.json` names `tailwind.colors`, `init` and `add` warn about the theme tokens those colors shadow. See [Override from `nsh.json`](https://shadcn-nsh.aning.dev/docs/theme#override-from-nshjson).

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

- A missing file is written. A file identical to the registry's is skipped. A file you changed is kept unless you pass `--overwrite`.
- `theme.json` gains only the keys it lacks and keeps the app's colors, unless you pass `--overwrite`.
- `theme`, named or as a dependency, is the theme `nsh-ui.json` records.
- `add theme-shadcn` installs one more theme, `themes/shadcn.ts`, which the app switches to with `selectTheme`. To change the build-time theme, run `init --theme <name> --overwrite`.
- No item declares an npm dependency. The `dependencies` of a custom registry's item are installed with the app's package manager, unless `package.json` already has a version in range.
- `nsh-ui.json` records each installed file and its hash under `files`, so `update` can tell which files you edited. `theme.json` is not recorded, and `--dry-run` records nothing.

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

- A file the app lacks is written, and one identical to the registry's is skipped.
- A file you changed is kept, and the summary names it. `diff <item>` shows the lines.
- An app installed before the `files` record existed keeps every file that differs. If you have not edited them, run `update --overwrite` once.
- `theme.json` gains the keys it lacks and keeps the app's colors, with or without `--overwrite`.
- With no names, `update` also lists files the registry has renamed or removed. It does not delete them or rewrite imports.
- A stored public registry URL that says `main` or an older version is moved to this CLI's release. Any other URL is left as it is.
- Naming an item the app does not have is an error, and so is naming a template.
- The command exits `0` when files were kept, and `1` when a package or `nshm` install fails.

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

- `✓` marks an item when any of its files is in the app. The last line counts the rows and how many of them the app has.
- The text list leaves out the internal `registry:lib` items; `--type lib` shows them.
- `--json` prints every item. `--type` filters it too.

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

- Without an item, it lists the installed items that differ and marks each file `outdated` (you have not edited it) or `changed` (you edited it, or the app has no record). A renamed or removed file that is still in the app counts as a difference.
- With one item, it prints the changed lines: `-` is a line of the app's file that overwriting would drop, `+` one it would add.
- A recolored `theme.json` is not a difference; a missing key is.
- A binary file is one line, `<path>  binary, 8.4 KB`.

| Exit | Meaning                                                                 |
| ---- | ----------------------------------------------------------------------- |
| `0`  | No differences.                                                         |
| `1`  | Something differs (or there is no `nsh-ui.json`).                       |
| `2`  | The registry cannot be reached and nothing is cached: compared nothing. |

Fetched registry files are kept in `~/.cache/shadcn-nsh` (`$XDG_CACHE_HOME`, or `SHADCN_NSH_CACHE_DIR` when set). Offline, `diff` compares with those copies and says when they were fetched. With no copy, it prints `diff skipped` and exits `2`:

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
