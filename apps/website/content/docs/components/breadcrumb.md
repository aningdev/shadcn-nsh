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

`Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbSeparator` and `BreadcrumbEllipsis` take
[`nsh` View](https://nsh.dev/elements/view) props; `BreadcrumbPage` takes [`nsh` Text](https://nsh.dev/elements/text) props.

| Part                  | Props                                  | Description                                                    |
| --------------------- | -------------------------------------- | -------------------------------------------------------------- |
| `Breadcrumb`          | `accessibilityLabel`                   | The trail from where the app starts to the page it shows.      |
| `BreadcrumbList`      | every `nsh` view prop                  | The steps as a row that wraps when the window is narrow.       |
| `BreadcrumbItem`      | —                                      | One step: its link or page and the separator after it.         |
| `BreadcrumbLink`      | `children`, every `nsh/base` Link prop | A step with a destination.                                     |
| `BreadcrumbPage`      | —                                      | The step the trail ends at, marked current for screen readers. |
| `BreadcrumbSeparator` | `children`                             | The mark between steps, a chevron unless given children.       |
| `BreadcrumbEllipsis`  | `accessibilityLabel`                   | The steps a long trail leaves out, named `"More"`.             |

### Breadcrumb

<!-- api:Breadcrumb -->

| Prop                 | Type     | Default        |
| -------------------- | -------- | -------------- |
| `accessibilityLabel` | `string` | `"Breadcrumb"` |

<!-- /api -->

The trail is a `navigation` landmark named `"Breadcrumb"`, and the rows under it carry no role.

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

Its children replace the chevron. It is decorative, so screen readers skip it.

### BreadcrumbEllipsis

<!-- api:BreadcrumbEllipsis -->

| Prop                 | Type     | Default  |
| -------------------- | -------- | -------- |
| `accessibilityLabel` | `string` | `"More"` |

<!-- /api -->

It is named `"More"` by default. Give it `onPress` and `role="button"` when it opens a menu.

`BreadcrumbPage` sets `accessibilityState.current` to `"page"`; pass your own `accessibilityState` to say something else.
