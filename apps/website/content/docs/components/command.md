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

A palette of actions filtered as you type; for a value field, use [Combobox](/components/combobox).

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

`onSelect` reports the chosen row's `id` and `details` (`reason: "none"`).

| Part                | Props                                  | Description                                          |
| ------------------- | -------------------------------------- | ---------------------------------------------------- |
| `Command`           | `searchBarStyle`, `searchStyle`        | A search field over virtualized, filtered rows       |
| `CommandRow`        | `entry`, `icon`, `description`, `note` | A row's icon, label, `note`, shortcut keys and check |
| `CommandGroupLabel` | `group`                                | A section's heading                                  |
| `CommandEmpty`      | `label`                                | What the palette shows while nothing matches         |

### Command

<!-- api:Command -->

| Prop       | Type                                           | Default |
| ---------- | ---------------------------------------------- | ------- |
| `onSelect` | `(id: string, details: ChangeDetails) => void` |         |

<!-- /api -->

`nsh/base`'s `Command` does not accept `fadingEdgeLength` in 0.10.0, so the list has no fading-edge prop.

Items of one `group` share a heading only while adjacent; another group's item between them starts a second heading. Rows are made as they come into view and scroll inside the height `listClass` gives. `keywords` are searched too, `renderItem` draws a row, and the ref's `matchedCount()` is the number the query left. `shortcut` draws a key cap (the `kbd` key cap needs `add command`), and `checked` marks the row in effect.
