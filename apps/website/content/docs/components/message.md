---
title: Message
description: "One row of a conversation: the sender's avatar, who they are, the turn, and what is under it."
related: [bubble]
component: true
demo: message
---

## Installation

```npm
npx shadcn-nsh@latest add message
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Message } from "shadcn-nsh/message";
```

## Usage

One row of a conversation — the avatar, who sent it, the turn, and what is under it; the turn's
own look is [`Bubble`](/components/bubble).

```tsx
import { Bot } from "lucide";

import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Message, MessageAvatar, MessageContent } from "@/components/ui/message";
import { Icon } from "@/lib/ui/icons";
import { colors } from "@/lib/ui/theme";
```

```tsx
<Message>
  <MessageAvatar name="Olivia" />
  <MessageContent>
    <Bubble variant="muted">
      <BubbleContent>How can I help you today?</BubbleContent>
    </Bubble>
  </MessageContent>
</Message>
```

## Composition

Use the following composition to build a `Message`:

```text
Message
├── MessageAvatar
└── MessageContent
    ├── MessageHeader
    └── MessageFooter
        └── MessageActions

MessageGroup
├── Message
└── Message
```

## Examples

### Alignment

```tsx
<Message align="end">
  <MessageAvatar name="Ada" />
  <MessageContent>
    <Bubble variant="default">
      <BubbleContent>Deploying to prod real quick.</BubbleContent>
    </Bubble>
  </MessageContent>
</Message>
```

### Avatar

```tsx
<Message>
  <MessageAvatar name="Noah" />
  <MessageContent>
    <Bubble variant="muted">
      <BubbleContent>The build failed during dependency installation.</BubbleContent>
    </Bubble>
  </MessageContent>
</Message>
```

```tsx
<Message>
  <MessageAvatar accessibilityLabel="Assistant">
    <Icon icon={Bot} size={16} tint={colors.mutedForeground} />
  </MessageAvatar>
  <MessageContent>
    <Bubble variant="muted">
      <BubbleContent>The build failed during dependency installation.</BubbleContent>
    </Bubble>
  </MessageContent>
</Message>
```

### Group

```tsx
<MessageGroup>
  <Message>
    <MessageAvatar />
    <MessageContent>
      <MessageHeader>Olivia</MessageHeader>
      <Bubble variant="muted">
        <BubbleContent>I checked the registry addresses.</BubbleContent>
      </Bubble>
    </MessageContent>
  </Message>
  <Message>
    <MessageAvatar name="Olivia" />
    <MessageContent>
      <Bubble variant="muted">
        <BubbleContent>They now live under the UI registry.</BubbleContent>
      </Bubble>
    </MessageContent>
  </Message>
</MessageGroup>
```

### Header and footer

```tsx
<Message align="end">
  <MessageAvatar name="Ada" />
  <MessageContent>
    <Bubble variant="default">
      <BubbleContent>It's a one-line change.</BubbleContent>
    </Bubble>
    <MessageFooter>Delivered</MessageFooter>
  </MessageContent>
</Message>
```

### A reply that is still arriving

```tsx
<Message>
  <MessageAvatar accessibilityLabel="Assistant">
    <Icon icon={Bot} size={16} tint={colors.mutedForeground} />
  </MessageAvatar>
  <MessageContent>
    <If when={phase() === "stopped"} else={<MessageHeader>Assistant</MessageHeader>}>
      <MessageHeader>
        <Badge tone="warning" size="sm">
          Stopped
        </Badge>
      </MessageHeader>
    </If>
    <If
      when={phase() === "waiting"}
      else={
        <TextView
          markdown={reply()}
          options={{ streaming: phase() === "streaming" }}
          streamingCaret={phase() === "streaming"}
          styles={{ root: { fontSize: 15, lineHeight: 22 } }}
        />
      }
    >
      <View style={{ flexDirection: "row", alignItems: "center", height: 22 }}>
        <TextViewCaret />
      </View>
    </If>
    <If when={phase() === "stopped"}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Icon icon={Square} size={12} tint={colors.mutedForeground} />
        <Text style={{ fontSize: 13, color: colors.mutedForeground }}>You stopped this reply</Text>
      </View>
    </If>
    <MessageFooter>
      <MessageActions>
        <If when={phase() === "waiting" || phase() === "streaming"}>
          <Button variant="secondary" size="sm" onPress={stop}>
            Stop
          </Button>
        </If>
        <If when={phase() === "done" || phase() === "stopped"}>
          <Button variant="secondary" size="sm" onPress={phase() === "done" ? restart : resume}>
            {phase() === "done" ? "Stream it again" : "Resume"}
          </Button>
        </If>
      </MessageActions>
    </MessageFooter>
  </MessageContent>
</Message>
```

### A failed turn

```tsx
<Message align="end">
  <MessageAvatar name="Ada" />
  <MessageContent>
    <Bubble variant="default">
      <BubbleContent>Run the migration on staging.</BubbleContent>
    </Bubble>
    <If when={turn() === "waiting"}>
      <MessageFooter>
        <Spinner size="sm" tint={colors.warning} />
        <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
          Waiting for a connection
        </Text>
      </MessageFooter>
    </If>
  </MessageContent>
</Message>

<Message>
  <MessageAvatar accessibilityLabel="Assistant">
    <Icon icon={Bot} size={16} tint={colors.mutedForeground} />
  </MessageAvatar>
  <MessageContent>
    <MessageHeader>Assistant</MessageHeader>
    <If when={turn() === "failed"}>
      <Alert variant="destructive" icon={AlertCircle}>
        <AlertTitle>The reply failed</AlertTitle>
        <AlertDescription>
          <View style={{ alignItems: "flex-start", gap: 10 }}>
            <Text style={{ fontSize: 14, color: colors.destructive }}>
              The connection dropped before the first word. Your turn is safe.
            </Text>
            <Button variant="secondary" size="sm" onPress={retry}>
              Retry
            </Button>
          </View>
        </AlertDescription>
      </Alert>
    </If>
    <If when={turn() === "answered"}>
      <TextView markdown={answer()} />
    </If>
  </MessageContent>
</Message>
```

