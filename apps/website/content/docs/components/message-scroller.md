---
title: Message scroller
description: "A conversation that keeps up with itself: new turns follow the newest message while you are at the end, and wait when you are not."
component: true
demo: message-scroller
---

## Installation

```npm
npx shadcn-nsh@latest add message-scroller
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { MessageScroller } from "shadcn-nsh/message-scroller";
```

## Usage

```tsx
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerItem,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { Icon } from "@/lib/ui/icons";
```

The examples draw icons with `Icon` from `lib/ui/icons`; see [Icons](../icons) for adding it and picking a size and color.

```tsx
<MessageScroller style={{ height: 320 }}>
  <MessageScrollerViewport each={turns()} keyExtractor={(turn) => String(turn.id)}>
    {(item) => (
      <MessageScrollerItem>
        <Message align={item().mine ? "end" : "start"}>
          <MessageAvatar name={item().from} />
          <MessageContent>
            <Bubble variant={item().mine ? "default" : "muted"}>
              <BubbleContent>{item().text}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
      </MessageScrollerItem>
    )}
  </MessageScrollerViewport>
  <MessageScrollerButton />
</MessageScroller>
```

A conversation that opens at the newest turn and follows new ones while the reader is at the end; give the frame a height, since it fills its parent. The viewport is `nsh`'s [`List`](https://nsh.dev/elements/list): `each` is the turns oldest first, and its child is called once per cell — read `item()` where the turn is used.

## Composition

Use the following composition to build a `MessageScroller`:

```text
MessageScroller
├── MessageScrollerViewport
│   └── MessageScrollerItem
└── MessageScrollerButton

MessageScrollerProvider
└── MessageScroller
```

## Examples

### Following

```tsx
<MessageScroller style={{ height: 320 }}>
  <MessageScrollerViewport each={turns()} keyExtractor={(turn) => String(turn.id)}>
    {(item) => <MessageScrollerItem>{item().content}</MessageScrollerItem>}
  </MessageScrollerViewport>
  <MessageScrollerButton />
</MessageScroller>
```

### Opening elsewhere

```tsx
<MessageScroller initialScroll="start" style={{ height: 220 }}>
  <MessageScrollerViewport each={turns()} keyExtractor={(turn) => String(turn.id)}>
    {(item) => <MessageScrollerItem>{item().content}</MessageScrollerItem>}
  </MessageScrollerViewport>
  <MessageScrollerButton direction="end" />
</MessageScroller>
```

### Keys

```tsx
<MessageScrollerViewport
  each={turns()}
  keyExtractor={(turn) => String(turn.id)}
  estimatedItemSize={68}
>
  {(item) => <MessageScrollerItem>{item().content}</MessageScrollerItem>}
</MessageScrollerViewport>
```

### Buttons

```tsx
<MessageScrollerButton />

<MessageScrollerButton direction="start">
  <Icon icon={ArrowUp} {...buttonGlyph("secondary", { size: "sm" })} />
</MessageScrollerButton>
```

### A short thread, and an arrival

```tsx
<MessageScrollerViewport each={turns()} alignment="bottom" keyExtractor={(turn) => turn.id}>
  {(item) => <MessageScrollerItem>{item().content}</MessageScrollerItem>}
</MessageScrollerViewport>
<MessageScrollerButton
  indicator={
    <View
      style={{
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.primary,
        borderWidth: 2,
        borderColor: colors.background,
      }}
    />
  }
/>
```

### A chat

```tsx
<MessageScrollerProvider>
  <View style={{ gap: 8 }}>
    <MessageScroller initialScroll="end" style={{ height: 380, borderRadius: 10 }}>
      <MessageScrollerViewport
        each={chat()}
        keyExtractor={(turn) => String(turn.id)}
        estimatedItemSize={68}
      >
        {(item) => <MessageScrollerItem>{turnRow(item)}</MessageScrollerItem>}
      </MessageScrollerViewport>
      <MessageScrollerButton direction="start" />
    </MessageScroller>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Input
        value={draft()}
        onValueChange={(value) => draft.set(value)}
        placeholder="Message"
        submitBehavior={desktop ? "submit" : "newline"}
        onSubmit={() => send()}
        style={{ flex: 1, height: 40, borderRadius: 20 }}
      />
      <RoundButton
        diameter={40}
        accessibilityLabel="Send"
        disabled={draft().trim().length === 0}
        onPress={() => send()}
      >
        <Icon icon={ArrowUp} {...roundButtonGlyph("default", { diameter: 40 })} />
      </RoundButton>
    </View>
  </View>
</MessageScrollerProvider>
```

### Older turns

```tsx
const loading = signal(false);

const loadOlder = () => {
  if (loading()) return;
  loading.set(true);
  fetchOlderPage().then((page) => {
    history.set([...page, ...history()]);
    loading.set(false);
  });
};

<MessageScrollerViewport
  each={history()}
  keyExtractor={(turn) => String(turn.id)}
  estimatedItemSize={68}
  onLoadMoreAtStart={loadOlder}
>
  {(item) => <MessageScrollerItem>{turnRow(item)}</MessageScrollerItem>}
</MessageScrollerViewport>;
```

### Selecting across turns

```tsx
<MessageScroller selectable initialScroll="end" style={{ height: 200 }}>
  <MessageScrollerViewport each={excerpt} keyExtractor={(turn) => String(turn.id)}>
    {(item) => <MessageScrollerItem>{turnRow(item)}</MessageScrollerItem>}
  </MessageScrollerViewport>
</MessageScroller>
```

