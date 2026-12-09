---
title: DockArea
description: Dockable workspace chrome for tabs, splits, and edge docks.
component: true
demo: dock-area
---

## Installation

```npm
npx shadcn-nsh@latest add dock-area
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { DockArea } from "shadcn-nsh/dock-area";
```

## Usage

```tsx
import { DockArea, DockDragPreview, DockTab } from "@/components/ui/dock-area";
```

```tsx
<DockArea defaultLayout={layout} style={{ height: 240 }} />
```

`DockArea` lays out tabs, splits and edge docks from a layout object; `renderPanel` draws each
panel's contents, keyed by the panel, so a panel keeps its state wherever it moves. Pass `DockTab`,
`DockDragPreview` and `renderEmpty` to draw the parts yourself, or leave them out for the library's.

## Examples

### Tabs

```tsx
const layout: DockAreaLayout = {
  center: { type: "tabs", panels: ["readme", "preview"], activeIndex: 0 },
};

<DockArea
  defaultLayout={layout}
  renderTab={(tab) => <DockTab title={tab.panel} active={tab.active} />}
  renderPanel={(panel) => <Text>{panel.id}</Text>}
/>;
```

### Default chrome

```tsx
<DockArea defaultLayout={layout} style={{ height: 240 }} />
```

### Closing tabs

```tsx
let area!: DockAreaRef;

<DockArea
  ref={(r) => (area = r)}
  defaultLayout={layout}
  renderTab={(tab) => (
    <DockTab title={tab.panel} active={tab.active} onClose={() => area.closePanel(tab.panel)} />
  )}
/>;
```

## API

`DockArea` applies its chrome classes and, where a render prop is left out, draws `DockTab`,
`DockDragPreview` and an empty state; `groupClass` follows the look's `flex-1 bg-muted`, so
`groupClass="bg-card"` replaces the fill and draws card-colored groups without `groupStyle`.
Every prop of
[`nsh/base` DockArea](https://nsh.dev/elements/dock) passes through, and so do the types its props,
its ref and its callbacks name: `DockAreaProps`, `DockAreaRef`, `DockAreaLayout`, `DockRegion`,
`DockNode`, `DockPlacement`, `DockPanel`, `DockPanelOptions`, `DockTarget`, `DockDropIndicator`,
`DockInfo` and `DockTabValue`.

| Part              | Props                                                                                                                               | Description                               |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `DockArea`        | every `nsh/base` DockArea prop; `renderTab`, `renderDragPreview`, `renderEmpty` and the part classes, the caller's after the area's | Tabs, splits and edge docks               |
| `DockTab`         | `title`, `active`, `testID`, `onClose`, `closeAccessibilityLabel`, `children`                                                       | A tab's title, underline and close button |
| `DockDragPreview` | `title`                                                                                                                             | A dragged tab's chip                      |

`DockTab` with `onClose` carries a close button — at the tab's end, faded in while the pointer is
over it, on the shown tab only on a touch screen, beside the title in a terminal — named by
`closeAccessibilityLabel`, `Close <title>` unless set.

`DockTabValue` is what `renderTab` and `renderDragPreview` receive: `nsh/base`'s `DockTab`, named so
here because `DockTab` is the component the tab is drawn with.
