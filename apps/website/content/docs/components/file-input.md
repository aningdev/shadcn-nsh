---
title: FileInput
description: "The files an app takes and the ones it holds: picked from the system's picker or dropped on its frame, each listed in an attachment's frame."
related: [attachment]
component: true
demo: file-input
---

## Installation

```npm
npx shadcn-nsh@latest add file-input
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { FileInput } from "shadcn-nsh/file-input";
```

## Usage

```tsx
import { FileText } from "lucide";

import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputList,
  FileInputTrigger,
} from "@/components/ui/file-input";
```

```tsx
<FileInput
  accept=".pdf,image/*"
  multiple
  onValueChange={(files, details) => console.log(details.reason, files)}
>
  <FileInputTrigger />
  <FileInputDropzone />
  <FileInputList>
    {(file) => (
      <FileInputItem file={file} icon={file.type.startsWith("image/") ? FileImage : FileText} />
    )}
  </FileInputList>
</FileInput>
```

A file input holds the files picked through `FileInputTrigger`, dropped on `FileInputDropzone`, and
listed by `FileInputList` as [Attachment](/components/attachment) rows. There is no paste: `value`
can also take what a drop's `File` cannot carry, such as a link or a file named by its address.

## Composition

Use the following composition to build a `FileInput`:

```text
FileInput
├── FileInputTrigger
├── FileInputDropzone
└── FileInputList
    └── FileInputItem
        └── FileInputItemRemove
```

## Examples

### One file or several

```tsx
<FileInput accept="image/*">
  <FileInputTrigger />
  <FileInputList />
</FileInput>
```

```tsx
<FileInput accept=".pdf,image/*" multiple>
  <FileInputTrigger />
  <FileInputDropzone />
  <FileInputList />
</FileInput>
```

Without `multiple` the file input holds one file (`maxFiles` is 1) and a new pick replaces it. With
`multiple` it holds up to `maxFiles`, or as many as it is given.

### What it accepts

```tsx
<FileInput accept="image/png,image/jpeg,.pdf" maxSize={8 * 1024 * 1024}>
  <FileInputTrigger />
  <FileInputDropzone />
  <FileInputList />
</FileInput>
```

`accept` takes extensions (`.pdf`), types (`image/png`) or a family (`image/*`), comma separated: a
file is accepted when one of them matches its name's end or its type. Its filters go to the picker,
which a system may stretch, so what comes back is checked here too.

### What it refuses

```tsx
<FileInput
  accept="image/*"
  maxSize={2 * 1024 * 1024}
  onReject={(rejected) => {
    for (const entry of rejected) {
      console.log(entry.file.name, entry.reasons);
    }
  }}
>
  <FileInputTrigger />
  <FileInputList />
</FileInput>
```

`onReject` takes what stayed out and why: `fileType` when neither its extension nor its type is accepted, `fileTooLarge` when it is past `maxSize`, `tooManyFiles` when the file input already holds as many as it takes. The files it holds stay as they were.

### Dragged onto it

```tsx
<FileInput accept=".pdf" multiple>
  <FileInputTrigger />
  <FileInputDropzone />
  <FileInputList />
</FileInput>
```

The frame takes a file dragged onto it: a `File` where the platform hands one over, a `file:` URL
named by its address otherwise.

### Listed as rows

```tsx
<FileInput multiple>
  <FileInputList>
    {(file) => <FileInputItem file={file} description={aTimeAgo(file)} />}
  </FileInputList>
</FileInput>
```

`FileInputList` draws each row with `FileInputItem` unless given children; each row gets its `file`,
in the order the file input holds them, plus its own `icon` or `description`.

### Controlled

```tsx
<FileInput multiple value={files} onValueChange={(next, details) => setFiles(next)}>
  …
</FileInput>
```

`value` and `defaultValue` are the files it holds, and `onValueChange(files, details)` gives the ones it holds after a change: `details.reason` is `pick`, `drop` or `remove` (a drop reports `source` `"pointer"`; the others take it from the input modality), and `details.cancel()` withdraws the change before it happens.

## API

