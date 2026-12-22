---
title: Command
description: A search palette with sectioned, virtualized rows.
related: [select, combobox, listbox, menu]
component: true
demo: command
---

## Installation

```npm
npx shadcn-nsh@latest add command
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Command } from "shadcn-nsh/command";
```

## Usage

```tsx
import { Command } from "@/components/ui/command";
```

```tsx
<Command items={items} onSelect={(id) => {}} />
```

A palette of actions, in sections, filtered as you type. Use it for commands; to pick a value for a
field, use [Combobox](/components/combobox).

## Examples

### Groups

```tsx
const items: CommandItem[] = [
  { id: "new", label: "New File", group: "File", shortcut: "mod+n" },
  { id: "open", label: "Open File", group: "File", disabled: true },
  { id: "settings", label: "Settings", group: "View", shortcut: "mod+comma" },
];

<Command items={items} onSelect={(id) => run(id)} />;
```

### Shortcut and check

```tsx
const items: CommandItem[] = [
  { id: "theme", label: "Toggle Theme", group: "View", checked: true },
  { id: "settings", label: "Settings", group: "View", shortcut: "mod+comma" },
];
```

### Search

```tsx
<Command
  items={items}
  accessibilityLabel="Commands"
  searchAccessibilityLabel="Search commands"
  onSelect={(id) => run(id)}
/>
```

### A long list

```tsx
const EXTENSIONS = ["rs", "tsx", "md", "json", "png"] as const;

const FILES: CommandItem[] = Array.from({ length: 5000 }, (_, index) => {
  const extension = EXTENSIONS[index % EXTENSIONS.length];
  const folder = `module-${String(Math.floor(index / 100) + 1).padStart(2, "0")}`;
  return {
    id: `file-${index}`,
    label: `${folder}/file-${index + 1}.${extension}`,
    group: folder,
    keywords: [extension],
  };
});

const files = signal(FILES.length);
let palette: CommandRef | undefined;

<Command
  ref={(ref) => (palette = ref)}
  items={FILES}
  listClass="h-60"
  placeholder="Search files by name or extension…"
  searchAccessibilityLabel="Search files"
  empty={<CommandEmpty label="No file matches" />}
  onQueryChange={() => void palette?.matchedCount().then((count) => files.set(count))}
  renderItem={(entry) => <CommandRow entry={entry} icon={iconFor(entry.label)} />}
/>

<Text class="text-muted-foreground" style={{ fontSize: 12 }}>
  {`${files()} of ${FILES.length} files, 50 folders`}
</Text>
```

## API

`CommandRow`, `CommandGroupLabel` and `CommandEmpty` are the parts it draws by default. Every prop of
[`nsh/base` Command](https://nsh.dev/elements/command) passes through except `onSelect`, which
reports the chosen row's `id` and `details` (`reason: "none"`: `nsh/base` carries no reason for a
choice). The palette wears the overlay's body — its fill, edge, corner and material — with no
elevation of its own, so inline on a page it casts no shadow and the dialog or popover that floats it
draws the shadow.

| Part                | Props                                  | Description                                                                                                                                                                      |
| ------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Command`           | —                                      | A command palette: a search field over virtualized, natively filtered rows, however many there are. `searchBarStyle` and `searchStyle` still pass through, over the shell's row. |
| `CommandRow`        | `entry`, `icon`, `description`, `note` | A row's content: the icon, the label, a `note` at the end, the shortcut's keys and a check for the item in effect.                                                               |
| `CommandGroupLabel` | `group`                                | A section's heading: small capitals in the muted text color.                                                                                                                     |
| `CommandEmpty`      | `label`                                | What the palette shows while nothing matches.                                                                                                                                    |

### Command

<!-- api:Command -->

| Prop       | Type                                           | Default |
| ---------- | ---------------------------------------------- | ------- |
| `onSelect` | `(id: string, details: ChangeDetails) => void` |         |

<!-- /api -->

The list is owned by `nsh/base`'s `Command`, which does not accept `fadingEdgeLength` in 0.10.0, so the command list has no fading-edge prop.

Items of one `group` share a heading only while they are adjacent: another group's item between
them starts a second heading. `shortcut` is drawn as keys in the library's `kbd` key cap — `add
command` installs it — with a pointer only, and `checked` marks the row in effect, while `disabled`
dims a row. Rows are made as they come into view and scroll inside the height `listClass` gives,
`keywords` are searched too (an extension there finds every file of that kind), `renderItem` draws a
row and the ref's `matchedCount()` is what the query left — read it rather than counting the query
yourself. The shell sets the search bar's row and the field's text and placeholder color inline, the
placeholder in the muted foreground even when `searchable` turns the bar on after the palette was
made, and `searchBarStyle` and `searchStyle` come after that, which keeps an icon in `searchPrefix`
beside the field.
