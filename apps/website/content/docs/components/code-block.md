---
title: CodeBlock
description: Code, a command's output or a log in a block, with a title, a copy button, line numbers and a footer.
related: [button, diff-view]
component: true
demo: code-block
---

## Installation

```npm
npx shadcn-nsh@latest add code-block
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { CodeBlock } from "shadcn-nsh/code-block";
```

## Usage

A code block shows code, a command's output or a log, with a title, a copy button and line numbers.
Without `language`, a string child is plain text; with `language`, it is read-only highlighted code.

```tsx
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block";
```

```tsx
<CodeBlock>
  <CodeBlockHeader>
    <CodeBlockTitle>Terminal</CodeBlockTitle>
    <CodeBlockActions>
      <CodeBlockCopyButton value={output} />
    </CodeBlockActions>
  </CodeBlockHeader>
  <CodeBlockContent>{output}</CodeBlockContent>
</CodeBlock>
```

## Composition

Use the following composition to build a `CodeBlock`:

```text
CodeBlock
├── CodeBlockHeader
│   ├── CodeBlockTitle
│   └── CodeBlockActions
│       └── CodeBlockCopyButton
├── CodeBlockContent
│   └── CodeBlockLine
└── CodeBlockFooter
```

## Examples

### Variant

```tsx
<CodeBlock variant="destructive">
  <CodeBlockHeader>
    <CodeBlockTitle>Build failed</CodeBlockTitle>
    <CodeBlockActions>
      <CodeBlockCopyButton value={log} />
    </CodeBlockActions>
  </CodeBlockHeader>
  <CodeBlockContent>{log}</CodeBlockContent>
</CodeBlock>
```

### Size

```tsx
<CodeBlock size="sm">
  <CodeBlockContent wrap>{output}</CodeBlockContent>
</CodeBlock>
<CodeBlock size="lg">
  <CodeBlockContent wrap>{output}</CodeBlockContent>
</CodeBlock>
```

### Header and copy

```tsx
<CodeBlock>
  <CodeBlockHeader>
    <CodeBlockTitle>app/api/chat/route.ts</CodeBlockTitle>
    <CodeBlockActions>
      <CodeBlockCopyButton value={code} />
    </CodeBlockActions>
  </CodeBlockHeader>
  <CodeBlockContent lineNumbers>{code}</CodeBlockContent>
</CodeBlock>
```

### Syntax highlighting

```tsx
<CodeBlock>
  <CodeBlockContent language="tsx" lineNumbers>
    {code}
  </CodeBlockContent>
</CodeBlock>
```

### Lines of your own

```tsx
<CodeBlockContent lineNumbers startLine={12}>
  <CodeBlockLine>{"export function greet(name: string) {"}</CodeBlockLine>
  <CodeBlockLine variant="removed">{'  return "Hello " + name;'}</CodeBlockLine>
  <CodeBlockLine variant="added">{"  return `Hello, ${name}!`;"}</CodeBlockLine>
  <CodeBlockLine variant="highlighted">{"}"}</CodeBlockLine>
</CodeBlockContent>
```

### Selection

```tsx
const code = signal<ViewRef>();

<CodeBlockContent ref={(view) => code.set(view)}>{source}</CodeBlockContent>
<Button onPress={() => code()?.selectAll()}>Select all</Button>;
```

### Footer

```tsx
<CodeBlock size="sm">
  <CodeBlockContent wrap>{output}</CodeBlockContent>
  <CodeBlockFooter>
    Output
    <Text style={{ flexGrow: 1, fontFamily: "monospace", color: colors.success }}>
      2 pass, 0 fail
    </Text>
    <Text style={{ color: colors.mutedForeground }}>exit 0 · 12 ms</Text>
  </CodeBlockFooter>
</CodeBlock>
```

### Height

```tsx
<CodeBlockContent wrap style={{ maxHeight: 256 }}>
  {output}
</CodeBlockContent>
```

## API

