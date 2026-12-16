---
title: Pagination
description: Page numbers and chevrons with the current page outlined.
component: true
demo: pagination
---

## Installation

```npm
npx shadcn-nsh@latest add pagination
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Pagination } from "shadcn-nsh/pagination";
```

## Usage

Page numbers and arrows for a long list, the current page outlined.

```tsx
import { Pagination } from "@/components/ui/pagination";
```

```tsx
<Pagination page={page()} totalPages={pages()} onPageChange={(page) => page.set(page)} />
```

`onPageChange` reports the page the user went to, and `details` (`reason: "none"`: `nsh/base`
carries no reason for a pager's move, and has already committed it, so `cancel()` does nothing). `page` is the app's; left out, the pager keeps its own,
starting at `defaultPage`.

## Examples

### Size

```tsx
<Pagination size="sm" page={page()} totalPages={pages()} onPageChange={(next) => page.set(next)} />
<Pagination size="lg" page={page()} totalPages={pages()} onPageChange={(next) => page.set(next)} />
```

### Compact

```tsx
<Pagination compact variant="outline" page={chapter()} totalPages={12}>
  <Text>Chapter {chapter()} of 12</Text>
</Pagination>
```

### Custom items

```tsx
import { paginationArrows } from "@/components/ui/pagination";

const draw = (item: PaginationItemState) =>
  item.kind === "ellipsis" ? <Text>…</Text> : paginationArrows(item);

<Pagination variant="outline" size="sm" renderItem={draw} />;
```

### A jump menu

```tsx
import { Menu, MenuContent, MenuItem, MenuLabel, MenuTrigger } from "@/components/ui/menu";

const ARCHIVE = 10000;

/** The 25 pages of a run at the end nearest the page shown. */
const nearPages = (start: number, end: number, current: number) => {
  const [from, to] =
    end - start <= 25 ? [start, end] : start > current ? [start, start + 25] : [end - 25, end];
  return Array.from({ length: to - from }, (_, i) => from + i);
};

<Pagination
  page={current()}
  totalPages={ARCHIVE}
  visiblePages={7}
  accessibilityLabel="Archive pages"
  onPageChange={(page) => setCurrent(page)}
  renderItem={(item) => {
    if (item.kind !== "ellipsis") return paginationArrows(item);
    const start = item.start ?? 1;
    const end = item.end ?? start + 1;
    return (
      <Menu>
        <MenuTrigger>
          <View
            accessibilityLabel={`Pages ${start} to ${end - 1}`}
            style={{ flex: 1, alignItems: "center" }}
          >
            <Text>…</Text>
          </View>
        </MenuTrigger>
        <MenuContent>
          <MenuLabel>{`Pages ${start}–${end - 1}`}</MenuLabel>
          {nearPages(start, end, current()).map((at) => (
            <MenuItem onSelect={() => setCurrent(at)}>{at}</MenuItem>
          ))}
        </MenuContent>
      </Menu>
    );
  }}
/>;
```

### Controlled

```tsx
const page = signal(1);
<Pagination page={page()} totalPages={pages()} onPageChange={(next) => page.set(next)} />;
```

### Uncontrolled

```tsx
<Pagination defaultPage={2} totalPages={pages()} />
```

## API

Uses its item look and `paginationArrows` by default. Every prop of [`nsh/base` Pagination](https://nsh.dev/elements/pagination) passes through.

| Part         | Props                                                                                                                                                                                                          | Description                                                                                                                          |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `Pagination` | `page`, `defaultPage`, `totalPages`, `visiblePages`, `variant` (`default`, or `outline` on the ends), `size` (`sm`, `default`, or `lg`), `compact` (label slot between the ends), `renderItem`, `onPageChange` | Uses its item look and `paginationArrows` by default; `renderItem` draws every item, an ellipsis' `start` and `end` the run it hides |

### Pagination

<!-- api:Pagination -->

| Prop           | Type                                             | Default     |
| -------------- | ------------------------------------------------ | ----------- |
| `page`         | `number`                                         |             |
| `defaultPage`  | `number`                                         | `1`         |
| `onPageChange` | `(page: number, details: ChangeDetails) => void` |             |
| `variant`      | `"default" \| "outline"`                         | `"default"` |
| `size`         | `"sm" \| "default" \| "lg"`                      | `"default"` |

<!-- /api -->

`sm` narrows the items so a row of five-digit pages fits one line; `lg` is a step above `default`
(36 points with a pointer, 44 outline, 48 on touch); `compact` puts Previous, the
child label and Next on one row. `renderItem` draws every item, the ellipsis included, and hands an
ellipsis `start`, the first page left out, and `end`, the page after the last. `disabled` makes every
item inert, the ellipsis with them. `PaginationVariant` is `"default" | "outline"` and
`PaginationSize` is `"sm" | "default" | "lg"`, the types `variant` and `size` take. Left out, `page` starts
at `defaultPage` and moves on its own.
