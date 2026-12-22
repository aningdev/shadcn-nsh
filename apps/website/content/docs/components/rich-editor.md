---
title: Rich Editor
description: Rich document typography and its session API, on nsh/base's RichEditor.
component: true
demo: rich-editor
---

## Installation

```npm
npx shadcn-nsh@latest add rich-editor
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { RichEditor } from "shadcn-nsh/rich-editor";
```

## Usage

```tsx
import { createRichEditor, RichEditor, StarterKit } from "@/components/ui/rich-editor";
```

```tsx
const session = createRichEditor({ extensions: [StarterKit], content: doc, format: "markdown" });

<RichEditor editor={session} style={{ height: 240 }} />;
```

A rich document editor: `nsh/base`'s editor with this library's document typography, plus the
toolbar, bubble menu and node views the app builds around it. The file re-exports the session API
beside the view, so an app imports the editor once. `classes` merges into the document chrome part
by part: a part left out keeps the look's, `null` drops it, and `nodes` and `marks` merge name by
name.

## Examples

### Rich document

```tsx
const session = createRichEditor({ extensions: [StarterKit], content: doc, format: "markdown" });

<RichEditor editor={session} accessibilityLabel="Notes" style={{ height: 180 }} />;
```

### A formatting toolbar

```tsx
import {
  command,
  type RichCommand,
  type RichEditorSession,
  undo,
  redo,
} from "@/components/ui/rich-editor";

function bar(session: RichEditorSession, revision: () => number) {
  const on = (name: string, attrs?: Record<string, unknown>) => (
    revision(),
    session.isActive(name, attrs)
  );
  const can = (cmd: RichCommand) => (revision(), session.can(cmd));
  const run = (cmd: RichCommand) => {
    session.run(cmd);
    session.focus();
  };
  return { on, can, run };
}

<Toolbar accessibilityLabel="Formatting" style={{ flexWrap: "wrap", alignSelf: "flex-start" }}>
  <ToolbarGroup accessibilityLabel="Block">
    <Toggle
      pressed={on("heading", { level: 2 })}
      onPressedChange={() => run(command("toggleHeading", { level: 2 }))}
    >
      H2
    </Toggle>
  </ToolbarGroup>
  <ToolbarSeparator />
  <ToolbarGroup accessibilityLabel="Marks">
    <Toggle
      disabled={!can(command("toggleBold"))}
      pressed={on("bold")}
      onPressedChange={() => run(command("toggleBold"))}
    >
      Bold
    </Toggle>
  </ToolbarGroup>
  <ToolbarSeparator />
  <Button
    variant="ghost"
    accessibilityLabel="Undo"
    disabled={!can(undo())}
    onPress={() => run(undo())}
  >
    Undo
  </Button>
</Toolbar>;
```

### A link bubble

```tsx
const session = createRichEditor({ extensions: [StarterKit], content: doc, format: "markdown" });
const inLink = () => (revision(), session.isActive("link"));
const address = () => {
  revision();
  const href = (session.getAttributes("link") as { href?: unknown } | null)?.href;
  return typeof href === "string" ? href : "";
};

<RichEditor
  editor={session}
  accessibilityLabel="Reading list"
  bubbleMenu={
    inLink() ? (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 2,
          padding: 12,
          ...rounded(control("popup").corner),
          ...resolveSurface({ layer: "popover" }).style,
        }}
      >
        <Text style={{ fontSize: 13, color: colors.info }} numberOfLines={1}>
          {address()}
        </Text>
        <IconButton accessibilityLabel="Edit link" size="sm" onPress={() => draft.set(address())}>
          <Icon icon={Pencil} {...iconButtonGlyph({ size: "sm" })} />
        </IconButton>
        <IconButton
          accessibilityLabel="Open link"
          size="sm"
          onPress={() => void openUrl(address())}
        >
          <Icon icon={ExternalLink} {...iconButtonGlyph({ size: "sm" })} />
        </IconButton>
        <IconButton
          accessibilityLabel="Remove link"
          size="sm"
          onPress={() => session.run(chain([extendMarkRange("link"), command("unsetLink")]))}
        >
          <Icon icon={Unlink} {...iconButtonGlyph({ size: "sm" })} />
        </IconButton>
      </View>
    ) : undefined
  }
/>;
```

