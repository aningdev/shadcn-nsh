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

| Path                 | What it holds                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `App.tsx`            | The entry: applies the saved preferences, then mounts the shell                           |
| `routes/index.ts`    | The route table: the typed `Route`s and the sections the sidebar and tabs list            |
| `routes/page.tsx`    | Which page draws each route                                                               |
| `routes/*.tsx`       | One file per page (`routes/inbox/` holds a section with more than one page)               |
| `features/`          | A feature's data, state and components, shared by its pages (`features/inbox/`)           |
| `components/ui/`     | The shadcn-nsh components, copied in by `shadcn-nsh add`: yours to change                 |
| `components/layout/` | The app's frame: the two shells, the page, the headers                                    |
| `lib/`               | The app's helpers (`layout.ts`, `preferences.ts`, `icons.ts`); `lib/ui/` is the library's |
| `locales/`           | The app's words (`app.yml`) beside the components' (`ui.yml`)                             |
| `tests/`             | `nsh test` scenarios: a phone, a phone-sized browser and a desktop window                 |

## The frame on each platform

`lib/layout.ts` picks one of two shells from the window:

- **Sidebar** (`components/layout/sidebar-shell.tsx`): a desktop app's window at any size, and a
  tablet or browser at least 900 points across. `NavColumns` lists the sections in a `SplitView`
  sidebar beside the section's page; each column's header is part of the window's title bar
  (`ColumnHeader`), so the system's window buttons sit beside the sidebar's title. A desktop
  window narrower than 700 points folds the sidebar away behind its trigger.
- **Tabs** (`components/layout/tabs-shell.tsx`): a phone, and a narrower browser. `NavTabs` shows
  the sections as tabs: iOS and Android show their system tab bar (`nsh/mobile`'s `TabBar`, SF
  Symbols on iOS); a browser shows a tab bar drawn in the theme. Pressing the tab shown again goes
  back to its first page.

Both shells take the same sections, as data (`destinations` in `routes/index.ts`), and the same
stack per section (`stackOf`), so a section keeps its pages in either shell and as the window
grows from tabs into a sidebar and back.

Pages never know which shell they are in: each renders a `Page` (`components/layout/page.tsx`),
which gets the system header on iOS and Android, the page header on the web, and the column
header in the sidebar shell.

## Add a page

1. Add its route to `Route` in `routes/index.ts`, and a section to `SECTIONS` if it is one.
2. Write the page in `routes/`, rendering a `Page`.
3. Map the route to it in `routes/page.tsx`.
4. Add its words to `locales/app.yml`, in every language the file has.
