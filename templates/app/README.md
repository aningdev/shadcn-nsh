# shadcn-nsh app template

A [Native Shell](https://github.com/longbridge/nsh) app built with shadcn-nsh components, laid out
like an ordinary TSX front-end project. One source runs on macOS, Windows, Linux, iOS, Android and
the web.

## Run it

In this repository the components are installed for you:

```sh
bun run dev:template    # install the components into templates/app, then `nsh run` it
bun run test:template   # the same, then `nsh test` it
```

To start an app of your own from it:

```sh
npx shadcn-nsh@latest create my-app
cd my-app
nsh run
```

## Layout

| Path                 | What it holds                                                                   |
| -------------------- | ------------------------------------------------------------------------------- |
| `App.tsx`            | The entry: applies the saved preferences, then mounts the frame                 |
| `routes/index.ts`    | The route table: the typed `Route`s and the sections the frame lists            |
| `routes/page.tsx`    | Which page draws each route                                                     |
| `routes/*.tsx`       | One file per page (`routes/inbox/` holds a section with more than one page)     |
| `features/`          | A feature's data, state and components, shared by its pages (`features/inbox/`) |
| `components/ui/`     | The shadcn-nsh components, copied in by `shadcn-nsh add`: yours to change       |
| `components/layout/` | The app's frame (`AdaptiveNav`), the page, the error screen                     |
| `lib/`               | The app's helpers (`preferences.ts`, `icons.ts`); `lib/ui/` is the library's    |
| `locales/`           | The app's words (`app.yml`) beside the components' (`ui.yml`)                   |
| `tests/`             | `nsh test` scenarios: a phone, a phone-sized browser and a desktop window       |

## The frame on each platform

`components/layout/app-shell.tsx` gives the sections to the library's `AdaptiveNav`, which picks the
frame from the window's size class (UIKit's on iOS; elsewhere compact below 600 points across):

- **Sidebar** (a regular window): a desktop window, an iPad, and a tablet or browser at least 600
  points across. `NavColumns` lists the sections in a `SplitView` sidebar beside the section's
  page; each column's header (`SplitViewHeader`) is part of the window's title bar, so the
  system's window buttons sit beside the sidebar's title.
- **Tabs** (a compact window): a phone, and a narrower browser. `NavTabs` shows the sections as
  tabs: iOS and Android show their system tab bar (`nsh/mobile`'s `TabBar`, SF Symbols on iOS); a
  browser shows a tab bar drawn in the theme. Set `compact="drawer"` for a menu button that opens
  the sections in a drawer instead.
- **Drawer** (a compact desktop window): a desktop window too narrow for the sidebar. The page's
  menu button opens `NavDrawer`, the sections in a panel over the page.

Every frame takes the same sections, as data (`destinations` in `routes/index.ts`), and the same
stack per section (`stackOf`), so a section keeps its pages in any frame and as the window changes.
Pressing the section shown again goes back to its first page.

`App.tsx` wraps the app in `AppWindow` (`components/layout/app-window.tsx`, the app's own file). On the desktops it builds the menu bar from the same
sections (a Go menu, ⌘1…⌘9) with Settings… (⌘,), and keeps the window's material in step with the
theme: Apple's sidebar glass, WinUI's Mica. The phones and the web have no window of the app's own,
and there it does nothing.

Pages never know which frame they are in: each renders a `Page` (`components/layout/page.tsx`),
which gets the system header on iOS and Android and the column header on a desktop and the web,
with the frame's button before the title of a section's first page.

## Add a page

1. Add its route to `Route` in `routes/index.ts`, and a section to `SECTIONS` if it is one.
2. Write the page in `routes/`, rendering a `Page`.
3. Map the route to it in `routes/page.tsx`.
4. Add its words to `locales/app.yml`, in every language the file has.