### A node in the text

```tsx
const mention = (name: string): RichNodeJSON => ({ type: "mention", attrs: { name } });

function MentionChip(props: RichNodeViewProps) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 5,
        borderRadius: 5,
        backgroundColor: colors.primary,
        borderWidth: 1,
        borderColor: props.selected ? colors.primaryForeground : "transparent",
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: "600", color: colors.primaryForeground }}>@</Text>
      <Text style={{ fontSize: 13, color: colors.primaryForeground }}>
        {String(props.node.attrs.name ?? "")}
      </Text>
    </View>
  );
}

const Mention = defineExtension({
  name: "mention",
  node: { group: "inline", inline: true, atom: true, attrs: { name: { default: "" } } },
  addNodeView: () => MentionChip,
});

const session = createRichEditor({
  extensions: [StarterKit, Mention],
  doc: {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          { type: "text", text: "Ask " },
          mention("Runtime"),
          { type: "text", text: " about the engine." },
        ],
      },
    ],
  },
});

const classes = { nodes: { mention: "align-middle" } };

<RichEditor editor={session} accessibilityLabel="Chat" classes={classes} />;
```

## API

Every prop of [`nsh/base` RichEditor](https://nsh.dev/elements/rich-editor) but `editable` passes
through; `readOnly` is that prop under the standard's name. `bubbleMenu` is filled by the app, which
decides when it shows — run `extendMarkRange("link")` before `setLink` or `unsetLink`, and close a
link field a turn later (`setTimeout(…, 0)`) before `focus()`, or the Return that submitted it lands
in the document. A toolbar reads `isActive` and `can` behind `revision()`: a control whose command
cannot run where the caret stands stays `disabled`, and a press runs the command and then `focus()`,
or the document loses the caret to the button. `command("<name>", args)` runs any Tiptap command by
name; the named builders are the common ones, not the whole set. The list indents are
`command("sinkListItem", { name: "listItem" })` and `command("liftListItem", { name: "listItem" })`.
`addNodeView` draws one component per node of its type, with `RichNodeViewProps` (`node`,
`selected`, `updateAttributes`, `deleteNode`), and `selected` says a node selection holds the node.

| Part                                                                        | Props                                                                                                 | Description                               |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `RichEditor`                                                                | every `nsh/base` RichEditor prop but `editable`, and `classes` over the document chrome, part by part | Themed `nsh/base` RichEditor              |
| `RichEditorProps`                                                           | —                                                                                                     | `nsh/base`'s `RichEditorProps`, unchanged |
| `createRichEditor`, `defineSchema`                                          | `nsh/base`'s                                                                                          | The session the view shows                |
| `StarterKit`, `TableKit`                                                    | —                                                                                                     | The extensions a session starts from      |
| `chain`, `command`, `undo`, `redo`, `extendMarkRange`, `insertContent`      | `nsh/base`'s                                                                                          | The Tiptap commands a toolbar runs        |
| `defineExtension`, `richExtension`, `RichEditorPlugin`                      | `nsh/base`'s                                                                                          | An extension or plugin of the app's       |
| `RichEditorSession`, `RichCommand`, `RichNodeViewProps`, `RichEditorRef`, … | —                                                                                                     | `nsh/base`'s types, re-exported           |

### RichEditor

<!-- api:RichEditor -->

| Prop       | Type      | Default |
| ---------- | --------- | ------- |
| `readOnly` | `boolean` |         |

<!-- /api -->

`readOnly` keeps the document's chrome and its scrolling; leave it out to write again.
