---
title: DiffView
description: Two versions of a text, or a patch, line by line, with revert and keep on each change.
component: true
demo: diff-view
---

## Installation

```npm
npx shadcn-nsh@latest add diff-view
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { DiffView } from "shadcn-nsh/diff-view";
```

## Usage

```tsx
import { DiffView, DiffHunkActions, diffHunkRow } from "@/components/ui/diff-view";
```

```tsx
<DiffView
  oldValue={before}
  newValue={after}
  layout="unified"
  renderHunkActions={(hunk) => (
    <DiffHunkActions
      index={hunk.index}
      row={diffHunkRow(hunk, "unified")}
      onRevert={() => ref?.revertHunk(hunk.index)}
      onKeep={() => ref?.acceptHunk(hunk.index)}
    />
  )}
/>
```

`DiffView` draws two versions of a text, or a patch, line by line. `DiffHunkActions` puts revert and
keep on a change as two icon buttons, named for screen readers.

## Examples

### Unified

```tsx
<DiffView
  layout="unified"
  oldValue={'fn main() {\n    println!("alpha");\n}'}
  newValue={'fn main() {\n    println!("gamma");\n}'}
  language="rust"
/>
```

### Side by side

```tsx
<DiffView layout="split" oldValue={before} newValue={after} language="rust" />
```

### Actions on a change

```tsx
<DiffView
  oldValue={before}
  newValue={after}
  renderHunkActions={(hunk) => (
    <DiffHunkActions
      index={hunk.index}
      row={diffHunkRow(hunk, "unified")}
      onRevert={() => ref?.revertHunk(hunk.index)}
      onKeep={() => ref?.acceptHunk(hunk.index)}
    />
  )}
/>
```

### Styles

```tsx
<DiffView
  oldValue={before}
  newValue={after}
  styles={{ wordAdded: { backgroundColor: "transparent" } }}
/>
```

### Revealing a line

```tsx
import { signal } from "nsh";

import { Button } from "@/components/ui/button";
import { DiffView, type DiffViewRef, type DiffVisibleRange } from "@/components/ui/diff-view";

const visible = signal<DiffVisibleRange | null>(null);
const diff = signal<DiffViewRef | null>(null);

<DiffView
  ref={(node) => diff.set(node)}
  oldValue={before}
  newValue={after}
  style={{ width: 420, height: 240 }}
  onVisibleRangeChange={({ visibleRange }) => visible.set(visibleRange)}
/>;
<Button onPress={() => diff()?.revealLine("new", 119, { vertical: "start" })}>
  Reveal line 120
</Button>;
```

## API

Props of [`nsh/base` DiffView](https://nsh.dev/elements/diff-view) pass through; `styles` paints its
parts over the diff look, part by part. `revealLine`, `visibleRange` and `onVisibleRangeChange` stay
as the base reports them: `revealLine` scrolls a line of the old or new side (counted from 0) into view, expanding what hides it, and
`onVisibleRangeChange` reports the visible old and new line ranges whenever the viewport changes.

| Part              | Props                                                       | Description                 |
| ----------------- | ----------------------------------------------------------- | --------------------------- |
| `DiffView`        | every `nsh/base` DiffView prop; `styles` over the diff look | Two texts, or a patch       |
| `DiffHunkActions` | `index`, `row`, `onRevert`, `onKeep`                        | Revert and Keep on a change |

### DiffView

<!-- api:DiffView -->

| Prop       | Type                                                   | Default |
| ---------- | ------------------------------------------------------ | ------- |
| `onChange` | `(change: DiffChange, details: ChangeDetails) => void` |         |

<!-- /api -->

`layout="split"` puts the old text on the left and the new on the right. A change reverted or kept
reports the texts now as `oldValue` and `newValue` through `onChange(change, details)`;
`details.reason` is `"none"`.

### DiffHunkActions

<!-- api:DiffHunkActions -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `index`     | `number`                                       |         |
| `row`       | `Live<"added" \| "deleted" \| undefined>`      |         |
| `onRevert`  | `() => void`                                   |         |
| `onKeep`    | `() => void`                                   |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

`row` is the row the actions sit on, and `diffHunkRow(hunk, layout)` answers it: `"added"`,
`"deleted"`, or nothing (the card).
