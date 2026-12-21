---
title: TextView
description: Primary-colored links and a pulsing streaming caret.
related: [image-viewer]
component: true
demo: text-view
---

## Installation

```npm
npx shadcn-nsh@latest add text-view
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { TextView } from "shadcn-nsh/text-view";
```

## Usage

```tsx
import { TextView, TextViewCaret } from "@/components/ui/text-view";
```

```tsx
<TextView markdown={doc} />

<TextView markdown={streamingDoc} streamingCaret />
```

A Markdown, HTML or block document with the library's own look: primary-colored links and bordered
tables. `classes` merges over those defaults.

## Examples

### Markdown

```tsx
<TextView markdown={"See the [guide](https://example.com).\n\n> A short note."} />
```

### Streaming

```tsx
<TextView markdown={streamingDoc} streamingCaret />

<View style={{ flexDirection: "row", alignItems: "center", height: 26 }}>
  <TextViewCaret />
</View>
```

### Copy on code blocks

````tsx
const GIT = "```sh\nnsh export --out backup.json\n```";

<TextView markdown={GIT} codeBlockActions={[{ id: "copy", label: "Copy code" }]} />;
````

### A block of your own

````tsx
const CHART_EXTENSIONS = [{ name: "chart", language: "chart" }];

function Chart(props: { source: string }) {
  const bars = props.source
    .trim()
    .split("\n")
    .map((line) => {
      const [label, raw] = line.trim().split(/\s+/);
      return { label, value: Number(raw) || 0 };
    });
  const max = Math.max(1, ...bars.map((bar) => bar.value));
  return (
    <View
      style={{
        height: 132,
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 8,
        padding: 12,
        borderWidth: 1,
        borderColor: colors.line,
        borderRadius: 12,
        backgroundColor: colors.inset,
      }}
    >
      <Each of={bars} key={(bar) => bar.label}>
        {(bar) => (
          <View style={{ flex: 1, alignItems: "center", gap: 4 }}>
            <Text style={{ fontSize: 11, color: colors.mutedForeground }}>{bar().value}</Text>
            <View
              style={{
                width: "100%",
                height: Math.max(4, Math.round((bar().value / max) * 64)),
                borderRadius: 6,
                backgroundColor: colors.primary,
              }}
            />
            <Text style={{ fontSize: 11, color: colors.mutedForeground }}>{bar().label}</Text>
          </View>
        )}
      </Each>
    </View>
  );
}

<TextView
  markdown={"```chart\nInstall 12\nBuild 34\nTest 21\nShip 8\n```"}
  extensions={CHART_EXTENSIONS}
  renderCustom={(node) => <Chart source={node.text ?? ""} />}
/>;
````

### Inline chips

```tsx
const CHIPS =
  "The install broke on T-0089 after nsh#810 and both were fixed in nsh#812 before T-0091 followed.";
const CHIP_EXTENSIONS = [
  { name: "task", pattern: "\\bT-\\d{4}\\b" },
  { name: "pr", pattern: "\\b[a-z-]+#\\d+\\b" },
];

<TextView
  markdown={CHIPS}
  extensions={CHIP_EXTENSIONS}
  styles={{ root: { fontSize: 17, lineHeight: 26 } }}
  renderCustom={(node) => (
    <View class="border-border bg-muted h-5 flex-row items-center gap-1.5 rounded-full border px-2 align-middle">
      <View
        class={
          node.name === "task"
            ? "bg-info size-1.5 rounded-full"
            : "bg-success size-1.5 rounded-full"
        }
      />
      <Text class="font-mono text-[13px] leading-4">{node.text}</Text>
    </View>
  )}
/>;
```

### Images that open

```tsx
const viewing = signal<ImageViewerImage | null>(null);

<TextView markdown={markdown} onImagePress={({ image }) => viewing.set(image)} />
<ImageViewer image={viewing()} onClose={() => viewing.set(null)} />;
```

## API

`TextView.parse`, `parseHtml`, and `plainText` are re-exported from base. Every prop of [`nsh/base` TextView](https://nsh.dev/elements/text-view) passes through; `streamingCaret` also takes `true`, the library's caret — a primary block a line high, still under reduced motion — and an element is drawn as given.

| Part                                       | Props                                                       | Description                                                                                                                      |
| ------------------------------------------ | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `TextView`                                 | every `nsh/base` TextView prop; `classes`, `streamingCaret` | A Markdown, HTML or block document; `classes` merges over the view's own defaults                                                |
| `TextView.parse`, `parseHtml`, `plainText` | base's parsers                                              | A document, parsed ahead of drawing                                                                                              |
| `TextViewCaret`                            | every `nsh` View prop                                       | The streaming caret, a primary block a line high that pulses; `streamingCaret` draws it, or place it alone before the first word |

`selectable` is the base view's own: `true` makes the whole document one selection. A view's root
carries the library's selection tint (`selection:bg-primary/25`), the same tint an editor's selection
and a field's use, so a passage copied out of a document looks the same wherever it was taken.

### TextView

<!-- api:TextView -->

| Prop             | Type          | Default |
| ---------------- | ------------- | ------- |
| `streamingCaret` | `JSX.Element` |         |

<!-- /api -->

An extension claims a shape by `language`, `pattern`, `tag` or `container`, and `renderCustom`
receives the node with `node.text` its source; it runs for every custom node, so branch on
`node.name` when the app claims more than one shape. `codeBlockActions` draws ghost buttons over
each code block's top-right corner — shown while a pointer hovers the block on a desktop, always on
a touch screen; `copy` copies the code and shows a check for a moment, its screen-reader name the
action's `label`, while other ids take an icon from `renderCodeBlockAction` and arrive at
`onCodeBlockAction`. Keep an inline chip's `verticalAlign` at `middle` and its height under the line
height so the paragraph keeps its spacing, with `styles.root.lineHeight` giving the chip its room.
`onImagePress` reports `{ image }` with its `src` and `alt` — the shape
[`ImageViewer`](/components/image-viewer) takes — and a press on an image inside a link reports
the link instead.
