---
title: SplitView
description: Two or three columns of navigation stacks, with the column header and the sidebar button in the theme's look.
component: true
demo: split-view
---

## Installation

```npm
npx shadcn-nsh@latest add split-view
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { SplitView } from "shadcn-nsh/split-view";
```

## Usage

The columns, the header a desktop draws and the button that hides the sidebar, over
[`nsh/base`'s split view](https://nsh.dev/elements/split-view), which owns which columns show and
how a phone collapses them. A pane the reader drags to resize is
[`Resizable`](/docs/components/resizable). `sidebar`, `content` and `detail` are each a `NavStack`,
and these parts are the pages inside it, not wrappers around it; leave `content` out for two
columns.

```tsx
import { createNavStack, NavStack } from "@/components/ui/nav-stack";
import {
  SplitView,
  SplitViewContent,
  SplitViewDetail,
  SplitViewSidebar,
  SplitViewTrigger,
} from "@/components/ui/split-view";
```

```tsx
const folders = createNavStack(["folders"]);
const notes = createNavStack(["notes"]);
const note = createNavStack(["note"]);
<SplitView
  style={{ flex: 1 }}
  columnVisibility={visibility()}
  onColumnVisibilityChange={(columnVisibility) => visibility.set(columnVisibility)}
  sidebar={
    <NavStack state={folders}>
      {() => <SplitViewSidebar title="Folders">{/* the folders */}</SplitViewSidebar>}
    </NavStack>
  }
  content={
    <NavStack state={notes}>
      {() => (
        <SplitViewContent title="Inbox" leading={<SplitViewTrigger />}>
          {/* the notes */}
        </SplitViewContent>
      )}
    </NavStack>
  }
  detail={
    <NavStack state={note}>
      {() => <SplitViewDetail title="Design review">{/* the note */}</SplitViewDetail>}
    </NavStack>
  }
/>;
```

## Composition

Use the following composition to build a `SplitView`:

```text
SplitView
├── SplitViewSidebar
├── SplitViewContent
│   └── SplitViewTrigger
└── SplitViewDetail
```

## Examples

### Three columns

```tsx
<SplitViewSidebar title="Folders">{/* rows */}</SplitViewSidebar>
```

### The sidebar button

```tsx
<SplitViewContent title="Inbox" leading={<SplitViewTrigger />}>
  {/* the notes */}
</SplitViewContent>
```

### On a phone

```tsx
const compact = () => horizontalSizeClass() === "compact";
<SplitViewDetail
  title={note()}
  leading={
    compact() ? (
      <BackButton title={folder()} onPress={() => visibility.set("doubleColumn")} />
    ) : undefined
  }
>
  {/* the note */}
</SplitViewDetail>;
```

### Controlled

```tsx
const visibility = signal<ColumnVisibility>("all");
<SplitView
  columnVisibility={visibility()}
  onColumnVisibilityChange={(columnVisibility) => visibility.set(columnVisibility)}
  sidebar={sidebar}
  detail={detail}
/>;
```

### Uncontrolled

```tsx
<SplitView defaultColumnVisibility="doubleColumn" sidebar={sidebar} detail={detail} />
```

## API

`SplitView` takes every prop of [`nsh/base`'s SplitView](https://nsh.dev/elements/split-view); `style` goes over the look's. A column page takes every prop of [`nsh/base`'s NavPage](https://nsh.dev/elements/nav-stack); `style` goes over the column's. `ColumnVisibility` is `nsh/base`'s, re-exported.

| Part               | Props                                                                                                                        | Description                                                                                                              |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `SplitView`        | `sidebar`, `content`, `detail`, `columnVisibility`                                                                           | The columns. `content` is optional: without it the view has two                                                          |
| `SplitViewSidebar` | `title`, `leading`, `trailing`, `header`                                                                                     | The sidebar's page: its fill, a hairline after it                                                                        |
| `SplitViewContent` | `title`, `leading`, `trailing`, `header`                                                                                     | The middle page: the page's fill, a hairline after it                                                                    |
| `SplitViewDetail`  | `title`, `leading`, `trailing`, `header`                                                                                     | The detail's page: the page's fill                                                                                       |
| `SplitViewHeader`  | `column`, `title`, `leading`, `trailing`, and every view prop                                                                | The bar a desktop draws. `header` on a column page replaces it                                                           |
| `SplitViewTrigger` | `accessibilityLabel`, `tooltip`, and every [`IconButton`](/docs/components/button) prop but `icon`, `onPress` and `children` | The sidebar button. It reports `expanded` while the sidebar shows; a press switches it, and the split reports the change |

### SplitView

<!-- api:SplitView -->

| Prop                       | Type                                                                   | Default       |
| -------------------------- | ---------------------------------------------------------------------- | ------------- |
| `defaultColumnVisibility`  | `ColumnVisibility`                                                     | `"automatic"` |
| `onColumnVisibilityChange` | `(columnVisibility: ColumnVisibility, details: ChangeDetails) => void` |               |

<!-- /api -->

`columnVisibility` is the app's when it passes one; left out, the split keeps its own, starting at
`defaultColumnVisibility`, and reports every change through `onColumnVisibilityChange`. `"automatic"`,
the default, shows every column except where iPadOS decides. Where the window is horizontally
compact one column shows, the first `columnVisibility` includes, and the way back is a button in the
page's `leading`, since a desktop has no system back between columns. A choice that brings the next
column in front sets `"doubleColumn"`, then `"detailOnly"`. A `SplitViewTrigger`'s own press reports `details.reason: "triggerPress"`; a
change the split itself reports carries `"none"`.

### SplitViewColumn

<!-- api:SplitViewColumn -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `leading`  | `JSX.Element` |         |
| `trailing` | `JSX.Element` |         |

<!-- /api -->

`leading` and `trailing` sit in the bar on a desktop; on iOS and Android they are the system
header's own buttons. Each column is a stack of its own, so pushing a page in the detail leaves the
sidebar and the content where they are. The sidebar wears the frame's chrome surface and the
content the page's fill, each with a hairline in `colors.line` after it, and the detail has none of
its own; iOS draws the columns' edges itself, so no hairline shows there.

### SplitViewHeader

<!-- api:SplitViewHeader -->

| Prop       | Type                                 | Default |
| ---------- | ------------------------------------ | ------- |
| `column`   | `"sidebar" \| "content" \| "detail"` |         |
| `title`    | `string`                             |         |
| `leading`  | `JSX.Element`                        |         |
| `trailing` | `JSX.Element`                        |         |

<!-- /api -->

Where the window's own title bar is hidden (`titleBar: { style: "hidden" }` in `nsh.json` or set
by the app while it runs, `currentWindow().set({ titleBar })`), the header is the window's title bar: it is
[`nsh/base` TitleBar](https://nsh.dev/elements/title-bar), so it drags the window, double clicks
as the system's bar does, and keeps its items clear of the window's buttons only in the column that
meets them. It is then at least as tall as the window's title bar area. An app wraps it in no
`TitleBar` of its own.

iOS and Android show the system header, which takes the page's `title`, `leading` and `trailing`
itself, so a column page does not draw this bar there.

### SplitViewTrigger

<!-- api:SplitViewTrigger -->

| Prop                 | Type             | Default |
| -------------------- | ---------------- | ------- |
| `accessibilityLabel` | `string \| null` |         |
| `tooltip`            | `JSX.Element`    |         |

<!-- /api -->

It changes the columns of the split it sits in, so it takes no value of its own and works whether
that split is controlled or not; the change comes back through the split's
`onColumnVisibilityChange`. It is a plain button, not a toggle: screen readers hear `expanded` while the sidebar shows. A press turns `"all"` into
`"detailOnly"` in two columns and `"doubleColumn"` in three, and any of them into `"all"`. iOS draws
the system's sidebar button, so leave this one out there; `accessibilityLabel` defaults to "Sidebar".
Its look does not change with the sidebar: it is a ghost button whichever columns show.
