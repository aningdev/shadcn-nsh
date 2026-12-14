---
title: Attachment
description: "A file, a picture or a link carried by a message: its media, its name, how it is doing, and what can be done to it."
component: true
demo: attachment
---

## Installation

```npm
npx shadcn-nsh@latest add attachment
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Attachment } from "shadcn-nsh/attachment";
```

## Usage

```tsx
import { FileText } from "lucide";

import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
```

```tsx
<Attachment state="done">
  <AttachmentMedia icon={FileText} />
  <AttachmentContent>
    <AttachmentTitle>build.log</AttachmentTitle>
    <AttachmentDescription>124 KB · 2 min ago</AttachmentDescription>
  </AttachmentContent>
</Attachment>
```

An attachment carries one file beside or under a [Message](/docs/components/message): its media, its name, how it is doing, and what can be done to it. Several files from one turn are an `AttachmentGroup`.

## Composition

Use the following composition to build an `Attachment`:

```text
Attachment
├── AttachmentMedia
├── AttachmentContent
│   ├── AttachmentTitle
│   └── AttachmentDescription
├── AttachmentActions
│   └── AttachmentAction
└── AttachmentTrigger
```

## Examples

### Size

```tsx
<Attachment size="default">
  <AttachmentMedia icon={FileText} />
  <AttachmentContent>
    <AttachmentTitle>changelog.md</AttachmentTitle>
    <AttachmentDescription>8 KB</AttachmentDescription>
  </AttachmentContent>
</Attachment>
```

```tsx
<Attachment size="sm">
  <AttachmentMedia icon={FileText} />
  <AttachmentContent>
    <AttachmentTitle>changelog.md</AttachmentTitle>
    <AttachmentDescription>8 KB</AttachmentDescription>
  </AttachmentContent>
</Attachment>
```

```tsx
<Attachment size="xs">
  <AttachmentMedia icon={FileText} />
  <AttachmentContent>
    <AttachmentTitle>changelog.md</AttachmentTitle>
    <AttachmentDescription>8 KB</AttachmentDescription>
  </AttachmentContent>
</Attachment>
```

### States

```tsx
<Attachment state="idle">
  <AttachmentMedia icon={FileText} />
  <AttachmentContent>
    <AttachmentTitle>notes.md</AttachmentTitle>
    <AttachmentDescription>Waiting to send</AttachmentDescription>
  </AttachmentContent>
</Attachment>
```

```tsx
<Attachment progress={0.42} state="uploading">
  <AttachmentMedia icon={FileArchive} />
  <AttachmentContent>
    <AttachmentTitle>registry.zip</AttachmentTitle>
    <AttachmentDescription>Uploading · 42%</AttachmentDescription>
  </AttachmentContent>
</Attachment>
```

```tsx
<Attachment state="error">
  <AttachmentMedia icon={FileText} />
  <AttachmentContent>
    <AttachmentTitle>build.log</AttachmentTitle>
    <AttachmentDescription>Upload failed</AttachmentDescription>
  </AttachmentContent>
  <AttachmentActions>
    <AttachmentAction accessibilityLabel="Retry" onPress={retry}>
      Retry
    </AttachmentAction>
  </AttachmentActions>
</Attachment>
```

### Pictures

```tsx
<AttachmentGroup>
  <Attachment orientation="vertical">
    <AttachmentMedia>
      <Image source={cover} style={{ width: "100%", height: "100%" }} />
    </AttachmentMedia>
    <AttachmentContent>
      <AttachmentTitle>dark mode.png</AttachmentTitle>
      <AttachmentDescription>PNG · 840 KB</AttachmentDescription>
    </AttachmentContent>
    <AttachmentActions>
      <IconButton variant="ghost" size="sm" accessibilityLabel="Remove dark mode.png" icon={X} />
    </AttachmentActions>
  </Attachment>
</AttachmentGroup>
```

### Actions

```tsx
<AttachmentActions>
  <AttachmentAction accessibilityLabel="Retry" onPress={retry}>
    Retry
  </AttachmentAction>
  <IconButton variant="ghost" size="sm" accessibilityLabel="Remove" onPress={remove} icon={X} />
</AttachmentActions>
```

### A frame that opens

```tsx
<Attachment>
  <AttachmentMedia icon={FileText} />
  <AttachmentContent>
    <AttachmentTitle>README.md</AttachmentTitle>
    <AttachmentDescription>Open the file</AttachmentDescription>
  </AttachmentContent>
  <AttachmentActions>
    <IconButton variant="ghost" size="sm" accessibilityLabel="Retry" onPress={retry} icon={X} />
  </AttachmentActions>
  <AttachmentTrigger accessibilityLabel="Open README.md" onPress={open} />
</Attachment>
```

