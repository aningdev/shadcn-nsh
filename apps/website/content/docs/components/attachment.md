---
title: Attachment
description: "A file, a picture or a link carried by a message: its media, its name, how it is doing, and what can be done to it."
related: [message]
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

Several files from one turn are an `AttachmentGroup`.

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
<Attachment size="md">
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
<Attachment size="lg">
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

`AttachmentAction` takes this library's `Button` props, `AttachmentTitle` and `AttachmentDescription` the text's.

| Part                    | Props                                      | Description                                            |
| ----------------------- | ------------------------------------------ | ------------------------------------------------------ |
| `Attachment`            | `state`, `size`, `orientation`, `progress` | The frame that carries one file.                       |
| `AttachmentGroup`       | —                                          | A row that scrolls sideways when the files do not fit. |
| `AttachmentMedia`       | `icon`                                     | The file's glyph or picture.                           |
| `AttachmentContent`     | —                                          | The text beside the media.                             |
| `AttachmentTitle`       | —                                          | The file's name, one line, truncated.                  |
| `AttachmentDescription` | —                                          | How the file is doing, one line, truncated.            |
| `AttachmentActions`     | —                                          | What can be done to it.                                |
| `AttachmentTrigger`     | `accessibilityLabel`, `onPress`            | A pressable over the whole frame; opens the file.      |
| `AttachmentAction`      | —                                          | An action on the file.                                 |

### Attachment

<!-- api:Attachment -->

| Prop          | Type                                                         | Default        |
| ------------- | ------------------------------------------------------------ | -------------- |
| `state`       | `"idle" \| "uploading" \| "processing" \| "error" \| "done"` | `"done"`       |
| `size`        | `"sm" \| "md" \| "lg"`                                       | `"md"`         |
| `orientation` | `"horizontal" \| "vertical"`                                 | `"horizontal"` |
| `progress`    | `number`                                                     |                |

<!-- /api -->

`progress` is from 0 to 1 and is heard as a percentage by a screen reader. `size` uses a 32, 40 or 48 point media; `orientation="vertical"` puts the media above the text.

### AttachmentMedia

<!-- api:AttachmentMedia -->

| Prop   | Type         | Default |
| ------ | ------------ | ------- |
| `icon` | `IconSource` |         |

<!-- /api -->

`icon` is the file's glyph (a spinner while the file uploads); children are the picture itself.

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

There is no `onRemove`: a Remove is an `IconButton` among the actions, and a labelled one such as Retry is an `AttachmentAction`.

### AttachmentTrigger

<!-- api:AttachmentTrigger -->

| Prop                 | Type                                | Default |
| -------------------- | ----------------------------------- | ------- |
| `accessibilityLabel` | `string`                            |         |
| `onPress`            | `NonNullable<ViewProps["onPress"]>` |         |

<!-- /api -->

It is a pressable over the frame, announced as a `button` named by `accessibilityLabel`; there is no `asChild`.

### AttachmentGroup

It scrolls sideways when the files do not fit, with no snapping and no scrollbar.
