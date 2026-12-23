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

One row of a conversation — avatar, sender, turn and what is under it; the turn is a [`Bubble`](/components/bubble).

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

`MessageAvatar` with no `children` is this library's `Avatar` and takes its props; with `children` it is a round `View` holding them, and `name`, `src` and image props are unused. `MessageGroup` is a column 8 points apart (an empty `MessageAvatar` keeps earlier rows aligned), and a string child of `MessageHeader` or `MessageFooter` is drawn as text. A streaming reply is a `TextView` with `options={{ streaming: true }}` and `streamingCaret` (`true` for the library's caret, or an element); before the first word, draw `TextViewCaret` alone.

| Part             | Props                     | Description                                                |
| ---------------- | ------------------------- | ---------------------------------------------------------- |
| `MessageGroup`   |                           | A column, 8 points apart                                   |
| `Message`        | `align`                   | The avatar and the content, mirrored when `align` is `end` |
| `MessageAvatar`  | `name`, `src`, `children` | The sender's avatar                                        |
| `MessageContent` |                           | The header, the turn and the footer                        |
| `MessageHeader`  | `children`                | Who sent it, at the start of the row                       |
| `MessageFooter`  | `children`                | What is under the turn                                     |
| `MessageActions` | `align`                   | What the turn can do; a row inside the footer              |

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

A turn's words belong to its `BubbleContent` (or whatever the app puts in `MessageContent`); the header and footer are metadata and stay out of the selection. `align="end"` reverses the row and puts its content at the end. `MessageActions` pulls back by a button's own room (8). `MessageAvatar` measures the footer's height.

### MessageAvatar

<!-- api:MessageAvatar -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `children` | `JSX.Element` |         |

<!-- /api -->

`name` gives it initials and `src` a picture; with neither it draws an empty circle. It sits at the bottom of the row.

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

A thumb is a `Toggle` with `pressed` and `onPressedChange`, not an `IconButton`: screen readers hear it as pressed.
