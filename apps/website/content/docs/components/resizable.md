---
title: Resizable
description: Resize handles with a quiet hairline and a growing thumb.
related: [separator]
component: true
demo: resizable
---

## Installation

```npm
npx shadcn-nsh@latest add resizable
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { ResizablePanelGroup } from "shadcn-nsh/resizable";
```

## Usage

```tsx
import { ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
```

```tsx
<ResizablePanelGroup style={{ height: 200 }}>
  <ResizablePanel size={160} minSize={100}>
    Sidebar
  </ResizablePanel>
  <ResizablePanel>Main</ResizablePanel>
</ResizablePanelGroup>
```

Panels side by side or, with `axis="vertical"`, stacked, a draggable handle between them. The group
draws its handles, the app owns each panel's `size`; for a line that does not move, use a
[Separator](/components/separator).

## Composition

Use the following composition to build a `ResizablePanelGroup`:

```text
ResizablePanelGroup
└── ResizablePanel
```

## Examples

### A sidebar

```tsx
<ResizablePanelGroup style={{ height: 120 }} handleAccessibilityLabel="Resize the sidebar">
  <ResizablePanel
    size={sidebar()}
    minSize={100}
    maxSize={240}
    onResize={({ size }) => sidebar.set(Math.round(size))}
  >
    <Text>Files</Text>
  </ResizablePanel>
  <ResizablePanel>
    <Text>Editor</Text>
  </ResizablePanel>
</ResizablePanelGroup>
```

### Vertical

```tsx
<ResizablePanelGroup axis="vertical" style={{ height: 240 }}>
  <ResizablePanel size={120}>
    <Text>Top</Text>
  </ResizablePanel>
  <ResizablePanel>
    <Text>Bottom</Text>
  </ResizablePanel>
</ResizablePanelGroup>
```

## API

`ResizablePanelGroup` draws its handles — the hairline across the boundary and a thumb that grows
under the pointer and while dragged — and every prop of
[`nsh/base` ResizablePanelGroup](https://nsh.dev/elements/resizable) passes through; a horizontal
group's hairline runs across the row, a `vertical` one's down the column. `size` is the size a panel
asks for along the axis; a drag keeps the size the user chose until the app passes a new one.
`dividerLine(thickness)` returns the class and style of the same hairline on `width`, `height` or
`flexBasis`, for a line the app draws itself: the class carries the colour, so your own class after
it restyles the line, and the style carries the thickness, so spread it and join the class on the
view. `handleThumb()` returns the grip's class.

| Part                  | Props                                                                                                                                 | Description                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `ResizablePanelGroup` | `axis` (`"horizontal" \| "vertical"`, default `"horizontal"`), `handleAccessibilityLabel`, `onResize({ sizes })`, and every base prop | Draws its handles on the axis                                           |
| `ResizablePanel`      | `size`, `minSize`, `maxSize`, `onResize({ size })`                                                                                    | A panel; `size` is what it asks for along the axis, `onResize` the drag |
