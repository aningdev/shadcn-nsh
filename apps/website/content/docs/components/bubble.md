---
title: Bubble
description: "The framed surface of one turn of a conversation, and the reactions that hang off it."
related: [message, message-scroller]
component: true
demo: bubble
---

## Installation

```npm
npx shadcn-nsh@latest add bubble
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Bubble } from "shadcn-nsh/bubble";
```

## Usage

```tsx
import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
  BubbleText,
} from "@/components/ui/bubble";
```

```tsx
<Bubble variant="muted">
  <BubbleContent>I checked the registry output and removed the stale route.</BubbleContent>
  <BubbleReactions accessibilityLabel="Reaction: thumbs up">👍</BubbleReactions>
</Bubble>
```

A bubble is one turn of a conversation, as wide as what it holds and on its sender's side. The names, avatars, times and actions around it belong to [Message](/components/message); a run of turns that scrolls is a [MessageScroller](/components/message-scroller).

## Composition

Use the following composition to build a `Bubble`:

```text
Bubble
├── BubbleContent
│   └── BubbleText
└── BubbleReactions

BubbleGroup
├── Bubble
└── Bubble
```

## Examples

### Variant

```tsx
<Bubble>
  <BubbleContent>This is the accent bubble, for a turn you send.</BubbleContent>
</Bubble>
<Bubble variant="secondary">
  <BubbleContent>This is the raised neutral bubble.</BubbleContent>
</Bubble>
<Bubble variant="muted">
  <BubbleContent>This one is muted, for a turn that should read quietly.</BubbleContent>
</Bubble>
<Bubble variant="tinted" align="end">
  <BubbleContent>Tinted: the accent as a soft wash.</BubbleContent>
</Bubble>
<Bubble variant="outline">
  <BubbleContent>Outlined: a hairline around the page's fill.</BubbleContent>
</Bubble>
<Bubble variant="ghost">
  <BubbleContent>Ghost bubbles hold assistant text with no frame at all.</BubbleContent>
</Bubble>
<Bubble variant="destructive" align="end">
  <BubbleContent>Failed to send. Check the connection and try again.</BubbleContent>
</Bubble>
```

### Alignment

```tsx
<Bubble align="end">
  <BubbleContent>Sure. Hit me with your best demo.</BubbleContent>
</Bubble>
```

### Group

```tsx
<BubbleGroup>
  <Bubble variant="muted">
    <BubbleContent>Hey! Want to see chat bubbles?</BubbleContent>
  </Bubble>
  <Bubble variant="muted">
    <BubbleContent>I can group messages too.</BubbleContent>
  </Bubble>
</BubbleGroup>
```

### Rich content

```tsx
<Bubble variant="default" align="end">
  <BubbleContent>
    <View style={{ gap: 6 }}>
      <BubbleText>Here is a reply in more than one paragraph.</BubbleText>
      <BubbleText>A list like this wears the variant's ink.</BubbleText>
      <BubbleText>A last, shorter line.</BubbleText>
    </View>
  </BubbleContent>
</Bubble>
```

```tsx
<Bubble variant="ghost">
  <BubbleContent>
    <View style={{ gap: 6 }}>
      <BubbleText>Assistant text can do the same with no frame at all.</BubbleText>
      <BubbleText>Each paragraph sits in the thread's own ink.</BubbleText>
    </View>
  </BubbleContent>
</Bubble>
```

### Reactions

```tsx
<Bubble variant="muted" align="end">
  <BubbleContent>I don't need tests, I know my code works.</BubbleContent>
  <BubbleReactions align="start" role="image" accessibilityLabel="Reactions: thumbs up, surprised">
    👍 😮
  </BubbleReactions>
</Bubble>
```

```tsx
<Bubble variant="default" align="end">
  <BubbleContent>Tests passed on the first try. All 142 of them.</BubbleContent>
  <BubbleReactions
    side="top"
    align="start"
    role="image"
    accessibilityLabel="Reactions: party popper, clapping hands"
  >
    🎉 👏
  </BubbleReactions>
</Bubble>
```

```tsx
<Bubble variant="muted">
  <BubbleContent>Bold. Fine, I'll add some tests.</BubbleContent>
  <BubbleReactions accessibilityLabel="Reactions: eyes, rocket, and 2 more">
    👀 🚀 +2
  </BubbleReactions>
</Bubble>
```

### A quick reply

```tsx
<Bubble variant="muted" align="end">
  <BubbleButton
    accessibilityLabel="Reply: I forgot my password"
    onPress={() => reply("I forgot my password")}
  >
    I forgot my password
  </BubbleButton>
</Bubble>
```

A quick reply that opens something is a `BubbleLink` with an `href` instead.

### A tail

```tsx
<Bubble variant="muted">
  <BubbleContent tail>Where does the tail go?</BubbleContent>
</Bubble>
```

```tsx
<Bubble variant="default" align="end">
  <BubbleContent tail>On the sender's side, the corner that points at them.</BubbleContent>
</Bubble>
```

### Right to left

