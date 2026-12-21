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
Without `language` the code is one colour in the theme's monospaced family; with one, a string child
is drawn as highlighted, read-only code.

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

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on every part but
`CodeBlockTitle` (a [`nsh` Text](https://nsh.dev/elements/text)), `CodeBlockCopyButton` (an
[`IconButton`](/components/button)) and `CodeBlockContent` (a [`nsh` Scroll](https://nsh.dev/elements/scroll));
`style` goes over the look's.

| Part                  | Props                                                                                                                                                                                                                         | Description                                                                                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CodeBlock`           | `variant`: `"default" \| "destructive"` (default `"default"`); `size`: `"sm" \| "md" \| "lg"` (default `"md"`)                                                                                                                | The surface the other parts sit in; hands its variant and size down.                                                                                                 |
| `CodeBlockHeader`     | —                                                                                                                                                                                                                             | A row above the code for a title and its actions, under a hairline.                                                                                                  |
| `CodeBlockTitle`      | —                                                                                                                                                                                                                             | A filename or a label, one line, cut with an ellipsis.                                                                                                               |
| `CodeBlockActions`    | —                                                                                                                                                                                                                             | Buttons at the end of a `CodeBlockHeader`; there is no floating placement.                                                                                           |
| `CodeBlockCopyButton` | `value`: `string` (required); `size`: `IconButtonSize` (default `"sm"`); `onPress` is called before the copy                                                                                                                  | A ghost icon button that copies `value` and swaps its glyph and label to a check and "Copied" for two seconds.                                                       |
| `CodeBlockContent`    | `children`: `string \| JSX.Element`; `language`: `string \| null`; `lineNumbers`: `boolean` (default `false`); `startLine`: `number` (default `1`); `wrap`: `boolean` (default `false`); `ref`: a `ViewRef` for `selectAll()` | The code: a string split at its newlines, or `CodeBlockLine`s. With `language`, read-only highlighted Editor text (no `startLine`). Scrolls sideways, without a bar. |
| `CodeBlockLine`       | `variant`: `"default" \| "highlighted" \| "added" \| "removed"` (default `"default"`); `lineNumber`: `number` (over the order the lines are drawn in)                                                                         | One line of code you draw yourself.                                                                                                                                  |
| `CodeBlockFooter`     | —                                                                                                                                                                                                                             | A row below the code under a hairline: a result, a button. A string child is a muted note.                                                                           |

### CodeBlock

<!-- api:CodeBlock -->

| Prop      | Type                         | Default     |
| --------- | ---------------------------- | ----------- |
| `variant` | `"default" \| "destructive"` | `"default"` |
| `size`    | `"sm" \| "md" \| "lg"`       | `"md"`      |

<!-- /api -->

`destructive` puts the edge, the title and the code in the danger tone; `sm` tightens the padding and
the code, for a tool's output, while `lg` continues that step symmetrically with the `body` code role. Flush against a card's edges, a block takes its edge and corners off
in `style` and keeps a hairline above.

### CodeBlockCopyButton

<!-- api:CodeBlockCopyButton -->

| Prop    | Type                      | Default |
| ------- | ------------------------- | ------- |
| `value` | `string`                  |         |
| `size`  | `IconButtonProps["size"]` | `"sm"`  |

<!-- /api -->

It is a ghost `IconButton`: a press copies `value` to the system clipboard and turns the icon into a
check for two seconds, its label reading "Copy", then "Copied".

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

Without a `language`, every line shares one selection — a drag or Select All takes the code, its
numbers and markers excepted — and `ref` is the view `selectAll()` and `clearSelection()` take; the
code is then one colour in the theme's monospaced family. `language` takes a language name
(`"typescript"`), an extension (`"tsx"`) or a file name (`"main.go"`), highlights a string child
only, numbers it from 1 (`startLine` does not apply), and the read-only Editor selects inside
itself, its token colours `nsh/base` Editor's. One trailing newline does not make a line.
`maxHeight` in `style` caps the block, and the code scrolls inside it. `fadingEdgeLength` is the
scroll host's fading edge: a number fades both ends, or `{ start, end }` fades each side; `0`, the
default, leaves the edges crisp.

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
