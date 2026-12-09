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

An avatar is one person: their picture, or their initials on the identity ring, colored by their name. A list of people is an `AvatarGroup`, and a presence dot is an `AvatarBadge`.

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

Every prop of [`nsh/base` Avatar](https://nsh.dev/elements/avatar) passes through on `Avatar`, and every prop of [`nsh/base` AvatarGroup](https://nsh.dev/elements/avatar) on `AvatarGroup`. `src` is drawn over the initials, which show while it loads and stay if it never arrives; `name` picks the ring's hue, the same hue for the same name. An identity's ring and the fallback are classes: `fallbackClass` replaces the fallback's fill and ink (`<Avatar fallbackClass="bg-destructive" />`), `imageClass` replaces the picture's rounding, and `fallbackStyle` wins over `fallbackClass`.

| Part               | Props                        | Description                                                                                   |
| ------------------ | ---------------------------- | --------------------------------------------------------------------------------------------- |
| `Avatar`           | `name`, `src`                | A round picture or name-colored initials on the identity ring.                                |
| `AvatarGroup`      | `limit`, `total`, `overflow` | The first few avatars, overlapped and ringed in the page background; the rest are `overflow`. |
| `AvatarGroupCount` | —                            | The overflow's count, tabular and muted.                                                      |
| `AvatarBadge`      | —                            | A presence circle at the end-bottom corner, ringed in the page background.                    |

`AvatarGroup` shows the first `limit` avatars, each ringed in the page's background so the overlap reads as a cut, and draws `overflow` for the rest. Size the overflow with `overflowStyle`; `overflowClass` restyles the overflow circle and its ring, and an `Avatar`'s `class` goes over the ring the group gives it.

`AvatarBadge` is a view: pass its color as `style.backgroundColor`. It is not a status, so say the presence in the avatar's `accessibilityLabel`. The avatar does not clip it.
