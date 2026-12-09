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
  attachmentGlyph,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Icon } from "@/lib/ui/icons";
import { colors } from "@/lib/ui/theme";
```

The examples draw icons with `Icon` from `lib/ui/icons`; see [Icons](../icons) for adding it and picking a size and color.

```tsx
<Attachment state="done">
  <AttachmentMedia>
    <Icon
      icon={FileText}
      size={attachmentGlyph("default", "horizontal")}
      tint={colors.mutedForeground}
    />
  </AttachmentMedia>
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
  <AttachmentMedia>
    <Icon icon={FileText} size={attachmentGlyph("default", "horizontal")} tint={ui().muted} />
  </AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>changelog.md</AttachmentTitle>
    <AttachmentDescription>8 KB</AttachmentDescription>
  </AttachmentContent>
</Attachment>
```

```tsx
<Attachment size="sm">
  <AttachmentMedia>
    <Icon icon={FileText} size={attachmentGlyph("sm", "horizontal")} tint={ui().muted} />
  </AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>changelog.md</AttachmentTitle>
    <AttachmentDescription>8 KB</AttachmentDescription>
  </AttachmentContent>
</Attachment>
```

```tsx
<Attachment size="xs">
  <AttachmentMedia>
    <Icon icon={FileText} size={attachmentGlyph("xs", "horizontal")} tint={ui().muted} />
  </AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>changelog.md</AttachmentTitle>
    <AttachmentDescription>8 KB</AttachmentDescription>
  </AttachmentContent>
</Attachment>
```

### States

```tsx
<Attachment state="idle">
  <AttachmentMedia>
    <Icon icon={FileText} size={attachmentGlyph("default", "horizontal")} tint={ui().muted} />
  </AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>notes.md</AttachmentTitle>
    <AttachmentDescription>Waiting to send</AttachmentDescription>
  </AttachmentContent>
</Attachment>
```

```tsx
<Attachment state="uploading">
  <AttachmentMedia>
    <Spinner diameter={attachmentGlyph("default", "horizontal")} tint={ui().muted} />
  </AttachmentMedia>
  <AttachmentContent>
    <AttachmentTitle>registry.zip</AttachmentTitle>
    <AttachmentDescription>Uploading · 42%</AttachmentDescription>
  </AttachmentContent>
</Attachment>
```

```tsx
<Attachment state="error">
  <AttachmentMedia>
    <Icon icon={FileText} size={attachmentGlyph("default", "horizontal")} tint={ui().danger} />
  </AttachmentMedia>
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
    <AttachmentMedia variant="image">
      <Icon icon={FileImage} size={attachmentGlyph("default", "vertical")} tint={ui().muted} />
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
  <AttachmentMedia>
    <Icon icon={FileText} size={attachmentGlyph("default", "horizontal")} tint={ui().muted} />
  </AttachmentMedia>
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

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on every part; `AttachmentAction` takes this library's [`Button`](https://nsh.dev/elements/button) props, `AttachmentTitle` and `AttachmentDescription` the text's. `attachmentGlyph(size, orientation)` is exported for a glyph the app draws itself.

| Part                    | Props                          | Description                                                                            |
| ----------------------- | ------------------------------ | -------------------------------------------------------------------------------------- |
| `Attachment`            | `state`, `size`, `orientation` | The frame that carries one file, in the card's fill, as wide as it holds.              |
| `AttachmentGroup`       | —                              | A row 12 points apart that scrolls sideways when the files do not fit.                 |
| `AttachmentMedia`       | `variant`                      | The file's icon or picture, a square of the muted fill.                                |
| `AttachmentContent`     | —                              | The text beside the media, a column that takes the room left.                          |
| `AttachmentTitle`       | —                              | The file's name, one line, truncated.                                                  |
| `AttachmentDescription` | —                              | How the file is doing, one line, in the muted ink (the danger tone on a failure).      |
| `AttachmentActions`     | —                              | What can be done to it: beside the text, or in the corner of a vertical attachment.    |
| `AttachmentTrigger`     | —                              | A pressable over the whole frame: press it to open the file.                           |
| `AttachmentAction`      | —                              | An action on the file, this library's `Button` with `variant="ghost"` and `size="sm"`. |

### Attachment

<!-- api:Attachment -->

| Prop          | Type                                                         | Default        |
| ------------- | ------------------------------------------------------------ | -------------- |
| `state`       | `"idle" \| "uploading" \| "processing" \| "error" \| "done"` | `"done"`       |
| `size`        | `"default" \| "sm" \| "xs"`                                  | `"default"`    |
| `orientation` | `"horizontal" \| "vertical"`                                 | `"horizontal"` |

<!-- /api -->

`state` says how the file is doing: `idle` draws its edge dashed, and `error` puts the frame, the media and the description in the danger tone. `size` is `default`, with a 40-point media, `sm` with 32, `xs` with 28 in a chip's corners; the frame is at least 160 points wide at `default`. `orientation="vertical"` puts the media above the text in a 120-point tile, with the actions in its corner.

### AttachmentMedia

<!-- api:AttachmentMedia -->

| Prop      | Type                | Default  |
| --------- | ------------------- | -------- |
| `variant` | `"icon" \| "image"` | `"icon"` |

<!-- /api -->

Give it `variant="image"` for a picture, which fades until the attachment is `done` or `idle`. The frame always pads as if it holds text, so a media on its own sits in that padding.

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

It is a pressable over the whole frame, above the media and below the actions, so pressing the file opens it. It is announced as a `button` named by `accessibilityLabel`, with the theme's hover wash and focus ring; there is no `asChild`.

### AttachmentGroup

It is a row 12 points apart that scrolls sideways when the files do not fit, with no snapping and no scrollbar.
