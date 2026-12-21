---
title: Breadcrumb
description: The trail from where the app starts to the page it shows.
related: [tabs]
component: true
demo: breadcrumb
---

## Installation

```npm
npx shadcn-nsh@latest add breadcrumb
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Breadcrumb } from "shadcn-nsh/breadcrumb";
```

## Usage

```tsx
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
```

```tsx
<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink onPress={() => navigate("/")}>Home</BreadcrumbLink>
      <BreadcrumbSeparator />
    </BreadcrumbItem>
    <BreadcrumbItem>
      <BreadcrumbPage>Settings</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>
```

A breadcrumb is the trail from where the app starts to the page it shows, its last step the current page. A row that switches between sibling pages is a [Tabs](/components/tabs).

## Composition

Use the following composition to build a `Breadcrumb`:

```text
Breadcrumb
└── BreadcrumbList
    ├── BreadcrumbItem
    │   ├── BreadcrumbLink
    │   └── BreadcrumbPage
    ├── BreadcrumbSeparator
    └── BreadcrumbEllipsis
```

## Examples

### A trail

```tsx
<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink onPress={() => navigate("/")}>Home</BreadcrumbLink>
      <BreadcrumbSeparator />
    </BreadcrumbItem>
    <BreadcrumbItem>
      <BreadcrumbLink onPress={() => navigate("/components")}>Components</BreadcrumbLink>
      <BreadcrumbSeparator />
    </BreadcrumbItem>
    <BreadcrumbItem>
      <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>
```

### Steps left out

```tsx
<BreadcrumbItem>
  <BreadcrumbEllipsis onPress={() => openMenu()} role="button" />
  <BreadcrumbSeparator />
</BreadcrumbItem>
```

### A separator of your own

```tsx
<BreadcrumbSeparator>
  <Text style={{ color: colors.mutedForeground }}>/</Text>
</BreadcrumbSeparator>
```

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbSeparator` and `BreadcrumbEllipsis`, and every prop of [`nsh` Text](https://nsh.dev/elements/text) on `BreadcrumbPage`. Style props go over the look's.

| Part                  | Props                                  | Description                                                                          |
| --------------------- | -------------------------------------- | ------------------------------------------------------------------------------------ |
| `Breadcrumb`          | `accessibilityLabel`                   | The trail from where the app starts to the page it shows, as wide as its steps.      |
| `BreadcrumbList`      | every `nsh` view prop                  | The steps as a row that wraps when the window is narrow.                             |
| `BreadcrumbItem`      | —                                      | One step: its link or page and the separator after it.                               |
| `BreadcrumbLink`      | `children`, every `nsh/base` Link prop | A step with a destination, quiet until the pointer rests on it.                      |
| `BreadcrumbPage`      | —                                      | The step the trail ends at, in the page's text color and current for screen readers. |
| `BreadcrumbSeparator` | `children`                             | The mark between steps, a chevron unless given children.                             |
| `BreadcrumbEllipsis`  | `accessibilityLabel`                   | The steps a long trail leaves out, named `"More"`.                                   |

### Breadcrumb

<!-- api:Breadcrumb -->

| Prop                 | Type     | Default        |
| -------------------- | -------- | -------------- |
| `accessibilityLabel` | `string` | `"Breadcrumb"` |

<!-- /api -->

The trail is a `navigation` landmark named `"Breadcrumb"`. The rows under it carry no role: `nsh` has no `listitem` role, and a `list` whose children are not its items reads worse than a plain row. Steps sit 6 points apart (10 on a touch screen) in the muted ink; a link takes the text color while the pointer rests on it and the theme's focus ring with the keyboard on it.

### BreadcrumbLink

<!-- api:BreadcrumbLink -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

It is [`nsh/base`'s Link](https://nsh.dev/elements/link) with all its props: `href` with `openWith="system"` opens the destination outside the app, `openWith="app"` leaves it to `onOpen`. A string child is drawn as the link's text.

### BreadcrumbSeparator

<!-- api:BreadcrumbSeparator -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

Its children replace the chevron. It is decorative, so screen readers skip it; in a terminal, where there are no icons, it is `›`.

### BreadcrumbEllipsis

<!-- api:BreadcrumbEllipsis -->

| Prop                 | Type     | Default  |
| -------------------- | -------- | -------- |
| `accessibilityLabel` | `string` | `"More"` |

<!-- /api -->

It is named `"More"`, so a screen reader says the trail skipped some steps rather than jumping from one name to the next. Give it `onPress` and `role="button"` when it opens a menu; in a terminal it is `…`.

`BreadcrumbPage` sets `accessibilityState.current` to `"page"`; pass your own `accessibilityState` to say something else.
