---
title: Terminal
description: A program's output on the theme's field surface, the keys typed back to it.
component: true
demo: terminal
---

## Installation

```npm
npx shadcn-nsh@latest add terminal
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Terminal } from "shadcn-nsh/terminal";
```

## Usage

```tsx
import { Terminal, type TerminalRef } from "@/components/ui/terminal";
```

```tsx
let term: TerminalRef | undefined;

<Terminal
  ref={(r) => (term = r)}
  accessibilityLabel="Shell"
  onData={({ data }) => program.write(data)}
  onResize={({ cols, rows }) => program.resize(cols, rows)}
/>;
```

The terminal starts nothing: `term.write(bytes)` shows what the program printed, `onData` carries what the user typed or pasted, and `onResize` reports the size in cells.

## Examples

### Variant

```tsx
<Terminal ref={(r) => (term = r)} accessibilityLabel="Shell" style={{ height: 320 }} />
```

```tsx
<View class="bg-background flex-1">
  <Terminal variant="ghost" ref={(r) => (term = r)} accessibilityLabel="Shell" class="flex-1" />
</View>
```

## API

Every prop of [`nsh/base` Terminal](https://nsh.dev/elements/terminal) passes through, and so does its ref (`TerminalRef`), where `reset()` clears the screen and the scrollback, `text()` gives every line, and `focus()` takes the keyboard; `class`, `style` and `cursorStyle` adjust the rest, but an app's `cursorClass` does not replace the cursor.

| Part       | Props                                                                                                      | Description                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `Terminal` | `variant`, and every `nsh/base` Terminal prop (`onData`, `onResize`, `style`, …); the ref is `TerminalRef` | A program's output; `variant="ghost"` draws no surface at all |

### Terminal

<!-- api:Terminal -->

| Prop      | Type                   | Default     |
| --------- | ---------------------- | ----------- |
| `variant` | `"default" \| "ghost"` | `"default"` |

<!-- /api -->

`default` pads 12 by 10 points (14 by 12 on a touch screen); `ghost` draws no padding, for an app whose window is the terminal.

`nsh/base` keeps the emulator, the scrollback and the keys, and what a program colors comes from its
own escape sequences. The 16 ANSI colours are NSH's fixed palette.
