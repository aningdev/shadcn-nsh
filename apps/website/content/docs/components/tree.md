---
title: Tree
description: A virtualized tree with chevrons and folder icons.
related: [table]
component: true
demo: tree
---

## Installation

```npm
npx shadcn-nsh@latest add tree
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Tree } from "shadcn-nsh/tree";
```

## Usage

```tsx
import { Tree, type TreeItem } from "@/components/ui/tree";
```

```tsx
<Tree items={items} defaultExpanded={["src"]} />
```

A tree lists nested items, and only the rows in view are made. A [Table](/components/table) is
for rows that do not nest.

## Examples

### Folders

```tsx
const items: TreeItem[] = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "app", label: "App.tsx" },
      { id: "kit", label: "kit.tsx" },
    ],
  },
  { id: "readme", label: "README.md" },
];

<Tree items={items} style={{ width: 280, maxHeight: 220 }} />;
```

### Expanded

```tsx
<Tree items={items} defaultExpanded={["src"]} />
```

### Height

```tsx
import { treeRowHeight } from "@/components/ui/tree";

<Tree items={items} style={{ height: 8 * treeRowHeight() + 12 }} />;
```

### A large tree

```tsx
const logs: TreeItem[] = Array.from({ length: 100 }, (_, f) => ({
  id: `f${f}`,
  label: `Folder ${String(f + 1).padStart(3, "0")}`,
  children: Array.from({ length: 100 }, (_, i) => ({
    id: `f${f}/${i}`,
    label: `file-${f + 1}-${i + 1}.log`,
  })),
}));

<Tree
  items={logs}
  expanded={open()}
  selected={selected()}
  accessibilityLabel="Logs"
  style={{ height: 288 }}
  onExpandedChange={(expanded) => open.set(expanded)}
  onSelectedChange={(selected) => selected.set(selected)}
/>;
```

## API

Every prop of [`nsh/base` Tree](https://nsh.dev/elements/tree) passes through; `renderItem` draws the
rows and defaults to `TreeRow`. `details.reason` is `"none"`: `nsh/base` carries no reason for an
expand or a selection. Give the tree a height: it scrolls inside it, with 6 points of padding at
each side.

A row is `treeRowHeight()` tall — 28 points with a pointer and the theme's tallest control height
(48 in the NSH Gallery theme) on a touch screen — so `height: rows * treeRowHeight()` plus the
list's padding shows that many rows. The row's selected background (`list.item.selected`), its
transient highlight and a note's ink are classes of `itemClass`, and a row's `style` wins over them.

| Part            | Props                                                                                | Description                                                          |
| --------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| `Tree`          | `items`, `defaultExpanded`, `renderItem`, `onSelect`, and every `nsh/base` Tree prop | The virtualized list of rows, in a card, `TreeRow` by default        |
| `TreeRow`       | `entry`, `icon`, `tint`, `description`, and every view prop                          | A row: its chevron, its icon, its label and a description at the end |
| `treeRowHeight` | —                                                                                    | A row's height: 28 with a pointer, the tallest on touch              |

### Tree

<!-- api:Tree -->

| Prop               | Type                                                   | Default |
| ------------------ | ------------------------------------------------------ | ------- |
| `onExpandedChange` | `(expanded: string[], details: ChangeDetails) => void` |         |
| `onSelectedChange` | `(selected: string, details: ChangeDetails) => void`   |         |
| `onExpand`         | `(id: string, details: ChangeDetails) => void`         |         |
| `onCollapse`       | `(id: string, details: ChangeDetails) => void`         |         |
| `onAction`         | `(id: string, details: ChangeDetails) => void`         |         |

<!-- /api -->

A folder opens on a press on its row or on its chevron; Return on a leaf is `onAction`.

### TreeRow

<!-- api:TreeRow -->

| Prop          | Type         | Default |
| ------------- | ------------ | ------- |
| `entry`       | `TreeEntry`  |         |
| `icon`        | `IconSource` |         |
| `tint`        | `string`     |         |
| `description` | `string`     |         |

<!-- /api -->
