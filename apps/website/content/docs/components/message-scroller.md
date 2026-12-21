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

The examples draw icons with `Icon` from `lib/ui/icons`; see [Icons](/docs/icons) for adding it and picking a size and color.

```tsx
<MessageScroller style={{ height: 320 }}>
  <MessageScrollerViewport each={turns()} keyExtractor={(turn) => String(turn.id)}>
    {(item) => (
      <MessageScrollerItem messageId={() => String(item().id)}>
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
<MessageScroller defaultScrollPosition="start" style={{ height: 220 }}>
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
<View style={{ gap: 8 }}>
  <MessageScroller defaultScrollPosition="end" style={{ height: 380, borderRadius: 10 }}>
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
<MessageScroller selectable defaultScrollPosition="end" style={{ height: 200 }}>
  <MessageScrollerViewport each={excerpt} keyExtractor={(turn) => String(turn.id)}>
    {(item) => <MessageScrollerItem>{turnRow(item)}</MessageScrollerItem>}
  </MessageScrollerViewport>
</MessageScroller>
```

### Commands

```tsx
function Chat(props: { turns: readonly Turn[] }) {
  // The scroller's ref: what a control outside the frame moves it with.
  const scroller = signal<MessageScrollerRef | undefined>(undefined);
  return (
    <View style={{ gap: 8 }}>
      <MessageScroller ref={(made) => scroller.set(made)} style={{ height: 320 }}>
        <MessageScrollerViewport each={props.turns} keyExtractor={(turn) => String(turn.id)}>
          {(item) => <MessageScrollerItem>{item().content}</MessageScrollerItem>}
        </MessageScrollerViewport>
      </MessageScroller>
      <CommandBar scroller={scroller} />
    </View>
  );
}

function CommandBar(props: { scroller: () => MessageScrollerRef | undefined }) {
  return (
    <View style={{ flexDirection: "row", gap: 8 }}>
      <Button variant="secondary" onPress={() => props.scroller()?.scrollToStart()}>
        Oldest
      </Button>
      <Button
        variant="secondary"
        onPress={() => props.scroller()?.scrollToMessage("3", { align: "center" })}
      >
        Turn 3
      </Button>
      <Button variant="secondary" onPress={() => props.scroller()?.scrollToEnd()}>
        Newest
      </Button>
    </View>
  );
}
```

## API