```tsx
<View style={{ direction: "rtl", width: "100%", gap: 8 }}>
  <BubbleGroup>
    <Bubble variant="muted">
      <BubbleContent>Incoming: the start, on the right.</BubbleContent>
    </Bubble>
    <Bubble variant="muted">
      <BubbleContent>A second incoming turn.</BubbleContent>
      <BubbleReactions accessibilityLabel="Reaction: thumbs up">👍</BubbleReactions>
    </Bubble>
  </BubbleGroup>
  <Bubble variant="default" align="end">
    <BubbleContent>Outgoing: the end, on the left.</BubbleContent>
  </Bubble>
</View>
```

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on `BubbleGroup`, `Bubble`, `BubbleContent` and `BubbleReactions`, and every prop of [`nsh` Text](https://nsh.dev/elements/text) on `BubbleText`. Style props go over the look's.

| Part              | Props                                            | Description                                                                                                |
| ----------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `BubbleGroup`     | —                                                | Consecutive bubbles from one sender, 8 points apart.                                                       |
| `Bubble`          | `variant`, `align`                               | One turn's frame, as wide as what it holds up to 80% of its column.                                        |
| `BubbleContent`   | `children`, `selectable`, `tail`                 | The frame and the turn, a string drawn as `BubbleText`.                                                    |
| `BubbleButton`    | `children`, `accessibilityLabel`, `tail`         | The frame and the turn, a button: a quick reply.                                                           |
| `BubbleLink`      | `children`, `accessibilityLabel`, `tail`, `href` | The frame and the turn, a link.                                                                            |
| `BubbleText`      | —                                                | A paragraph in the turn's type and the variant's ink.                                                      |
| `BubbleReactions` | `side`, `align`                                  | The pill hung three quarters of its height off the bubble's edge; the bubble keeps that room on that side. |

### Bubble

<!-- api:Bubble -->

| Prop      | Type                                                                                       | Default     |
| --------- | ------------------------------------------------------------------------------------------ | ----------- |
| `variant` | `"default" \| "secondary" \| "muted" \| "tinted" \| "outline" \| "ghost" \| "destructive"` | `"default"` |
| `align`   | `"start" \| "end"`                                                                         | `"start"`   |

<!-- /api -->

`default` fills the accent's ink and fill, for what you send; the other variants are the neutral fills, the accent as a wash, an outline, no frame at all, and the danger's wash. Every fill keeps the hairline edge, transparent where it has no color, so changing the variant does not resize the frame. Each fill carries its own ink — the primary's foreground on `default`, the page's text color on the neutral fills and `tinted`, the danger's ink on `destructive` — and a node of the app's own inherits nothing, so it must wear that ink. `align="end"` puts a bubble on the sender's side and `align="start"` on the other; a `ghost` bubble takes the whole column.

### BubbleContent

<!-- api:BubbleContent -->

| Prop         | Type                    | Default |
| ------------ | ----------------------- | ------- |
| `children`   | `string \| JSX.Element` |         |
| `selectable` | `boolean`               | `true`  |
| `tail`       | `boolean`               | `false` |

<!-- /api -->

A turn is one selection — its paragraphs and links together, in the primary's tint — while the reactions hung off it and a code block's copy button stay out. `selectable={false}` leaves the turn to the platform, as a bubble that is itself pressable needs: its drag is the press. There is no `onPress` on a `BubbleContent` and no `asChild`: a turn that acts is a `BubbleButton`, and one that goes somewhere a `BubbleLink`, each with the frame and the ink of the variant it is given and an `accessibilityLabel` saying what the press does — the turn's text says what it is.

### BubbleButton

<!-- api:BubbleButton -->

| Prop                 | Type                    | Default |
| -------------------- | ----------------------- | ------- |
| `children`           | `string \| JSX.Element` |         |
| `accessibilityLabel` | `string`                |         |
| `tail`               | `boolean`               |         |

<!-- /api -->

### BubbleLink

<!-- api:BubbleLink -->

| Prop                 | Type                    | Default |
| -------------------- | ----------------------- | ------- |
| `children`           | `string \| JSX.Element` |         |
| `accessibilityLabel` | `string`                |         |
| `tail`               | `boolean`               |         |

<!-- /api -->

### BubbleText

NSH has no text inheritance, so content that is not a single string — a list of paragraphs, markdown rendered into texts — wears `BubbleText` rather than knowing the variant itself. `BubbleContent` draws a string child the same way.

### BubbleReactions

<!-- api:BubbleReactions -->

| Prop                 | Type                | Default    |
| -------------------- | ------------------- | ---------- |
| `side`               | `"top" \| "bottom"` | `"bottom"` |
| `align`              | `"start" \| "end"`  | `"end"`    |
| `accessibilityLabel` | `string`            |            |

<!-- /api -->

`side` picks the edge the row hangs off and `align` how far in from the bubble's end it sits. The bubble keeps the room the row hangs out, so the next turn never covers it. Name the row for screen readers: NSH reads each glyph without context otherwise. The part is a group, and a glyph in it that acts is a `BubbleReactions` child of the app's own — the row itself takes no role.

`tail` squares the corner the sender points at — the bottom one, on `align`'s side — so a run of bubbles from one sender reads as one shape. It is a prop rather than a `style`: the corner is the look's, not the app's.
