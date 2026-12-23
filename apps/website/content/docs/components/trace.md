---
title: Trace
description: An agent's steps, one line each — reasoning, a tool call, a source, a failed step — where a line can open onto what it did.
related: [code-block, item]
component: true
demo: trace
---

## Installation

```npm
npx shadcn-nsh@latest add trace
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Trace } from "shadcn-nsh/trace";
```

## Usage

```tsx
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";
```

```tsx
<Trace>
  <TraceLine status="running">
    <TraceIcon>
      <Icon icon={Globe} size={16} tint={colors.mutedForeground} />
    </TraceIcon>
    <TraceTitle>Searching the web</TraceTitle>
  </TraceLine>
</Trace>
```

A trace shows an agent's steps, one line each, and a line opens onto what it did. The body is
yours: a [CodeBlock](/components/code-block), a list of [Item](/components/item)s, a card.

## Composition

Use the following composition to build a `Trace`:

```text
Trace
├── TraceLine
│   ├── TraceIcon
│   ├── TraceTitle
│   └── TraceDescription
└── TraceCollapsible
    ├── TraceCollapsibleTrigger
    │   └── TraceLine
    └── TraceCollapsibleContent
```

## Examples

### Reasoning

```tsx
<Trace>
  <TraceCollapsible open={open()} onOpenChange={(open) => open.set(open)}>
    <TraceCollapsibleTrigger>
      <TraceLine status={thinking() ? "running" : undefined}>
        <TraceIcon>
          <Icon icon={Brain} size={16} tint={colors.mutedForeground} />
        </TraceIcon>
        <TraceTitle>{thinking() ? "Thinking…" : "Thought for"}</TraceTitle>
        <TraceDescription>{seconds()} s</TraceDescription>
      </TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent>{thought}</TraceCollapsibleContent>
  </TraceCollapsible>
</Trace>
```

### A tool call

```tsx
<TraceCollapsible open={open()} onOpenChange={(open) => open.set(open)}>
  <TraceCollapsibleTrigger disabled={call.state !== "done"}>
    <TraceLine
      status={
        call.state === "queued" ? "pending" : call.state === "running" ? "running" : undefined
      }
    >
      <TraceIcon>
        <Icon icon={Terminal} size={16} tint={colors.mutedForeground} />
      </TraceIcon>
      <TraceTitle>Run code</TraceTitle>
      <TraceDescription>{call.note}</TraceDescription>
    </TraceLine>
  </TraceCollapsibleTrigger>
  <TraceCollapsibleContent>
    <CodeBlock size="sm">
      <CodeBlockContent>{call.code}</CodeBlockContent>
    </CodeBlock>
  </TraceCollapsibleContent>
</TraceCollapsible>
```

### Sources

```tsx
<Trace>
  <TraceLink href={source.url} accessibilityLabel={`Open ${source.site}`}>
    <TraceIcon>
      <Icon icon={FileText} size={16} tint={colors.mutedForeground} />
    </TraceIcon>
    <TraceTitle>{source.title}</TraceTitle>
    <TraceDescription>{source.site}</TraceDescription>
  </TraceLink>
</Trace>
```

A step that runs something instead is a `TraceButton` with an `onPress`.

### A failed step

```tsx
<TraceCollapsible defaultOpen>
  <TraceCollapsibleTrigger>
    <TraceLine status="error">
      <TraceIcon>
        <Icon icon={CircleAlert} size={16} tint={colors.destructive} />
      </TraceIcon>
      <TraceTitle>Run code failed</TraceTitle>
      <TraceDescription>exit 1</TraceDescription>
    </TraceLine>
  </TraceCollapsibleTrigger>
  <TraceCollapsibleContent>
    <CodeBlock size="sm" variant="destructive">
      <CodeBlockContent wrap>{log}</CodeBlockContent>
    </CodeBlock>
  </TraceCollapsibleContent>
</TraceCollapsible>
```

## API

