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

| Part            | Props                                          | Description                                    |
| --------------- | ---------------------------------------------- | ---------------------------------------------- |
| `Marker`        | `variant`: `default`, `border`, or `separator` | A line in a conversation that is not a message |
| `MarkerIcon`    | `icon`, `children`                             | The icon beside the line                       |
| `MarkerContent` | `children`, `announce`                         | The line's words                               |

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

`MarkerIcon` takes a lucide icon, an image source, or children such as a `Spinner`.

`announce` is the line read out as it changes; its initial value is not announced.

`onPress` needs `role="button"`.
