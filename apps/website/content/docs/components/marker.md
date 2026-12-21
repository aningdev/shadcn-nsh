---
title: Marker
description: "A line in a conversation that is not a message: a status, a note, a labeled separator."
related: [badge, status]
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

A Marker is a whole line in a conversation, not a label on something else. A short label beside an item takes a [Badge](/components/badge); quiet state in a row or header takes a [Status](/components/status).

## Composition

Use the following composition to build a `Marker`:

```text
Marker
├── MarkerIcon
└── MarkerContent
```

## Examples

### Inline

```tsx
<Marker>
  <MarkerIcon icon={GitBranch} />
  <MarkerContent>Switched to a new branch</MarkerContent>
</Marker>
```

### Separator

```tsx
<Marker variant="separator">
  <MarkerContent>Today</MarkerContent>
</Marker>
```

### Border

```tsx
<Marker variant="border">
  <MarkerIcon icon={FileText} />
  <MarkerContent>Opened implementation notes</MarkerContent>
</Marker>
```

### Status

```tsx
<Marker>
  <MarkerIcon>
    <Spinner size="sm" tint={colors.mutedForeground} />
  </MarkerIcon>
  <MarkerContent announce={status()} />
</Marker>
```

### A marker that acts

```tsx
<Marker role="button" onPress={() => open("https://github.com/…/pull/1")}>
  <MarkerIcon icon={ExternalLink} />
  <MarkerContent>View the pull request</MarkerContent>
</Marker>
```

## API

| Part            | Props                                                                                                              | Description                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `Marker`        | `variant`: `default`, `border` (a hairline under it) or `separator` (hairlines either side); every `nsh` View prop | A line in a conversation that is not a message |
| `MarkerIcon`    | `icon`, `children`; every `nsh` View prop                                                                          | The icon beside the line                       |
| `MarkerContent` | `children`, `announce`; every `nsh` Text prop                                                                      | The line's words                               |

### Marker

<!-- api:Marker -->

| Prop      | Type                                   | Default     |
| --------- | -------------------------------------- | ----------- |
| `variant` | `"default" \| "border" \| "separator"` | `"default"` |
| `onPress` | `() => unknown`                        |             |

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

The line is the muted ink at the body's size — 13 points with a pointer, 15 on a touch screen — at
least 16 points tall, its icon 16 points and 8 points before the text; `border` keeps 8 points
under the line before its hairline, and a `separator` label takes its own width and is centred
between two rules that take the room left on each side. A terminal draws no icons — a check is a
`✓`, any other shows nothing — and draws the rules as hairlines.

`MarkerIcon` takes an icon (a lucide node, or an image source such as a set's) or parts of its own as children, such as a `Spinner`.

`announce` is the line read out as it changes; what it starts with is already there and is not announced, so use it for a status.

With `onPress` (and `role="button"`) the line is underlined and the pointer over it is a hand.
