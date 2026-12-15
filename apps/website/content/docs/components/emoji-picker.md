---
title: Emoji picker
description: Tabs, search, skin tones and grid styled for nsh/base EmojiPicker.
component: true
demo: emoji-picker
---

## Installation

```npm
npx shadcn-nsh@latest add emoji-picker
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { EmojiPanel } from "shadcn-nsh/emoji-picker";
```

## Usage

```tsx
import { EmojiPanel } from "@/components/ui/emoji-picker";
```

```tsx
<EmojiPanel onSelect={({ emoji }) => send(emoji)} />
```

`EmojiPanel` is the whole picker: tabs, search, the skin tone hand, the grid and a preview. Reach for
it where any emoji can go; a fixed row of reactions is a row of buttons.

## Examples

### Recent emoji

```tsx
<EmojiPanel recent={["👍", "🎉"]} onSelect={onPick} />
```

### In a composer

```tsx
const recent = signal<string[]>([]);
const draft = signal("");
const picking = signal(false);

const put = (emoji: string, base: string) => {
  draft.set(draft() + emoji);
  recent.set([base, ...recent().filter((e) => e !== base)].slice(0, 18));
  picking.set(false);
};

<InputGroup>
  <InputGroupAddon align="inline-start">
    <Popover open={picking()} onOpenChange={(open) => picking.set(open)}>
      <PopoverTrigger>
        <InputGroupButton size="icon-sm" variant="ghost" accessibilityLabel="Emoji">
          <Icon icon={Smile} size={16} tint={colors.mutedForeground} />
        </InputGroupButton>
      </PopoverTrigger>
      <PopoverContent side="top" width={342} compact>
        <EmojiPanel
          class="h-[392px] w-full"
          recent={recent()}
          onSelect={({ emoji, base }) => put(emoji, base)}
        />
      </PopoverContent>
    </Popover>
  </InputGroupAddon>
  <InputGroupInput
    value={draft()}
    onValueChange={(value) => draft.set(value)}
    placeholder="Message"
  />
</InputGroup>;
```

### Reactions

```tsx
type Reaction = { emoji: string; count: number; mine: boolean };

const reactions = signal<Reaction[]>([{ emoji: "🎉", count: 4, mine: false }]);

const react = (base: string) => {
  reactions.update((list) => {
    const found = list.find((r) => r.emoji === base);
    if (!found) return [...list, { emoji: base, count: 1, mine: true }];
    return list.flatMap((r) => {
      if (r.emoji !== base) return [r];
      if (r.mine) return r.count > 1 ? [{ ...r, count: r.count - 1, mine: false }] : [];
      return [{ ...r, count: r.count + 1, mine: true }];
    });
  });
};

<Message align="start">
  <MessageAvatar name="Ada Lovelace" />
  <MessageContent>
    <Bubble variant="muted">
      <BubbleContent>Ship it?</BubbleContent>
    </Bubble>
  </MessageContent>
</Message>
<View style={{ flexDirection: "row", gap: 6, paddingLeft: 42 }}>
  {reactions().map((reaction) => (
    <Pressable
      accessibilityLabel={`${reaction.emoji} ${reaction.count}${reaction.mine ? ", yours" : ""}`}
      onPress={() => react(reaction.emoji)}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        height: 26,
        paddingHorizontal: 8,
        borderRadius: 13,
        borderWidth: 1,
        borderColor: reaction.mine ? alpha(colors.primary, 0.45) : colors.line,
        backgroundColor: reaction.mine ? alpha(colors.primary, 0.12) : colors.card,
      }}
    >
      <Text style={{ fontSize: 14 }}>{reaction.emoji}</Text>
      <Text
        style={{
          fontSize: 12,
          fontWeight: 600,
          fontVariant: ["tabular-nums"],
          color: reaction.mine ? colors.primaryInk : colors.mutedForeground,
        }}
      >
        {reaction.count}
      </Text>
    </Pressable>
  ))}
</View>;
```

## API

`EmojiPanel` wraps [`nsh/base` EmojiPicker](https://nsh.dev/elements/emoji-picker) with the gallery's
classes and chrome, and every other base picker prop passes through. The panel is 342 × 392 points
unless `fill` stretches it to its container.

| Part           | Props                                                                                                                                                           | Description                                                  |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `EmojiPanel`   | `onSelect` (required, `(e: { emoji: string; base: string })`), `onCancel`, `recent` (`string[]`, default `[]`), `fill`, `class`, `testID`, `accessibilityLabel` | The whole picker: tabs, search, skin tones, grid and preview |
| `EmojiHeading` | `group`                                                                                                                                                         | A group's heading                                            |
| `EmojiTabs`    | `group`, `groups`, `onPress`                                                                                                                                    | The group tabs                                               |
| `EmojiTones`   | `tone`, `onChange`                                                                                                                                              | The skin tone hand beside the search field                   |
| `EmojiPreview` | `entry`, `hint`                                                                                                                                                 | The emoji under the pointer, named                           |

`onSelect` reports the emoji with the skin tone chosen and `base`, that emoji without one; `recent`
leads the tabs with the emoji given. `accessibilityLabel` names the grid, `Emoji` unless set; the
search field is `Search emoji`, not overridable. `BubbleReactions` takes its row as text, so counted
chips that press are pressables in the `MessageContent` below the bubble.
