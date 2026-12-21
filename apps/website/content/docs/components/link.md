---
title: Link
description: A text link with underline motion, on the shared nav look.
related: [button]
component: true
demo: link
---

## Installation

```npm
npx shadcn-nsh@latest add link
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Link } from "shadcn-nsh/link";
```

## Usage

```tsx
import { Link } from "@/components/ui/link";
```

```tsx
<Link href="https://nsh.dev">Native Shell</Link>
```

A text link, for a press that goes somewhere; a press that acts is a [Button](/components/button).

## Examples

### Quiet

```tsx
<Link href="#docs" quiet>
  Documentation
</Link>
```

### Current

```tsx
<Link href="#here" current>
  Current page
</Link>
```

### External

```tsx
<Link href="https://example.com" icon>
  External
</Link>
```

## API

| Part   | Props                                                                                                                                                                                     | Description                           |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `Link` | `quiet`: muted, no resting underline; `current`: the page shown; `visited`: muted once opened; `inline`: on a paragraph's baseline; `icon`: an external arrow; every `nsh/base` Link prop | A text link with the underline motion |

### Link

<!-- api:Link -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `quiet`    | `boolean`               |         |
| `current`  | `boolean`               |         |
| `visited`  | `boolean`               |         |
| `inline`   | `boolean`               |         |
| `icon`     | `boolean`               |         |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

Every prop of [`nsh/base` Link](https://nsh.dev/elements/link) passes through.

The ink follows the state: the accent, the theme's text colour on the current page, muted once
visited or quiet, and the muted text colour while disabled, faded as every disabled control is.

A string child is the link's name for screen readers; `accessibilityLabel` wins when the name should differ, and children drawn as given are named by the texts inside them.
