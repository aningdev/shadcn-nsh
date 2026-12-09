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

`DiffView` draws two versions of a text, or a patch, line by line: added lines on the theme's
success tint, deleted ones on its destructive tint, the words changed within a line on a stronger
one. `DiffHunkActions` puts revert and keep on a change.

## Examples

### Tone

```tsx
<DiffHunkActions index={0} tone="success" onRevert={() => {}} onKeep={() => {}} />
<DiffHunkActions
  index={1}
  tone={() => (verdict() === "bad" ? "destructive" : "warning")}
  onRevert={() => {}}
  onKeep={() => {}}
/>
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
      tone={diffHunkTone(hunk, "unified")}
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

## API

Every prop of [`nsh/base` DiffView](https://nsh.dev/elements/diff-view) passes through; `styles`
paints its parts over the diff look, part by part.

| Part              | Props                                                       | Description                 |
| ----------------- | ----------------------------------------------------------- | --------------------------- |
| `DiffView`        | every `nsh/base` DiffView prop; `styles` over the diff look | Two texts, or a patch       |
| `DiffHunkActions` | `index`, `iconOnly`, `tone`, `onRevert`, `onKeep`           | Revert and Keep on a change |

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
| `iconOnly`  | `boolean`                                      |         |
| `tone`      | `Live<Tone>`                                   |         |
| `onRevert`  | `() => void`                                   |         |
| `onKeep`    | `() => void`                                   |         |
| `class`     | `string`                                       |         |
| `classList` | `Record<string, boolean \| null \| undefined>` |         |
| `style`     | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

`tone` is the backing the actions fade in over — any of the theme's tones, a function read
where the backing is drawn — and `diffHunkTone(hunk, layout)` answers the change's own row:
`"success"`, `"destructive"`, or nothing.