`TraceTitle` and `TraceDescription` are [`nsh` Text](https://nsh.dev/elements/text), and
`TraceCollapsibleContent` takes `nsh/base`'s Collapsible props.

| Part                      | Props                                                                                              | Description                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `Trace`                   | —                                                                                                  | The column of steps.                                                                  |
| `TraceLine`               | `status`: `"running" \| "pending" \| "error"` (default none: done)                                 | One step. `running` shows a spinner, `error` marks it failed; done carries no status. |
| `TraceButton`             | `status`; `accessibilityLabel`; `onPress`                                                          | The step, a button.                                                                   |
| `TraceLink`               | `status`; `accessibilityLabel`; `href`                                                             | The step, a link.                                                                     |
| `TraceIcon`               | —                                                                                                  | The icon slot; a `Spinner` while the line is `running`.                               |
| `TraceTitle`              | —                                                                                                  | What the step is doing or did: one line.                                              |
| `TraceDescription`        | —                                                                                                  | A quieter note: a duration, a count.                                                  |
| `TraceCollapsible`        | `open`: `boolean`; `defaultOpen`: `boolean`; `onOpenChange`: `(event: { open, reason }) => void`   | A line and what it opens onto; owns whether it is open.                               |
| `TraceCollapsibleTrigger` | `disabled`: `boolean`; `accessibilityLabel`; `style`, `hoverStyle`, `focusVisibleStyle`            | The pressable row: a `TraceLine` and a chevron.                                       |
| `TraceCollapsibleContent` | `children`: `string \| JSX.Element` (a string is muted text); `reveal`: `boolean` (default `true`) | The panel under the line.                                                             |

### TraceIcon

<!-- api:TraceIcon -->

| Prop   | Type         | Default |
| ------ | ------------ | ------- |
| `icon` | `IconSource` |         |

<!-- /api -->

### TraceCollapsible

<!-- api:TraceCollapsible -->

| Prop           | Type                                           | Default |
| -------------- | ---------------------------------------------- | ------- |
| `reveal`       | `boolean`                                      | `true`  |
| `revealSpring` | `BaseCollapsibleProps["revealSpring"]`         |         |
| `class`        | `string`                                       |         |
| `classList`    | `Record<string, boolean \| null \| undefined>` |         |
| `style`        | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

### TraceAct

<!-- api:TraceAct -->

| Prop                 | Type                                | Default |
| -------------------- | ----------------------------------- | ------- |
| `status`             | `"running" \| "pending" \| "error"` |         |
| `accessibilityLabel` | `string`                            |         |
| `children`           | `JSX.Element`                       |         |

<!-- /api -->

### TraceLine

<!-- api:TraceLine -->

| Prop     | Type                                | Default  |
| -------- | ----------------------------------- | -------- |
| `status` | `"running" \| "pending" \| "error"` | `"none"` |

<!-- /api -->

With `onPress` the line is pressable and takes the keyboard focus. `running` puts a `Spinner` in the
icon slot; a done step carries no status.

### TraceButton

### TraceLink

A step that acts is a `TraceButton` and one that goes somewhere a `TraceLink`, each taking the
line's `status` and an `accessibilityLabel` saying what the press does — the line's text is the
step, not the action. The line itself takes no press.

### TraceCollapsibleTrigger

<!-- api:TraceCollapsibleTrigger -->

| Prop                 | Type                                           | Default |
| -------------------- | ---------------------------------------------- | ------- |
| `children`           | `JSX.Element`                                  |         |
| `disabled`           | `boolean`                                      |         |
| `class`              | `string \| null`                               |         |
| `classList`          | `Record<string, boolean \| null \| undefined>` |         |
| `style`              | `StyleProp<ViewStyle>`                         |         |
| `hoverStyle`         | `StyleProp<ViewStyle>`                         |         |
| `activeStyle`        | `StyleProp<ViewStyle>`                         |         |
| `focusVisibleStyle`  | `StyleProp<ViewStyle>`                         |         |
| `accessibilityLabel` | `string \| null`                               |         |

<!-- /api -->

`disabled` keeps it from opening until there is something to show.

### TraceCollapsibleContent

<!-- api:TraceCollapsibleContent -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->
