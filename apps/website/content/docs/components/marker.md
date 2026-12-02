---
title: Marker
description: "A line in a conversation that is not a message: a status, a note, a labeled separator."
component: true
demo: marker
---

## Installation

```npm
npx shadcn-nsh@latest add marker
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Marker } from "shadcn-nsh/marker";
```

## Usage

```tsx
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";
```

```tsx
<Marker>
  <MarkerIcon icon={Search} />
  <MarkerContent>Explored 4 files</MarkerContent>
</Marker>
```

A Marker is a whole line in a conversation, not a label on something else. A short label beside an item takes a [Badge](/docs/components/badge); quiet state in a row or header takes a [Status](/docs/components/status).

## Composition

Use the following composition to build a `Marker`:

```text
Marker
├── MarkerIcon
└── MarkerContent
```

## Examples

### Inline

`Marker` is one muted line at the body's size, at least 16 points tall, an icon 8 points before
the text. `MarkerIcon` takes an icon (`icon`: a lucide node, or an image source such as a set's) or a part
of its own as children — a `Spinner`, for a status.

```tsx
<Marker>
  <MarkerIcon icon={GitBranch} />
  <MarkerContent>Switched to a new branch</MarkerContent>
</Marker>
```

### Separator

`variant="separator"` centers the label between two hairlines, each taking the room left on its
side. Use it for a date, a compaction, or the start of a section.

```tsx
<Marker variant="separator">
  <MarkerContent>Today</MarkerContent>
</Marker>
```

### Border

`variant="border"` keeps the inline layout and closes the line with a hairline 8 points under it,
for a row that separates what follows.

```tsx
<Marker variant="border">
  <MarkerIcon icon={FileText} />
  <MarkerContent>Opened implementation notes</MarkerContent>
</Marker>
```

### Status

A marker that is still going takes a `Spinner` in `MarkerIcon`. `MarkerContent`'s `announce` is
the line itself, read out as it changes; the line it starts with was there already and is not
announced:

```tsx
<Marker>
  <MarkerIcon>
    <Spinner size="sm" tint={colors.mutedForeground} />
  </MarkerIcon>
  <MarkerContent announce={status()} />
</Marker>
```

### A marker that acts

Give the marker `onPress` and `role="button"`: its line is underlined and the pointer over it is a
hand.

```tsx
<Marker role="button" onPress={() => open("https://github.com/…/pull/1")}>
  <MarkerIcon icon={ExternalLink} />
  <MarkerContent>View the pull request</MarkerContent>
</Marker>
```

## API

| Part            | Props                                         | Description                                    |
| --------------- | --------------------------------------------- | ---------------------------------------------- |
| `Marker`        | `variant`; every `nsh` View prop              | A line in a conversation that is not a message |
| `MarkerIcon`    | `icon`, `children`; every `nsh` View prop     | The icon beside the line                       |
| `MarkerContent` | `children`, `announce`; every `nsh` Text prop | The line's words                               |

### Marker

<!-- api:Marker -->

| Prop      | Type                                   | Default     |
| --------- | -------------------------------------- | ----------- |
| `variant` | `"default" \| "border" \| "separator"` | `"default"` |

<!-- /api -->

### MarkerIcon

<!-- api:MarkerIcon -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `icon`     | `IconSource`  |         |
| `children` | `JSX.Element` |         |

<!-- /api -->

### MarkerContent

<!-- api:MarkerContent -->

| Prop       | Type                       | Default |
| ---------- | -------------------------- | ------- |
| `children` | `string \| JSX.Element`    |         |
| `announce` | `string \| (() => string)` |         |

<!-- /api -->

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on `Marker` and
`MarkerIcon` (`role`, `onPress`, `accessibilityLabel`, …), and every prop of
[`nsh` Text](https://nsh.dev/elements/text) on `MarkerContent`. Style props go over the look's:
`style` on a `View` or `Text` part.

| Prop       | On              | Type                                   | Default   |
| ---------- | --------------- | -------------------------------------- | --------- |
| `variant`  | `Marker`        | `"default" \| "border" \| "separator"` | `default` |
| `icon`     | `MarkerIcon`    | `IconNode` (from `lucide`)             |           |
| `children` | `MarkerContent` | `string \| JSX.Element`                |           |
| `announce` | `MarkerContent` | `string \| (() => string)`             |           |

The line is in the muted ink at the body's size (13 points with a pointer, 15 on a touch screen),
its icon 16 points in the same ink; a marker's icon box is never shrunk by a tight row. In a
terminal the icon is drawn as NSH draws icons there (a check is `✓`, the others show nothing) and
the rules are hairlines.
