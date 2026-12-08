---
title: Resizable
description: Resize handles with a quiet hairline and a growing thumb.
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

## Composition

Use the following composition to build a `ResizablePanelGroup`:

```text
ResizablePanelGroup
└── ResizablePanel
```

## Examples

### A sidebar

`size` is the panel's current width; `onResize` reports the drag.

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

`axis="vertical"` stacks the panels, with the handle's hairline along the column.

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

`ResizablePanelGroup` draws its handles: the hairline across the boundary, and a thumb that grows under the pointer and while dragged. Every prop of [`nsh/base` ResizablePanelGroup](https://nsh.dev/elements/resizable) passes through.

A line drawn elsewhere — beside the group, or between panes of the app's own — is `dividerLine(thickness)`: `Separator`'s hairline (`stroke.hairline` in the theme's `border` color) on the `width`, `height` or `flexBasis` axis. It returns the line's `class` (the color, so the app's own class after it restyles the line) and its `style` (the thickness); spread the style and join the class on the view. `handleThumb()` returns the grip's class, for a handle the app lays out itself.

| Part                  | Props | Description                                              |
| --------------------- | ----- | -------------------------------------------------------- |
| `ResizablePanelGroup` |       | Draws its handles on the axis                            |
| `ResizablePanel`      |       | `size` is its current width; `onResize` reports the drag |
