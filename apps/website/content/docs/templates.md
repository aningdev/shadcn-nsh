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

`create` runs `nsh init`, installs the platform's own theme (`init --theme native`), copies the template's files and the components they use, and gives `nsh.json` the template's window settings. The directory must be new or empty, and the [NSH CLI](https://nsh.dev/) must be on your `PATH`. `nsh.json` keeps the name, `id` and version `nsh init` wrote; set the `id` you ship under before you build. There are two templates: [`app`](#the-app-template), to build your own app on, and [`showcase`](#the-showcase-template), to see every component at work and take what you need. Run `create` in a terminal and pick from the list, or pass `-t <name>`; without either, the template is `app`. A template that claims a URL scheme gets a new one from the directory name, so the app you make does not share it. The template's NSH `dependencies` and its release settings stay with the template. Flags are in [CLI](./cli#create).

## The app template

`app` (the default) is an inbox app with three screens: a home page, a list of messages with a detail page, and settings for the theme, light or dark, and the language. It runs on macOS, Windows, Linux, iOS, Android and the web from one source, starts in the platform's own theme, and keeps the choices the user makes for the next start. Its words are in the eight languages the components ship.

| Path                 | What it holds                                                                   |
| -------------------- | ------------------------------------------------------------------------------- |
| `App.tsx`            | The entry: applies the saved preferences, then mounts the frame                 |
| `routes/index.ts`    | The route table: the typed `Route`s and the sections the frame lists            |
| `routes/page.tsx`    | Which page draws each route                                                     |
| `routes/*.tsx`       | One file per page (`routes/inbox/` holds a section with more than one page)     |
| `features/`          | A feature's data, state and components, shared by its pages (`features/inbox/`) |
| `components/ui/`     | The shadcn-nsh components, copied in by the CLI: yours to change                |
| `components/layout/` | The app's frame (`AdaptiveNav`), the page, the error screen                     |
| `lib/`               | The app's helpers (`preferences.ts`, `icons.ts`); `lib/ui/` is the library's    |
| `locales/`           | The app's words (`app.yml`) beside the components' (`ui.yml`)                   |
| `tests/`             | `nsh test` scenarios: a phone, a phone-sized browser and a desktop window       |

Imports go through `@/` (the app's root), so a page imports `@/components/ui/button` and `@/features/inbox/store` wherever it sits.

### The frame on each platform

`components/layout/app-shell.tsx` gives the sections to the library's [`AdaptiveNav`](/components/adaptive-nav), which picks the frame from the window's size class (UIKit's on iOS; elsewhere compact below 600 points across):

- **Sidebar** (a regular window): a desktop window, an iPad, and a tablet or browser at least 600 points across. [`NavColumns`](/components/nav-columns) lists the sections in a `SplitView` sidebar beside the section's page. Each column's header ([`SplitViewHeader`](/components/split-view)) is part of the window's title bar, so the system's window buttons sit beside the sidebar's title.
- **Tabs** (a compact window): a phone, and a narrower browser. [`NavTabs`](/components/nav-tabs) shows the sections as tabs: iOS and Android show their system tab bar (`nsh/mobile`'s `TabBar`, SF Symbols on iOS), and a browser shows a tab bar drawn in the theme. Set `compact="drawer"` for a menu button that opens the sections in a drawer instead.
- **Drawer** (a compact desktop window): a desktop window too narrow for the sidebar. The page's menu button opens [`NavDrawer`](/components/nav-drawer), the sections in a panel over the page.

Every frame takes the same sections, as data (`destinations` in `routes/index.ts`), and the same stack per section (`stackOf`), so a section keeps its pages in any frame and as the window changes. Pressing the section shown again goes back to its first page.

`App.tsx` wraps the app in `AppWindow` (`components/layout/app-window.tsx`, the template's own file to change). On the desktops it builds the menu bar from the same sections (a Go menu, ⌘1…⌘9) with Settings… (⌘,), and keeps the window's material in step with the theme. The phones and the web have no window of the app's own, and there it does nothing.

A page never knows which frame it is in. It renders a `Page` (`components/layout/page.tsx`), which gets the system header on iOS and Android and the column header on a desktop and the web, with the frame's button before the title of a section's first page.

### Add a page

1. Add its route to `Route` in `routes/index.ts`, and a section to `SECTIONS` if it is one.
2. Write the page in `routes/`, rendering a `Page`.
3. Map the route to it in `routes/page.tsx`.
4. Add its words to `locales/app.yml`, in every language the file has.

Then `npx shadcn-nsh@latest add <name>` brings in any component it needs, and a scenario in `tests/` keeps it working on a phone and a desktop.

### Another theme

The settings screen offers the native theme and Apple, Material, WinUI 3 and NSH Gallery on every platform; `lib/preferences.ts` lists them. To offer another, add its theme item (`npx shadcn-nsh@latest add theme-shadcn`), its id in the `theme` options of `preferences`, and its entry in `themeOf`. The choices are kept as [preferences](./customizing#keep-the-users-choice). The build-time theme stays the native one `create` installed.

## The showcase template

```npm
npx shadcn-nsh@latest create my-showcase -t showcase
```

`showcase` is the app behind [See it running](/showcase): a scene for every component and for what Native Shell itself draws, and four whole apps (stocks, an AI chat, photos and a block editor). A menu switches the theme, the accent and light or dark while it runs. Start from it to read working code, or to keep the scenes you want and delete the rest.

| Path                 | What it holds                                                                 |
| -------------------- | ----------------------------------------------------------------------------- |
| `routes/index.ts`    | The scenes, by group                                                          |
| `routes/<group>/`    | One file per scene                                                            |
| `features/`          | Parts only some scenes use: `chat/`, `stocks/`, `editors/`                    |
| `components/layout/` | The shell: the sidebar, the scene's pane, the phone's list, the settings menu |
| `components/kit.tsx` | The page, card and row every scene is laid out with                           |
| `lib/preferences.ts` | The theme, accent and appearance the user chose, kept for the next start      |
| `tests/`             | `nsh test` scenarios for the shell and the scenes                             |

It installs almost every component, all the themes and one npm package, `lucide`, for the scenes' icons.

**Trim its permissions before you ship.** Its `nsh.json` asks for what all the scenes together need: any network host, starting processes such as `sh` and `claude`, notifications and more. The app's `README.md` lists which scene uses each capability and how to delete a scene.