`MessageScrollerViewport` takes a [`List`](https://nsh.dev/elements/list)'s props (`estimatedItemSize`, `onViewableItemsChange`, `scrollbar`, …) less the state the scroller keeps (`inverted`, `initialScrollIndex`, `initialScrollAtEnd`, `maintainVisibleContentPosition`, …). `MessageScrollerButton` takes this library's [`Button`](https://nsh.dev/elements/button) props, `variant` `secondary` and `size` `sm` unless set. An empty conversation keeps its height while the greeting sits inside the frame, so the composer under it does not jump when the first turn arrives.

One root: a scroller is the frame, its viewport and its buttons. A viewport's `ref` is the `List` that holds the turns; a control beside the scroller takes the scroller's own commands through `ref` (`MessageScrollerRef`: `scrollToMessage`, `scrollToStart`, `scrollToEnd`, `atStart`, `atEnd`). There is no provider to wrap and no hook to call.

| Part                      | Props                                                                                                                  | Description                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `MessageScroller`         | `defaultScrollPosition`, `autoScroll`, `scrollPreviousItemPeek`, `fadingEdgeLength`, `ref`                             | Renders `View`: a column that fills its parent and clips          |
| `MessageScrollerViewport` | `each`, `children`, `keyExtractor`, `alignment`, `onLoadMoreAtStart`, `keyboardDismissMode`, `fadingEdgeLength`, `ref` | Renders `List`; `ref` is a `ListRef`                              |
| `MessageScrollerItem`     | `messageId`                                                                                                            | Renders `View`: the box one turn sits in                          |
| `MessageScrollerButton`   | `direction`, `variant`, `size`, `indicator`                                                                            | Renders `Button`, floating 16 points from the edge it points past |

### MessageScroller

<!-- api:MessageScroller -->

| Prop                     | Type                                     | Default |
| ------------------------ | ---------------------------------------- | ------- |
| `defaultScrollPosition`  | `"start" \| "end"`                       | `"end"` |
| `autoScroll`             | `boolean`                                | `true`  |
| `scrollPreviousItemPeek` | `number`                                 | `0`     |
| `fadingEdgeLength`       | `ScrollingHostProps["fadingEdgeLength"]` | `0`     |
| `ref`                    | `(scroller: MessageScrollerRef) => void` |         |

<!-- /api -->

`selectable` is the frame's own `View` prop, not a scroller prop: set it there and a drag is one selection over the rows that are mounted, not one per bubble. `defaultScrollPosition="start"` opens at the oldest turn and stays there until a button sends it, while `end` opens on the newest and follows; `autoScroll={false}` stops it following altogether, and `scrollToEnd` still moves it.

### MessageScrollerRef

`ref` is called once with the scroller's commands and edges — what a control beside the frame moves it with. It stays the same object for the scroller's life, so hold it in a signal and read it where it is used.

| Member                                 | Returns   | Description                                                                                                                                                 |
| -------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scrollToMessage(messageId, options?)` | `boolean` | Scrolls the row `MessageScrollerItem` names (or, without one, the row whose key is that id). `false` when no row has it yet; the jump happens when one does |
| `scrollToStart(options?)`              | `void`    | Scrolls to the oldest turn                                                                                                                                  |
| `scrollToEnd(options?)`                | `void`    | Scrolls to the newest turn, and follows what comes after                                                                                                    |
| `atStart` / `atEnd`                    | `boolean` | Whether the viewport rests at that edge (live when read in a binding)                                                                                       |

`options` is `{ align = "start", animated = true }`: `align` puts the target's top, center or bottom at the viewport's, and `scrollPreviousItemPeek` on the frame keeps that many points of the turn above it in view.

### MessageScrollerViewport

<!-- api:MessageScrollerViewport -->

| Prop                      | Type                                                  | Default         |
| ------------------------- | ----------------------------------------------------- | --------------- |
| `each`                    | `readonly T[]`                                        |                 |
| `children`                | `(item: () => T, index: () => number) => JSX.Element` |                 |
| `onScroll`                | `(e: ScrollEvent) => void`                            |                 |
| `keyboardDismissMode`     | `KeyboardDismissMode`                                 | `"interactive"` |
| `accessibilityLiveRegion` | `"none" \| "polite" \| "assertive"`                   | `"polite"`      |
| `fadingEdgeLength`        | `ScrollingHostProps["fadingEdgeLength"]`              | `0`             |
| `ref`                     | `(view: ListRef) => void`                             |                 |

<!-- /api -->

A drag on the turns puts the composer's keyboard away: `interactive` (the default; `nsh`'s own is `none`) brings it back as the drag is undone, `on-drag` puts it away for good, and `none` leaves it.

`fadingEdgeLength` fades the viewport's edge where more turns continue: a number for both ends,
`{ start, end }` for each side, or `0` (the default) for crisp edges; on the viewport it overrides
the frame's value.

`keyExtractor` names a row — its cell and size stay with the turn. `MessageScrollerItem` names the same turn to `scrollToMessage` with `messageId`: a turn can be found by what it says it is, not only by how its key is spelled, and the row says so from where it is drawn. Without one, the row's key is its id — and `scrollToMessage` falls back to the turn's `key`, then `id`, then its index.

`onLoadMoreAtStart` asks for an older page near the first row; guard it with a signal, since it can fire again while a page is in flight. It fires on the frame's start side, the top, and the rows on screen keep their place as a page is prepended. `alignment="bottom"` pins a short conversation to the bottom of the frame.

The turns sit 32 points apart; `MessageScrollerItem` is the box one sits in, sized by what is in it, and the id a jump names it by.

### MessageScrollerItem

<!-- api:MessageScrollerItem -->

| Prop        | Type                       | Default |
| ----------- | -------------------------- | ------- |
| `messageId` | `string \| (() => string)` |         |

<!-- /api -->

A cell is reused for another turn, so read it as a function (`() => item().id`): the row then answers with the turn it holds now, not the one it was made for.

### MessageScrollerButton

<!-- api:MessageScrollerButton -->

| Prop        | Type                                                                | Default       |
| ----------- | ------------------------------------------------------------------- | ------------- |
| `variant`   | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"secondary"` |
| `size`      | `"sm" \| "md" \| "lg"`                                              | `"sm"`        |
| `direction` | `"start" \| "end"`                                                  | `"end"`       |
| `children`  | `ButtonProps["children"]`                                           | `undefined`   |
| `indicator` | `JSX.Element`                                                       |               |

<!-- /api -->

It floats 16 points from the edge it points past and shows only while there is somewhere to go that way. It says "Scroll to end" or "Scroll to start" to screen readers unless given `accessibilityLabel`, and `indicator` marks its top-end corner.
