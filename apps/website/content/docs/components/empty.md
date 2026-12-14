---
title: Empty
description: A centered block that says there is nothing here yet, and what to do about it.
component: true
demo: empty
---

## Installation

```npm
npx shadcn-nsh@latest add empty
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Empty } from "shadcn-nsh/empty";
```

## Usage

```tsx
import { Inbox } from "lucide";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
```

```tsx
<Empty>
  <EmptyHeader>
    <EmptyMedia variant="icon" icon={Inbox} />
    <EmptyTitle>No messages yet</EmptyTitle>
    <EmptyDescription>Messages you receive will show up here.</EmptyDescription>
  </EmptyHeader>
</Empty>
```

## Composition

Use the following composition to build an `Empty`:

```text
Empty
├── EmptyHeader
│   ├── EmptyMedia
│   ├── EmptyTitle
│   └── EmptyDescription
└── EmptyContent
```

## Examples

### With what the reader can do

```tsx
<Empty>
  <EmptyHeader>
    <EmptyMedia variant="icon" icon={Inbox} />
    <EmptyTitle>No messages yet</EmptyTitle>
    <EmptyDescription>Start a conversation to see one.</EmptyDescription>
  </EmptyHeader>
  <EmptyContent>
    <Button>New message</Button>
  </EmptyContent>
</Empty>
```

### An icon at the default step

```tsx
<Empty>
  <EmptyHeader>
    <EmptyMedia icon={Search} />
    <EmptyTitle>Nothing matched that search</EmptyTitle>
    <EmptyDescription>Try a shorter word, or clear the filters.</EmptyDescription>
  </EmptyHeader>
</Empty>
```

### The app's own art

```tsx
<Empty>
  <EmptyHeader>
    <EmptyMedia>
      <Avatar name="Team" />
    </EmptyMedia>
    <EmptyTitle>No members yet</EmptyTitle>
    <EmptyDescription>Invite someone to this workspace.</EmptyDescription>
  </EmptyHeader>
</Empty>
```

### A block that says one thing

```tsx
<Empty>
  <EmptyDescription>Nothing has been published to this space yet.</EmptyDescription>
</Empty>
```

### In the terminal

```tsx
<Empty>
  <EmptyHeader>
    <EmptyTitle>No messages yet</EmptyTitle>
  </EmptyHeader>
</Empty>
```

## API

| Part               | Props                                                      | Description                                                   |
| ------------------ | ---------------------------------------------------------- | ------------------------------------------------------------- |
| `Empty`            | every `nsh` View prop                                      | A centered block that takes the room it is given              |
| `EmptyHeader`      | every `nsh` View prop                                      | The media and the words under it                              |
| `EmptyMedia`       | `variant`; `icon` (an `IconSource`); every `nsh` View prop | The media's box                                               |
| `EmptyTitle`       | every `nsh` Text prop                                      | The line that says there's nothing here; a heading at level 2 |
| `EmptyDescription` | every `nsh` Text prop                                      | The line under the title, a step quieter                      |
| `EmptyContent`     | every `nsh` View prop                                      | What the reader can do about it                               |

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on `Empty`, `EmptyHeader`,
`EmptyMedia` and `EmptyContent`, and every prop of
[`nsh` Text](https://nsh.dev/elements/text) on `EmptyTitle` and `EmptyDescription`; `style` goes
over the look's on each.

### Empty

<!-- api:Empty -->

| Prop         | Type      | Default |
| ------------ | --------- | ------- |
| `selectable` | `boolean` | `true`  |

<!-- /api -->

The title and the description are one selection while `selectable` is on; the media and the action
stay outside it. The block grows into the room its parent leaves it, so a list that ends in an empty
state fills its pane: a centered column padded 24 points, 8 between the parts of its header and 16
from the header to its content, the words and actions no wider than 384; the title takes the body
size + 2 (15 points with a pointer, 17 on touch), the description the body size in the muted ink. A
terminal draws the block as its lines, with no padding and a Cell row between them.

### EmptyMedia

<!-- api:EmptyMedia -->

| Prop      | Type                  | Default     |
| --------- | --------------------- | ----------- |
| `variant` | `"default" \| "icon"` | `"default"` |
| `icon`    | `IconSource`          |             |

<!-- /api -->

`icon` is drawn by the media and takes its size and ink from the variant: 24 points in the page's
ink inside the `icon` variant's square, 32 points in the muted ink on `default`. It is a lucide
`IconNode` or an image source, the same as an [`Icon`](/docs/icons)'s. Anything else the media is
given is drawn as the app laid it out, and the terminal draws no icons.

`variant="icon"` is a 40-point square of the muted fill with a surface's corners; `"default"` draws
the media's content with no ground. The block's ink and the media's fill and corners are classes, so
a `class` on the block or the media restyles them; `style` wins over both.
