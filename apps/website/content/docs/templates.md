---
title: Templates
description: Start a new app from a template that already runs on every platform.
---

A template is a whole app to start from, laid out the way a TSX and shadcn/ui developer expects. `create` makes one in a new directory:

```npm
npx shadcn-nsh@latest create my-app
```

```sh
cd my-app
nsh run                  # this computer's own window
nsh run --target ios     # or android, web, macos, windows, linux
nsh test
```

`create` runs `nsh init`, installs the platform's own theme (`init --theme native`), copies the template's files and the components they use, and gives `nsh.json` the template's window settings. The directory must be new or empty, and the [NSH CLI](https://nsh.dev/) must be on your `PATH`. `nsh.json` keeps the name, `id` and version `nsh init` wrote; set the `id` you ship under before you build. Flags are in [CLI](./cli#create).

## The app template

`app` (the default) is an inbox app with three screens: a home page, a list of messages with a detail page, and settings for the theme, light or dark, and the language. It runs on macOS, Windows, Linux, iOS, Android and the web from one source, starts in the platform's own theme, and keeps the choices the user makes for the next start. Its words are in the eight languages the components ship.

| Path                 | What it holds                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `App.tsx`            | The entry: applies the saved preferences, then mounts the shell                           |
| `routes/index.ts`    | The route table: the typed `Route`s and the sections the sidebar and tabs list            |
| `routes/page.tsx`    | Which page draws each route                                                               |
| `routes/*.tsx`       | One file per page (`routes/inbox/` holds a section with more than one page)               |
| `features/`          | A feature's data, state and components, shared by its pages (`features/inbox/`)           |
| `components/ui/`     | The shadcn-nsh components, copied in by the CLI: yours to change                          |
| `components/layout/` | The app's frame: the two shells, the page, the sidebar, the tab bar, the headers          |
| `lib/`               | The app's helpers (`layout.ts`, `preferences.ts`, `icons.ts`); `lib/ui/` is the library's |
| `locales/`           | The app's words (`app.yml`) beside the components' (`ui.yml`)                             |
| `tests/`             | `nsh test` scenarios: a phone, a phone-sized browser and a desktop window                 |

Imports go through `@/` (the app's root), so a page imports `@/components/ui/button` and `@/features/inbox/store` wherever it sits.

### The frame on each platform

`lib/layout.ts` picks one of two shells from the window:

- **Sidebar**: a desktop app's window at any size, and a tablet or browser at least 900 points across. `SplitView` holds the sidebar and the page, and each column's header is part of the window's title bar, so the system's window buttons sit beside the sidebar's title. A desktop window narrower than 700 points folds the sidebar away behind its trigger.
- **Tabs**: a phone, and a narrower browser. iOS and Android show their system tab bar (`nsh/mobile`'s `TabBar`, SF Symbols on iOS); a browser shows a tab bar the app draws in the theme. Each tab keeps its own `NavStack`, and pressing the tab shown again goes back to its first page.

A page never knows which shell it is in. It renders a `Page` (`components/layout/page.tsx`), which gets the system header on iOS and Android, the page header on the web, and the column header in the sidebar.

### Add a page

1. Add its route to `Route` in `routes/index.ts`, and a section to `SECTIONS` if it is one.
2. Write the page in `routes/`, rendering a `Page`.
3. Map the route to it in `routes/page.tsx`.
4. Add its words to `locales/app.yml`, in every language the file has.

Then `npx shadcn-nsh@latest add <name>` brings in any component it needs, and a scenario in `tests/` keeps it working on a phone and a desktop.

### Another theme

The settings screen offers the native theme and Apple, Material, WinUI 3 and NSH Gallery on every platform; `lib/preferences.ts` lists them. To offer another, add its theme item (`npx shadcn-nsh@latest add theme-shadcn`), its id in the `theme` options of `preferences`, and its entry in `themeOf`. The choices are kept as [preferences](./customizing#keep-the-users-choice). The build-time theme stays the native one `create` installed.
