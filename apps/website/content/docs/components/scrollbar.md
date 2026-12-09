---
title: Scrollbar
description: A hover scroll bar in the shared gallery theme.
component: true
demo: scrollbar
---

## Installation

```npm
npx shadcn-nsh@latest add scrollbar
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Scrollbar } from "shadcn-nsh/scrollbar";
```

## Usage

```tsx
import { Scrollbar } from "@/components/ui/scrollbar";
```

```tsx
let inbox: ListRef | undefined;

<List ref={inbox} scrollbar={false}>
  {rows}
</List>;
<Scrollbar scroll={inbox} accessibilityLabel="Inbox scroll" />;
```

A bar the app draws for a scroll view or list whose own indicator is off (`scrollbar={false}`), named
by its ref. Use it when the bar has to wear the theme's look; otherwise leave the platform's
indicator on.

## Examples

### A list

```tsx
<Scroll ref={inbox} scrollbar={false} style={{ flex: 1 }}>
  …
</Scroll>
<Scrollbar scroll={inbox} accessibilityLabel="Inbox scroll" />
```

### Every scroll view

```tsx
Scrollbar.setTheme();
```

## API

`Scrollbar` draws `scrollbarTheme` by default; `Scrollbar.setTheme()` installs it on every scroll view
that still uses the platform indicator, and `setTheme(null)` gives them the platform's back. Every
prop of [`nsh/base` Scrollbar](https://nsh.dev/elements/scrollbar) passes through.

| Part        | Props                                                                                                                                                        | Description                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| `Scrollbar` | `scroll` (`ViewRef`), `axis` (`"vertical" \| "horizontal"`, default `"vertical"`), `mode` (`ScrollbarMode`), `thumbClass`, `thumbStyle`, and every base prop | `scrollbarTheme`'s bar, for the view it names |