### Commands

```tsx
<MessageScrollerProvider>
  <View style={{ gap: 8 }}>
    <MessageScroller style={{ height: 320 }}>
      <MessageScrollerViewport each={turns()} keyExtractor={(turn) => String(turn.id)}>
        {(item) => <MessageScrollerItem>{item().content}</MessageScrollerItem>}
      </MessageScrollerViewport>
    </MessageScroller>
    <CommandBar />
  </View>
</MessageScrollerProvider>;

function CommandBar() {
  const { scrollToMessage, scrollToStart, scrollToEnd } = useMessageScroller();
  return (
    <View style={{ flexDirection: "row", gap: 8 }}>
      <Button variant="secondary" onPress={() => scrollToStart()}>
        Oldest
      </Button>
      <Button
        variant="secondary"
        onPress={() => scrollToMessage("3", { align: "center", animated: true })}
      >
        Turn 3
      </Button>
      <Button variant="secondary" onPress={() => scrollToEnd()}>
        Newest
      </Button>
    </View>
  );
}
```

## API

`MessageScrollerViewport` takes a [`List`](https://nsh.dev/elements/list)'s props (`estimatedItemSize`, `onViewableItemsChange`, `scrollbar`, …) less the state the scroller keeps (`inverted`, `initialScrollIndex`, `initialScrollAtEnd`, `maintainVisibleContentPosition`, …). `MessageScrollerButton` takes this library's [`Button`](https://nsh.dev/elements/button) props, `variant` `secondary` and `size` `sm` unless set. An empty conversation keeps its height while the greeting sits inside the frame, so the composer under it does not jump when the first turn arrives.

| Part                      | Props                                                                                              | Description                                                       |
| ------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `MessageScroller`         | `initialScroll`                                                                                    | Renders `View`: a column that fills its parent and clips          |
| `MessageScrollerViewport` | `each`, `children`, `keyExtractor`, `alignment`, `onLoadMoreAtStart`, `keyboardDismissMode`, `ref` | Renders `List`; `ref` is a `ListRef`                              |
| `MessageScrollerItem`     |                                                                                                    | Renders `View`: the box one turn sits in                          |
| `MessageScrollerButton`   | `direction`, `variant`, `size`, `indicator`                                                        | Renders `Button`, floating 16 points from the edge it points past |

### MessageScroller

<!-- api:MessageScroller -->

| Prop            | Type               | Default |
| --------------- | ------------------ | ------- |
| `initialScroll` | `"start" \| "end"` | `"end"` |

<!-- /api -->

`selectable` goes on the frame, not on each row: a drag is then one selection over the rows that are mounted. `initialScroll="start"` opens at the oldest turn and stays there until a button sends it, while `end` opens on the newest and follows.

### MessageScrollerProvider

<!-- api:MessageScrollerProvider -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `ViewProps["children"]` |         |

<!-- /api -->

Under a provider, `useMessageScroller()` returns the commands and `atStart` / `atEnd` (read those in a binding); `scrollToMessage` finds the row by its key, and with no matching row does nothing. `scrollToMessage`, `scrollToStart` and `scrollToEnd` take `{ align = "start", animated = true }`. One provider holds one scroller; without one, the hook reads the `MessageScroller` it is inside.

### MessageScrollerViewport

<!-- api:MessageScrollerViewport -->

| Prop                  | Type                                                  | Default         |
| --------------------- | ----------------------------------------------------- | --------------- |
| `each`                | `readonly T[]`                                        |                 |
| `children`            | `(item: () => T, index: () => number) => JSX.Element` |                 |
| `onScroll`            | `(e: ScrollEvent) => void`                            |                 |
| `style`               | `StyleProp<ViewStyle>`                                |                 |
| `ref`                 | `(node: ListRef) => void`                             |                 |
| `keyboardDismissMode` | `KeyboardDismissMode`                                 | `"interactive"` |

<!-- /api -->

A drag on the turns puts the composer's keyboard away: `interactive` (the default; `nsh`'s own is `none`) brings it back as the drag is undone, `on-drag` puts it away for good, and `none` leaves it.

`keyExtractor` names a row — its cell and size stay with the turn — and it is the name `scrollToMessage` looks for; it falls back to the turn's `key`, then `id`, then its index.

`onLoadMoreAtStart` asks for an older page near the first row; guard it with a signal, since it can fire again while a page is in flight. It fires on the frame's start side, the top, and the rows on screen keep their place as a page is prepended. `alignment="bottom"` pins a short conversation to the bottom of the frame.

The turns sit 32 points apart; `MessageScrollerItem` is the box one sits in, sized by what is in it.

### MessageScrollerButton

<!-- api:MessageScrollerButton -->

| Prop        | Type                                                                | Default       |
| ----------- | ------------------------------------------------------------------- | ------------- |
| `variant`   | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"secondary"` |
| `size`      | `"sm" \| "default" \| "lg"`                                         | `"sm"`        |
| `direction` | `"start" \| "end"`                                                  | `"end"`       |
| `children`  | `ButtonProps["children"]`                                           |               |
| `indicator` | `JSX.Element`                                                       |               |

<!-- /api -->

It floats 16 points from the edge it points past and shows only while there is somewhere to go that way. It says "Scroll to end" or "Scroll to start" to screen readers unless given `accessibilityLabel`, and `indicator` marks its top-end corner.
