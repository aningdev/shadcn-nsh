---
title: Avatar
description: A round picture or name-colored initials on the identity ring.
component: true
demo: avatar
---

## Installation

```npm
npx shadcn-nsh@latest add avatar
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Avatar } from "shadcn-nsh/avatar";
```

## Usage

```tsx
import { Avatar, AvatarBadge, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
```

```tsx
<Avatar name="Ada Lovelace" style={{ width: 36, height: 36 }} />
```

An avatar is one person: their picture or their initials. A list of people is an `AvatarGroup`, and
a presence dot is an `AvatarBadge`.

## Composition

Use the following composition to build an `Avatar`:

```text
Avatar
└── AvatarBadge

AvatarGroup
├── Avatar
└── AvatarGroupCount
```

## Examples

### Initials

```tsx
<Avatar name="Alan Turing" style={{ width: 40, height: 40 }} />
```

### Picture

```tsx
const portraits = { ada: "https://example.com/ada.png" };

<Avatar name="Ada Lovelace" src={portraits.ada} style={{ width: 40, height: 40 }} />;
```

### Broken image

```tsx
<Avatar name="Ada Lovelace" src="/missing.png" />
```

### Group

```tsx
<AvatarGroup
  limit={3}
  overflowAccessibilityLabel="5 more people"
  overflow={<AvatarGroupCount>+5</AvatarGroupCount>}
>
  <Avatar name="Ada Lovelace" style={{ width: 36, height: 36 }} />
  <Avatar name="Grace Hopper" style={{ width: 36, height: 36 }} />
</AvatarGroup>
```

### Presence

```tsx
<Avatar
  name="Ada Lovelace"
  accessibilityLabel="Ada Lovelace, online"
  style={{ width: 36, height: 36 }}
>
  <AvatarBadge style={{ backgroundColor: colors.success }} />
</Avatar>
```

## API

`Avatar` takes [`nsh/base` Avatar](https://nsh.dev/elements/avatar) props, and `AvatarGroup` takes
[`nsh/base` AvatarGroup](https://nsh.dev/elements/avatar) props. `src` is drawn over the initials,
which show while it loads and stay if it never arrives.

| Part               | Props                        | Description                                     |
| ------------------ | ---------------------------- | ----------------------------------------------- |
| `Avatar`           | `name`, `src`                | A picture or initials for one person.           |
| `AvatarGroup`      | `limit`, `total`, `overflow` | The first few avatars; the rest are `overflow`. |
| `AvatarGroupCount` | —                            | The overflow's count.                           |
| `AvatarBadge`      | —                            | A presence circle at the end-bottom corner.     |

`AvatarGroup` shows the first `limit` avatars and draws `overflow` for the rest.

`AvatarBadge` is a view: pass its color as `style.backgroundColor`. It is not a status, so say the
presence in the avatar's `accessibilityLabel`.