`CodeBlockTitle` is an [`nsh` Text](https://nsh.dev/elements/text), `CodeBlockCopyButton` an
[`IconButton`](/components/button), and `CodeBlockContent` a [`nsh` Scroll](https://nsh.dev/elements/scroll).

| Part                  | Props                                                                                                                                                                                                                         | Description                                                                                                                                                      |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CodeBlock`           | `variant`: `"default" \| "destructive"` (default `"default"`); `size`: `"sm" \| "md" \| "lg"` (default `"md"`)                                                                                                                | The surface the others sit in; hands variant and size down.                                                                                                      |
| `CodeBlockHeader`     | —                                                                                                                                                                                                                             | A row above the code for a title and actions.                                                                                                                    |
| `CodeBlockTitle`      | —                                                                                                                                                                                                                             | A filename or label, one line, cut with an ellipsis.                                                                                                             |
| `CodeBlockActions`    | —                                                                                                                                                                                                                             | Buttons at the end of a `CodeBlockHeader`; no floating placement.                                                                                                |
| `CodeBlockCopyButton` | `value`: `string` (required); `size`: `IconButtonSize` (default `"sm"`); `onPress` is called before the copy                                                                                                                  | Copies `value` and swaps its glyph and label to a check and "Copied" for two seconds.                                                                            |
| `CodeBlockContent`    | `children`: `string \| JSX.Element`; `language`: `string \| null`; `lineNumbers`: `boolean` (default `false`); `startLine`: `number` (default `1`); `wrap`: `boolean` (default `false`); `ref`: a `ViewRef` for `selectAll()` | The code: a string split at newlines, or `CodeBlockLine`s. With `language`, read-only highlighted Editor text (no `startLine`). Scrolls sideways, without a bar. |
| `CodeBlockLine`       | `variant`: `"default" \| "highlighted" \| "added" \| "removed"` (default `"default"`); `lineNumber`: `number` (over the order the lines are drawn in)                                                                         | One line of code you draw yourself.                                                                                                                              |
| `CodeBlockFooter`     | —                                                                                                                                                                                                                             | A row below the code: a result or a button. A string child is a muted note.                                                                                      |

### CodeBlock

<!-- api:CodeBlock -->

| Prop      | Type                         | Default     |
| --------- | ---------------------------- | ----------- |
| `variant` | `"default" \| "destructive"` | `"default"` |
| `size`    | `"sm" \| "md" \| "lg"`       | `"md"`      |

<!-- /api -->

`destructive` puts the edge, title and code in the danger tone. `sm` and `lg` change the padding and
code size. A block flush against a card's edges takes its edge and corners off in `style` and keeps
a hairline above.

### CodeBlockCopyButton

<!-- api:CodeBlockCopyButton -->

| Prop    | Type                      | Default |
| ------- | ------------------------- | ------- |
| `value` | `string`                  |         |
| `size`  | `IconButtonProps["size"]` | `"sm"`  |

<!-- /api -->

A press copies `value` to the system clipboard and shows a check for two seconds, its label reading
"Copy", then "Copied".

### CodeBlockContent

<!-- api:CodeBlockContent -->

| Prop                | Type                                     | Default |
| ------------------- | ---------------------------------------- | ------- |
| `ref`               | `ViewRef \| ((view: ViewRef) => void)`   |         |
| `selectable`        | `boolean`                                |         |
| `onSelectionChange` | `(event: SelectionChangeEvent) => void`  |         |
| `children`          | `string \| JSX.Element`                  |         |
| `language`          | `string \| null`                         |         |
| `lineNumbers`       | `boolean`                                | `false` |
| `startLine`         | `number`                                 | `1`     |
| `wrap`              | `boolean`                                | `false` |
| `fadingEdgeLength`  | `ScrollingHostProps["fadingEdgeLength"]` | `0`     |

<!-- /api -->

- Without a `language`, every line shares one selection — a drag or Select All takes the code, its
  numbers and markers excepted — and `ref` is the view `selectAll()` and `clearSelection()` take.
- `language` takes a language name (`"typescript"`), an extension (`"tsx"`) or a file name
  (`"main.go"`), highlights a string child only, numbers it from 1 (`startLine` does not apply), and
  its read-only Editor selects inside itself.
- One trailing newline does not make a line.
- `maxHeight` in `style` caps the block, and the code scrolls inside it.
- `fadingEdgeLength` fades the scroll host's edges: a number for both ends, or `{ start, end }` for
  each side; `0` leaves them crisp.

### CodeBlockLine

<!-- api:CodeBlockLine -->

| Prop         | Type                                                 | Default     |
| ------------ | ---------------------------------------------------- | ----------- |
| `variant`    | `"default" \| "highlighted" \| "added" \| "removed"` | `"default"` |
| `lineNumber` | `number`                                             |             |
| `children`   | `string \| JSX.Element`                              |             |

<!-- /api -->

`added` and `removed` mark a diff with a `+` or a `−`. A `lineNumber` names the gutter number of a
line of your own; without one the lines number in the order they are drawn. A block that shows a
whole diff is [`DiffView`](/components/diff-view).