Every prop of [`nsh` View](https://nsh.dev/elements/view) passes through on the file input and on every part; `FileInputTrigger` takes this library's [`Button`](https://nsh.dev/elements/button) props, `FileInputItem` the attachment's, and `FileInputItemRemove` the icon button's.

| Part                  | Props                                                                                             | Description                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `FileInput`           | `value`, `defaultValue`, `onValueChange`, `accept`, `multiple`, `maxFiles`, `maxSize`, `onReject` | The files an app takes and the ones it holds.                               |
| `FileInputTrigger`    | `multiple`                                                                                        | A button that opens the system's picker, named Choose file or Choose files. |
| `FileInputDropzone`   | —                                                                                                 | A frame that takes the files dragged onto it.                               |
| `FileInputList`       | `children`                                                                                        | The files it holds, as a list of rows.                                      |
| `FileInputItem`       | `file`, `icon`, `description`                                                                     | One file in an attachment frame, with a Remove action.                      |
| `FileInputItemRemove` | —                                                                                                 | Removes the file of the row it stands in, named after it.                   |

### FileInput

<!-- api:FileInput -->

| Prop            | Type                                                                        | Default |
| --------------- | --------------------------------------------------------------------------- | ------- |
| `value`         | `FileInputFile[] \| null`                                                   |         |
| `defaultValue`  | `FileInputFile[] \| null`                                                   | `[]`    |
| `onValueChange` | `(value: FileInputFile[], details: ChangeDetails<FileInputReason>) => void` |         |
| `accept`        | `string`                                                                    |         |
| `multiple`      | `boolean`                                                                   | `false` |
| `maxFiles`      | `number`                                                                    |         |
| `maxSize`       | `number`                                                                    |         |
| `onReject`      | `(rejected: FileInputRejected[]) => void`                                   |         |
| `size`          | `FieldSize`                                                                 |         |

<!-- /api -->

- `accept` is a comma-separated list of extensions, types and families.
- `maxFiles` is how many it takes, 1 without `multiple`; `maxSize` is the largest file in bytes, and a file past it is refused by `fileTooLarge` rather than read.
- `onValueChange` receives the files it holds after a change; `details.reason` is `pick`, `drop` or `remove`.
- A file is a `FileInputFile`: `name`, `type`, `size` in bytes, `status` (`read`, or `tooLarge` for one past `maxSize`, kept by name and size only), the platform's `file` when given, and `uri` when named by its address.
- `formatFileSize(bytes)` formats a size as a file input writes it (`8 B`, `124 KB`, `1.2 MB`).

### FileInputTrigger

It opens the system's picker — `Picker.pickFiles` — filtered by `accept`, one file at a time unless `multiple`. Its label is this library's Choose file or Choose files unless it has a string child. A picker that comes back empty or is dismissed changes nothing.

### FileInputDropzone

<!-- api:FileInputDropzone -->

| Prop   | Type        | Default |
| ------ | ----------- | ------- |
| `size` | `FieldSize` |         |

<!-- /api -->

It takes the files a platform drags onto it, and hands the press on. `onFileDragEnter`, `onFileDragLeave` and `onFileDrop` given to it are called too, after its own handling, and `onFileDragOver` as the files move over it. While the file input is disabled it neither lights up nor takes them.

### FileInputList

<!-- api:FileInputList -->

| Prop       | Type                                   | Default |
| ---------- | -------------------------------------- | ------- |
| `children` | `(file: FileInputFile) => JSX.Element` |         |

<!-- /api -->

It is announced as a `list`, labelled Files unless it is told what it lists — not a row per file, since each row's name and Remove say what it is.

### FileInputItem

<!-- api:FileInputItem -->

| Prop          | Type            | Default |
| ------------- | --------------- | ------- |
| `file`        | `FileInputFile` |         |
| `icon`        | `IconSource`    |         |
| `description` | `string`        |         |

<!-- /api -->

It is an `Attachment` row with state `done`; pressing the frame does nothing, and the row carries a `FileInputItemRemove` in its actions. `description` defaults to the formatted file size and `icon` to a file glyph.

### FileInputItemRemove

It is an `IconButton` named Remove and the file's name — `Remove report.pdf` — and removes that file.
