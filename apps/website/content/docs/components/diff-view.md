---
title: DiffView
description: Up and down tints for additions and deletions, with hunk actions.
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
import { DiffView, DiffHunkActions, diffHunkTone } from "@/components/ui/diff-view";
```

```tsx
<DiffView
  oldValue={before}
  newValue={after}
  layout="unified"
  renderHunkActions={(hunk) => (
    <DiffHunkActions
      index={hunk.index}
      tone={diffHunkTone(hunk, "unified")}
      onRevert={() => ref?.revertHunk(hunk.index)}
      onKeep={() => ref?.acceptHunk(hunk.index)}
    />
  )}
/>
```

`DiffView` wears the library's diff look: added lines on the up tint, deleted on the down tint, the words changed within a line on a stronger one.

## Examples

### Tone

`DiffHunkActions` takes a `tone` for the backing it fades in over: `diffHunkTone` answers the change's own row (`up` for an added line, `down` for a deleted one), and any of the theme's tones works, read where the backing is drawn.

```tsx
<DiffHunkActions index={0} tone="up" onRevert={() => {}} onKeep={() => {}} />
<DiffHunkActions index={1} tone={() => (verdict() === "bad" ? "destructive" : "warn")} onRevert={() => {}} onKeep={() => {}} />
```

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

`layout="split"` puts the old text on the left and the new on the right.

```tsx
<DiffView layout="split" oldValue={before} newValue={after} language="rust" />
```

### Actions on a change

`renderHunkActions` drops `DiffHunkActions` onto each change; `diffHunkTone` picks the tint its backing needs.

```tsx
<DiffView
  oldValue={before}
  newValue={after}
  renderHunkActions={(hunk) => (
    <DiffHunkActions
      index={hunk.index}
      tone={diffHunkTone(hunk, "unified")}
      onRevert={() => ref?.revertHunk(hunk.index)}
      onKeep={() => ref?.acceptHunk(hunk.index)}
    />
  )}
/>
```

### Theme colors

`DiffView` wears the library's tints. Pass `styles` with only the parts you change; the rest keep the library's.

```tsx
<DiffView
  oldValue={before}
  newValue={after}
  styles={{ wordAdded: { backgroundColor: "transparent" } }}
/>
```

## API

| Part              | Props                                                       | Description                 |
| ----------------- | ----------------------------------------------------------- | --------------------------- |
| `DiffView`        | every `nsh/base` DiffView prop; `styles` over the diff look | Two texts, or a patch       |
| `DiffHunkActions` | `index`, `iconOnly`, `tone`, `onRevert`, `onKeep`           | Revert and Keep on a change |

A change reverted or kept reports the texts now as `oldValue` and `newValue`: `onChange(change,
details)`, `details.reason` `"none"` (`nsh/base` carries no reason for the press).

### DiffView

<!-- api:DiffView -->

| Prop       | Type                                                   | Default |
| ---------- | ------------------------------------------------------ | ------- |
| `onChange` | `(change: DiffChange, details: ChangeDetails) => void` |         |

<!-- /api -->

### DiffHunkActions

<!-- api:DiffHunkActions -->

| Prop        | Type                                           | Default |
| ----------- | ---------------------------------------------- | ------- |
| `index`     | `number`                                       |         |
| `iconOnly`  | `boolean`                                      |         |
| `tone`      | `Live<Tone>`                                   |         |
| `onRevert`  | `() => void`                                   |         |
| `onKeep`    | `() => void`                                   |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

Every prop of [`nsh/base` DiffView](https://nsh.dev/elements/diff-view) passes through.
