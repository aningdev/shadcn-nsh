---
title: Editor
description: An editor on the field's well, with line numbers, diagnostics and a find bar.
related: [input]
component: true
demo: editor
---

## Installation

```npm
npx shadcn-nsh@latest add editor
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Editor } from "shadcn-nsh/editor";
```

## Usage

```tsx
import { Editor } from "@/components/ui/editor";
```

```tsx
<Editor defaultValue={source} language="typescript" style={{ height: 240 }} />
```

`Editor` wraps [`nsh/base` Editor](https://nsh.dev/elements/editor). For a note or a comment use [`Input`](/components/input) with `multiline`; the editor is for code.

## Composition

Use the following composition to build an `Editor`:

```text
Editor
└── EditorFindBar
```

## Examples

### Languages

```tsx
<Editor defaultValue={json} language="json" style={{ height: 200 }} />
<Editor defaultValue={css} language="styles.css" style={{ height: 200 }} />
```

### Diagnostics

```tsx
<Editor
  defaultValue={source}
  language="typescript"
  diagnostics={[
    {
      range: { start: { line: 2, column: 6 }, end: { line: 2, column: 12 } },
      severity: "warning",
      message: "'unused' is declared but its value is never read.",
    },
  ]}
/>
```

### Find and replace

```tsx
import { keymap, signal, View } from "nsh";

import {
  Editor,
  EditorFindBar,
  type EditorRef,
  type EditorSearch,
  type EditorSearchResult,
} from "@/components/ui/editor";

const search = signal<EditorSearch>({ query: "" });
const found = signal<EditorSearchResult | null>(null);
// The editor's ref, in a signal: the bar takes it as a prop, so it arrives with the editor.
const editor = signal<EditorRef | null>(null);
const finding = signal(false);
keymap.bind("mod+f", () => finding.set(true));

<View style={{ height: 280 }}>
  <Editor
    ref={(node) => editor.set(node)}
    defaultValue={source}
    language="typescript"
    search={finding() ? search() : null}
    onSearchChange={({ result }) => found.set(result)}
    style={{ flex: 1 }}
  />
  {finding() && editor() ? (
    <EditorFindBar
      editor={editor()}
      search={search()}
      onSearchChange={(next) => search.set(next)}
      result={found()}
      onClose={() => finding.set(false)}
      style={{ position: "absolute", top: 8, end: 8, width: 400 }}
    />
  ) : null}
</View>;
```

### Parts

```tsx
<Editor
  defaultValue={source}
  language="typescript"
  classes={{ gutter: null, selection: "bg-primary/40" }}
  style={{ height: 240 }}
/>
```

### Hover and quick fixes

```tsx
const source = signal(LINTED);
const card = signal<{ anchor: Bounds; diagnostics: EditorDiagnostic[] } | null>(null);
let overCard = false;
let closeTimer: ReturnType<typeof setTimeout> | undefined;
const closeSoon = () => {
  clearTimeout(closeTimer);
  closeTimer = setTimeout(() => {
    if (!overCard) card.set(null);
  }, 250);
};
cleanup(() => clearTimeout(closeTimer));

<Editor
  value={source()}
  onValueChange={(value) => source.set(value)}
  language="typescript"
  diagnostics={LINT}
  onHover={(event) => {
    clearTimeout(closeTimer);
    if (event.diagnostics.length === 0) {
      if (!overCard) card.set(null);
      return;
    }
    card.set({ anchor: event.pageBounds, diagnostics: event.diagnostics });
  }}
  onHoverEnd={closeSoon}
  style={{ height: 200 }}
/>;

{
  card() ? (
    <Overlay anchor={card()!.anchor} placement="top" align="start" offset={4} margin={8}>
      <View
        onMouseEnter={() => {
          overCard = true;
          clearTimeout(closeTimer);
        }}
        onMouseLeave={() => {
          overCard = false;
          closeSoon();
        }}
        style={{
          ...rounded(control("popup").corner),
          ...resolveSurface({ layer: "popover" }).style,
          padding: 12,
          maxWidth: 300,
          gap: 10,
        }}
      >
        {card()!.diagnostics.map((diagnostic) => (
          <View style={{ gap: 6 }}>
            <Text
              style={{
                fontSize: 12,
                color: diagnostic.severity === "warning" ? colors.warning : colors.destructive,
              }}
            >
              {`${diagnostic.severity ?? "error"}: ${diagnostic.message}`}
            </Text>
            {fixesOf(diagnostic).map((fix) => (
              <Button
                variant="secondary"
                size="sm"
                style={{ alignSelf: "flex-start" }}
                onPress={() => source.set(fix.apply(source()))}
              >
                {fix.title}
              </Button>
            ))}
          </View>
        ))}
      </View>
    </Overlay>
  ) : null;
}
```

### Paste handling

```tsx
import { signal } from "nsh";

import { Editor, type EditorRef, type PasteEvent } from "@/components/ui/editor";

const editor = signal<EditorRef | null>(null);
// Paste without the trailing spaces.
const insertTrimmed = (event: PasteEvent) => editor()?.insert(event.text.replace(/[ \t]+$/gm, ""));

<Editor
  ref={(node) => editor.set(node)}
  defaultValue={source}
  language="typescript"
  pasteBehavior="report"
  onPaste={insertTrimmed}
/>;
```

### Reveal a line

```tsx
import { signal } from "nsh";

import { Button } from "@/components/ui/button";
import { Editor, type EditorRef } from "@/components/ui/editor";

const editor = signal<EditorRef | null>(null);

<Editor ref={(node) => editor.set(node)} defaultValue={source} language="typescript" />;
<Button
  onPress={() => {
    // Lines count from 0.
    editor()?.revealLineAtTop(39);
  }}
>
  Go to line 40
</Button>;
```

### Completion edits

```tsx
import { signal } from "nsh";

import { Editor, type EditorRef } from "@/components/ui/editor";

const editor = signal<EditorRef | null>(null);

<Editor
  ref={(node) => editor.set(node)}
  defaultValue="total"
  language="typescript"
  completion
  onCompletionRequest={(event) =>
    editor()?.presentCompletions(event.id, [
      {
        label: "total",
        additionalTextEdits: [
          {
            range: { start: { line: 0, column: 0 }, end: { line: 0, column: 0 } },
            text: "// sum\n",
          },
        ],
      },
    ])
  }
/>;
```

### Controlled text

```tsx
import { signal } from "nsh";

const source = signal(SAMPLE);

<Editor value={source()} onValueChange={(value) => source.set(value)} language="typescript" />;
```

## API

| Part            | Props                                                           | Description                                                     |
| --------------- | --------------------------------------------------------------- | --------------------------------------------------------------- |
| `Editor`        | every [`nsh/base` Editor](https://nsh.dev/elements/editor) prop | Themed `nsh/base` Editor on the field's well.                   |
| `EditorFindBar` | `editor`, `search`, `onSearchChange`, `result`, `onClose`       | The find bar: the query with its count, its modes, and replace. |

### Editor

<!-- api:Editor -->

| Prop            | Type                                              | Default |
| --------------- | ------------------------------------------------- | ------- |
| `onValueChange` | `(value: string, details: ChangeDetails) => void` |         |

<!-- /api -->

The rest of the props are `nsh/base`'s: `value` / `defaultValue`, `language`, `diagnostics`, folding, soft wrap, search and the editing keys. `onValueChange` replaces base's `onChange`, with `details.reason` `"none"`; pass `value` and set it back in `onValueChange`, since the app owns the file.

- `language` takes a name, an extension or a file name.
- `diagnostics` marks ranges the app reports, carried through edits until it sets new ones.
- `classes` goes over the shell's classes part by part, and `null` drops the shell's for that part.
- The font comes from `fontFamily`, `fontSize` and `lineHeight`, which the editor measures its text in, so set it there rather than with a class.
- `onHover` reports the character, the word, the word's box on the page (`pageBounds`) and the diagnostics there; `onHoverEnd` reports the pointer leaving.
- A card with buttons over the word needs keeping alive while the pointer crosses to it (`onMouseEnter` / `onMouseLeave` and a timer), or it vanishes under the pointer on the way.
- `onPaste` reports every paste (`text`, `html`, `files`, `tooLarge`, `uris`) before any text goes in. With `pasteBehavior="report"` nothing goes in, and the app inserts what it wants with the ref's `insert(…)`.
- The editor's `ref` exposes `offsetAt(point)`, the offset in the text nearest a point in the root view's coordinates (`onTextPress`'s `pagePosition`), and `revealLineAtTop(line)`, which puts a zero-based line at the top; a completion item's `additionalTextEdits` are applied in the same undo step as accepting it.

### EditorFindBar

<!-- api:EditorFindBar -->

| Prop             | Type                                           | Default |
| ---------------- | ---------------------------------------------- | ------- |
| `editor`         | `EditorRef \| null`                            |         |
| `search`         | `EditorSearch \| null`                         |         |
| `onSearchChange` | `(search: EditorSearch) => void`               |         |
| `result`         | `EditorSearchResult \| null`                   |         |
| `onClose`        | `() => void`                                   |         |
| `class`          | `string`                                       |         |
| `classList`      | `Record<string, boolean \| null \| undefined>` |         |
| `style`          | `StyleProp<ViewStyle>`                         |         |

<!-- /api -->

`editor` is the editor's `ref`; `search` is the same object the app hands the editor's `search`, `onSearchChange` sets a change back on it, and `result` is what the editor reported. Its buttons step the matches (`run("findNext")`, `run("findPrevious")`) and replace one match or all of them. The editor never sets the search itself (`EditorRef` replaces a match but does not find one), and the bar binds no keys: Escape and the keys that open it (`mod+f` in the examples) stay in the app's `keymap`; where the bar is and whether it is open are the app's.

The props' types are re-exported from this file: `EditorRef`, `EditorDecoration`, `EditorDiagnostic`, `EditorPosition`, `EditorRange`, `EditorSelection`, `EditorSearchResult`, `EditorCommand`, `EditorCompletionItem`, `PasteBehavior`, `PasteEvent`, `Point`, and the rest of the editor's value types.