### Group

```tsx
<AttachmentGroup>
  <Attachment>…</Attachment>
  <Attachment>…</Attachment>
</AttachmentGroup>
```

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on every part; `AttachmentAction` takes this library's [`Button`](https://nsh.dev/elements/button) props, `AttachmentTitle` and `AttachmentDescription` the text's.

| Part                    | Props                                      | Description                                                                            |
| ----------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------- |
| `Attachment`            | `state`, `size`, `orientation`, `progress` | The frame that carries one file, in the card's fill, as wide as it holds.              |
| `AttachmentGroup`       | —                                          | A row 12 points apart that scrolls sideways when the files do not fit.                 |
| `AttachmentMedia`       | `icon`                                     | The file's glyph or its picture, in a square of the muted fill.                        |
| `AttachmentContent`     | —                                          | The text beside the media, a column that takes the room left.                          |
| `AttachmentTitle`       | —                                          | The file's name, one line, truncated.                                                  |
| `AttachmentDescription` | —                                          | How the file is doing, one line, in the muted ink (the danger tone on a failure).      |
| `AttachmentActions`     | —                                          | What can be done to it: beside the text, or in the corner of a vertical attachment.    |
| `AttachmentTrigger`     | `accessibilityLabel`, `onPress`            | A pressable over the whole frame: press it to open the file.                           |
| `AttachmentAction`      | —                                          | An action on the file, this library's `Button` with `variant="ghost"` and `size="sm"`. |

### Attachment

<!-- api:Attachment -->

| Prop          | Type                                                         | Default        |
| ------------- | ------------------------------------------------------------ | -------------- |
| `state`       | `"idle" \| "uploading" \| "processing" \| "error" \| "done"` | `"done"`       |
| `size`        | `"default" \| "sm" \| "xs"`                                  | `"default"`    |
| `orientation` | `"horizontal" \| "vertical"`                                 | `"horizontal"` |
| `progress`    | `number`                                                     |                |

<!-- /api -->

`state` says how the file is doing: `idle` draws its edge dashed; `uploading` and `processing` pulse the name of a file and fade its media until it is done; `error` draws the edge and the description in the danger tone. `progress` is how much of the file has gone, from 0 to 1: it is drawn as a wash rising up the frame, and a screen reader hears it as a percentage. `size` is `default`, with a 40-point media, `sm` with 32, `xs` with 28 in a chip's corners; the frame is at least 160 points wide at `default`. `orientation="vertical"` puts the media above the text in a 120-point tile, with the actions in its corner.

### AttachmentMedia

<!-- api:AttachmentMedia -->

| Prop   | Type         | Default |
| ------ | ------------ | ------- |
| `icon` | `IconSource` |         |

<!-- /api -->

It takes the file's glyph as `icon`, drawn at the size the frame sets — 16 points in a `default` or an `sm` frame, 14 in an `xs` one, 24 in a standing one — in the muted ink, as a spinner while the file uploads; or the picture itself as its children, which fades until the file is `done` or `idle`. The frame always pads as if it holds text, so a media on its own sits in that padding.

### AttachmentTitle

<!-- api:AttachmentTitle -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `children` | `string` |         |

<!-- /api -->

### AttachmentDescription

<!-- api:AttachmentDescription -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `children` | `string` |         |

<!-- /api -->

A title and a description each take a string and keep to one line, truncated.

### AttachmentActions

`AttachmentActions` holds what can be done to the file, beside the text or in the corner of a vertical tile. There is no `onRemove`: a Remove is an `IconButton` among the actions, and a labelled one such as Retry is an `AttachmentAction`.

### AttachmentTrigger

<!-- api:AttachmentTrigger -->

| Prop                 | Type                                | Default |
| -------------------- | ----------------------------------- | ------- |
| `accessibilityLabel` | `string`                            |         |
| `onPress`            | `NonNullable<ViewProps["onPress"]>` |         |

<!-- /api -->

It is a pressable over the whole frame, above the media and below the actions, so pressing the file opens it. It is announced as a `button` named by `accessibilityLabel`, with the theme's hover wash and focus ring; there is no `asChild`.

### AttachmentGroup

It is a row 12 points apart that scrolls sideways when the files do not fit, with no snapping and no scrollbar.
