---
title: Getting started
description: Start a new app from a template, or add shadcn-nsh to an existing NSH app.
---

## Start a new app

```npm
npx shadcn-nsh@latest create my-app
```

`create` makes a whole app from the app template: a sidebar on desktops, a tab bar on phones, the components it uses and the platform's own theme. [Templates](./templates) shows what is in it, and the `showcase` template (`-t showcase`), a scene for every component. The rest of this page brings shadcn-nsh to an app you already have.

## Two ways to install

|              | TSX `nshm`                           | Copy-into-app CLI                                                  |
| ------------ | ------------------------------------ | ------------------------------------------------------------------ |
| What you get | The module, resolved by NSH          | The source, copied into the app                                    |
| Install      | `nsh add github:aningdev/shadcn-nsh` | `npx shadcn-nsh@latest init && npx shadcn-nsh@latest add button`   |
| npm          | None                                 | Whatever an item declares (the components declare none)            |
| Theme        | `selectTheme(...)` at run time       | `theme.json` at build time, plus `selectTheme` for any extra theme |

### TSX `nshm`

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Button } from "shadcn-nsh";
import { selectTheme } from "shadcn-nsh/theme";
import apple from "shadcn-nsh/themes/apple";

selectTheme(apple);
```

No `package.json` and no `node_modules`. `selectTheme` switches a built-in theme while the app runs. Tailwind token names such as `bg-secondary` and `rounded-(--radius-md)` still need a build-time `theme.json`, which CLI `init` writes.

### Copy-into-app

An app with `nsh.json` (from `nsh init`) is ready:

```npm
npx shadcn-nsh@latest init
npx shadcn-nsh@latest add button
```

`init` writes `nsh-ui.json`, installs the theme, points each `nsh.json` at `theme.json`, and sets up the `@/` alias in an app — including the TSX `paths` restated in `tsconfig.json`, since a child's `paths` replace the base's. `add` copies the component and its `registryDependencies` (the theme and the shared files it imports) into the app; from then on the files are the app's own. [CLI](./cli) has every command, flag, default and warning.

## Add a component

```npm
npx shadcn-nsh@latest add button
npx shadcn-nsh@latest add --all
```

A file the app lacks is written and one identical to the registry's is skipped. A file the app changed is kept and reported (`run diff`); `--overwrite` replaces it. `update` refreshes a file you have not edited since it was installed and leaves one you have. `theme.json` merges by key, so the app's own colors stay. `list`, `view` and `diff` show what the app has, what `add` would write, and where the files drifted; `--dry-run` prints the writes without making them — [CLI](./cli#add) has the rest.

## Monorepo

If the workspace has `apps/web` and a `packages/ui` named `@workspace/ui`:

```npm
npx shadcn-nsh@latest add button -c apps/web
```

The files install into `packages/ui`, and the app imports them through the workspace:

```tsx
import { Button } from "@workspace/ui/components/ui/button";
```

## Local registry

When developing this repository:

```sh
bun run registry:build
bun run registry:serve
bun run shadcn-nsh -- add button -c apps/web --registry "http://127.0.0.1:4173/{name}.json"
```

## Theme

The look is `theme.json` (the roles of both appearances, the `radius-*` lengths, the fixed `scrim`, and any font families), the constants `MEDIA_GROUND` / `MEDIA_INK` in `lib/ui/media.ts`, and `lib/ui/theme.ts`, the readers; the deeper half of a theme — surfaces, feedback, controls, metrics — is the spec in `themes/<id>.ts`, which `add theme-<id>` installs beside the build-time theme. `init` installs the build-time theme and points each `nsh.json` at `theme.json`; in a monorepo they live under `packages/ui`. See [Theme specification](./theme) for the keys, and [Customizing](./customizing) to derive a theme or to change a copied component.

## Use with an AI agent

Install the shadcn-nsh agent skill:

```npm
npx skills add aningdev/shadcn-nsh --skill shadcn-nsh
```

The skill covers the copy-into-app model, component API conventions, themes, icons, and the rules for styling in an app, and includes a generated component index. Agents should start at <https://shadcn-nsh.aning.dev/llms.txt>, then fetch single pages as Markdown at `/components/<id>.md` or `/docs/<page>.md`; `/llms-full.txt` is for broad exploration. For NSH itself, use the NSH skill (`npx skills add longbridge/nsh`).

## Behavior, previews and native tests

| Surface        | Role                                                             |
| -------------- | ---------------------------------------------------------------- |
| `apps/website` | Public docs; `apps/website/demos/<id>.tsx` is the page's preview |
| `apps/gallery` | Native behavior tests and smoke pages for the same components    |

Behavior, keyboard support and accessibility belong to `nsh/base`: [nsh.dev/elements](https://nsh.dev/elements). This site documents install, usage, examples and the props the styled layer adds.
