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

### An icon at the md step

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

## API

| Part               | Props                               | Description                                 |
| ------------------ | ----------------------------------- | ------------------------------------------- |
| `Empty`            | —                                   | A block that says there is nothing here yet |
| `EmptyHeader`      | —                                   | The media and the words                     |
| `EmptyMedia`       | `variant`; `icon` (an `IconSource`) | The media's box                             |
| `EmptyTitle`       | —                                   | The title; a heading at level 2             |
| `EmptyDescription` | —                                   | The description under the title             |
| `EmptyContent`     | —                                   | What the reader can do about it             |

### Empty

<!-- api:Empty -->

| Prop         | Type      | Default |
| ------------ | --------- | ------- |
| `selectable` | `boolean` | `true`  |

<!-- /api -->

The title and the description are one selection while `selectable` is on; the media and the action stay outside it.

### EmptyMedia

<!-- api:EmptyMedia -->

| Prop      | Type                  | Default     |
| --------- | --------------------- | ----------- |
| `variant` | `"default" \| "icon"` | `"default"` |
| `icon`    | `IconSource`          |             |

<!-- /api -->

It takes a lucide `IconNode` or an image source, as [`Icon`](/docs/icons) does; anything else is drawn as the app laid it out.