### Rating a reply

```tsx
const copied = signal(false);
const rating = signal<"up" | "down" | null>(null);

const copy = () => {
  void Clipboard.writeText(reply);
  copied.set(true);
  setTimeout(() => copied.set(false), 1600);
};

<MessageFooter>
  <MessageActions>
    <IconButton
      variant="ghost"
      size="sm"
      accessibilityLabel={copied() ? "Copied" : "Copy reply"}
      onPress={copy}
    >
      <Icon icon={copied() ? Check : Copy} {...iconButtonGlyph({ variant: "ghost", size: "sm" })} />
    </IconButton>
    <ToggleGroup inset={false} style={{ gap: 6 }}>
      <Toggle
        variant="outline"
        size="sm"
        pressed={rating() === "up"}
        accessibilityLabel="Good reply"
        onPressedChange={(pressed) => rating.set(pressed ? "up" : null)}
        icon={ThumbsUp}
      />
      <Toggle
        variant="outline"
        size="sm"
        pressed={rating() === "down"}
        accessibilityLabel="Bad reply"
        onPressedChange={(pressed) => rating.set(pressed ? "down" : null)}
        icon={ThumbsDown}
      />
    </ToggleGroup>
  </MessageActions>
</MessageFooter>;
```

### Actions

```tsx
<MessageFooter>
  <MessageActions>
    <IconButton variant="ghost" size="sm" accessibilityLabel="Copy" onPress={copy}>
      <Icon icon={Copy} {...iconButtonGlyph({ variant: "ghost", size: "sm" })} />
    </IconButton>
    <IconButton variant="ghost" size="sm" accessibilityLabel="Like" onPress={like}>
      <Icon icon={ThumbsUp} {...iconButtonGlyph({ variant: "ghost", size: "sm" })} />
    </IconButton>
  </MessageActions>
</MessageFooter>
```

## API

Every `nsh` View prop passes through on `MessageGroup`, `Message` and `MessageContent`. With no
`children` `MessageAvatar` is this library's [`Avatar`](https://nsh.dev/elements/avatar) and takes
its props; with `children` it is a round `View` holding them, and `name`, `src` and the image props
are not used. `MessageGroup` is a column 8 points apart — an empty `MessageAvatar` on the earlier
ones keeps the group aligned — and a string child of `MessageHeader` or `MessageFooter` is drawn as
[`nsh` Text](https://nsh.dev/elements/text). A reply that streams is a `TextView` with
`options={{ streaming: true }}`, which draws again only the blocks that changed, and
`streamingCaret` — `true` for the library's pulsing primary block (the `-caret` test id under the
view's), an element for the app's own; before the first word there is no text to hang it on, so
`TextViewCaret` is drawn alone in a line.

| Part             | Props                     | Description                                                                |
| ---------------- | ------------------------- | -------------------------------------------------------------------------- |
| `MessageGroup`   |                           | Renders `View`: a column, 8 points apart                                   |
| `Message`        | `align`                   | Renders `View`: the avatar and the content, mirrored when `align` is `end` |
| `MessageAvatar`  | `name`, `src`, `children` | Renders `Avatar`, or a round `View` with `children`                        |
| `MessageContent` |                           | Renders `View`: the header, the turn and the footer, on the message's side |
| `MessageHeader`  | `children`                | Renders `View`: who sent it, at the start of the row                       |
| `MessageFooter`  | `children`                | Renders `View`: what is under the turn, on the message's side              |
| `MessageActions` | `align`                   | Renders `View`: what the turn can do, a row inside the footer              |

### MessageActions

<!-- api:MessageActions -->

| Prop       | Type           | Default |
| ---------- | -------------- | ------- |
| `align`    | `MessageAlign` |         |
| `children` | `JSX.Element`  |         |

<!-- /api -->

### Message

<!-- api:Message -->

| Prop    | Type           | Default   |
| ------- | -------------- | --------- |
| `align` | `MessageAlign` | `"start"` |

<!-- /api -->

A turn's words belong to its `BubbleContent` (or to whatever the app puts in `MessageContent`);
the header above it and the footer under it are metadata and stay out of the selection.
`align="end"` reverses the row — the avatar to the end, the content column with it — and the column
puts what it holds at that end, so the bubbles follow the message; it spaces them 10 points apart,
and the header and the footer sit 12 points in from the turn's edge, in the theme's `detail` type
(12 with a pointer, 13 on a touch screen) and its label weight, in the muted ink. A `ghost` turn has
no frame, so both sit flush with its text instead. `MessageActions` is a row inside the footer and
pulls back by a button's own room (8), so its glyphs — not their boxes — stand where the turn's text
starts; the footer's height is what `MessageAvatar` measures, so the avatar hangs level with the turn
and not with the bottom of the footer.

### MessageAvatar

<!-- api:MessageAvatar -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

With no `children` it is 32 points round (36 on a touch screen) and sits at the bottom of the row;
`name` gives it initials on the identity hue and `src` a picture, and with neither it keeps the
muted circle that holds the row's alignment.

### MessageHeader

<!-- api:MessageHeader -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### MessageFooter

<!-- api:MessageFooter -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

A thumb is a `Toggle` with `pressed` and `onPressedChange`, not an `IconButton`: a press that
stays on is the toggle's own fill, and screen readers hear it as pressed.
