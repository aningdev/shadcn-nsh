---
title: Toolbar
description: An inset track of tools, with groups and hairline separators.
component: true
demo: toolbar
---

## Installation

```npm
npx shadcn-nsh@latest add toolbar
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Toolbar } from "shadcn-nsh/toolbar";
```

## Usage

```tsx
import { Toolbar, ToolbarGroup, ToolbarSeparator } from "@/components/ui/toolbar";
```

```tsx
<Toolbar accessibilityLabel="Formatting">
  <ToolbarGroup>
    <Toggle pressed={bold()}>B</Toggle>
  </ToolbarGroup>
  <ToolbarSeparator />
  <ToolbarGroup>
    <Toggle pressed={align() === "left"}>L</Toggle>
  </ToolbarGroup>
</Toolbar>
```

A toolbar holds a row of related tools, with groups, hairlines and folding; a
[ToggleGroup](/docs/components/toggle) is one run of toggles without them. `toolbarTrack` and
`toolbarRule` (`@/lib/ui/surface`) draw the track and the hairline for a bar you build yourself.

## Composition

Use the following composition to build a `Toolbar`:

```text
Toolbar
├── ToolbarGroup
│   └── ToolbarButton
├── ToolbarButton
├── ToolbarSeparator
└── ToolbarOverflow
```

## Examples

### Disabled

```tsx
<Toolbar accessibilityLabel="Formatting" disabled>
  <ToolbarGroup>
    <Toggle pressed={bold()}>B</Toggle>
    <Toggle pressed={italic()}>I</Toggle>
  </ToolbarGroup>
  <ToolbarSeparator />
  <Button variant="ghost">Undo</Button>
</Toolbar>
```

### Vertical

```tsx
<Toolbar axis="vertical" accessibilityLabel="Tools">
  <Toggle pressed={tool() === "pen"}>✎</Toggle>
</Toolbar>
```

### The look alone

```tsx
import { Toolbar, ToolbarSeparator, toolbarRule } from "@/components/ui/toolbar";
import { toolbarTrack } from "@/lib/ui/surface";

<Toolbar style={toolbarTrack()}>
  <ToolbarSeparator style={toolbarRule()} />
</Toolbar>;
```

### A formatting bar

```tsx
const doc = signal({ marks: ["bold"], align: "left", block: "Paragraph" });
const past = signal([]);
const future = signal([]);
const commit = (next, what) => {
  past.set([...past(), doc()].slice(-20));
  future.set([]);
  doc.set({ ...doc(), ...next });
};

<Toolbar accessibilityLabel="Formatting" style={toolbarTrack()}>
  <ToolbarGroup accessibilityLabel="History">
    <Button
      variant="ghost"
      icon={Undo2}
      accessibilityLabel="Undo"
      disabled={past().length === 0}
      onPress={undo}
    />
    <Button
      variant="ghost"
      icon={Redo2}
      accessibilityLabel="Redo"
      disabled={future().length === 0}
      onPress={redo}
    />
  </ToolbarGroup>
  <ToolbarSeparator style={toolbarRule()} />
  <Menu>
    <MenuTrigger>
      <Button variant="ghost" expanded={open()} accessibilityLabel={`Block: ${doc().block}`}>
        <Text>{doc().block}</Text>
        <Text>▾</Text>
      </Button>
    </MenuTrigger>
    <MenuContent>
      {BLOCKS.map((block) => (
        <MenuRadioItem checked={doc().block === block} onSelect={() => commit({ block })}>
          {block}
        </MenuRadioItem>
      ))}
    </MenuContent>
  </Menu>
  <ToolbarSeparator style={toolbarRule()} />
  <ToggleGroup inset={false}>
    {MARKS.map((mark) => (
      <Toggle
        pressed={doc().marks.includes(mark)}
        accessibilityLabel={mark}
        onPressedChange={(pressed) => commit({ marks: withMark(mark, pressed) })}
      >
        {mark}
      </Toggle>
    ))}
  </ToggleGroup>
  <ToolbarSeparator style={toolbarRule()} />
  <ToolbarGroup accessibilityLabel="Alignment" style={{ gap: 2 }}>
    {ALIGNS.map((align) => (
      <Toggle
        pressed={doc().align === align}
        accessibilityLabel={align}
        onPressedChange={(pressed) => {
          if (pressed) commit({ align });
        }}
      >
        {align}
      </Toggle>
    ))}
  </ToolbarGroup>
</Toolbar>;
```

### Overflow

```tsx
import { MenuCheckboxItem, MenuItem, MenuRadioItem } from "@/components/ui/menu";
import { Toolbar, ToolbarGroup, ToolbarButton, ToolbarOverflow } from "@/components/ui/toolbar";

<Toolbar accessibilityLabel="Formatting" style={{ alignSelf: "stretch" }}>
  <ToolbarGroup accessibilityLabel="History" fold="none">
    <ToolbarButton
      priority={4}
      menu={
        <MenuItem disabled={past().length === 0} onSelect={undo}>
          Undo
        </MenuItem>
      }
    >
      <Button
        variant="ghost"
        icon={Undo2}
        accessibilityLabel="Undo"
        disabled={past().length === 0}
        onPress={undo}
      />
    </ToolbarButton>
    <ToolbarButton
      priority={3}
      menu={
        <MenuItem disabled={future().length === 0} onSelect={redo}>
          Redo
        </MenuItem>
      }
    >
      <Button
        variant="ghost"
        icon={Redo2}
        accessibilityLabel="Redo"
        disabled={future().length === 0}
        onPress={redo}
      />
    </ToolbarButton>
  </ToolbarGroup>
  <ToolbarGroup accessibilityLabel="Marks" fold="none">
    {MARKS.map((mark) => (
      <ToolbarButton
        foldable={mark !== "bold"}
        priority={mark === "italic" ? 5 : 1}
        menu={
          <MenuCheckboxItem checked={has(mark)} onSelect={() => toggle(mark)}>
            {mark}
          </MenuCheckboxItem>
        }
      >
        <Toggle pressed={has(mark)} accessibilityLabel={mark} onPressedChange={() => toggle(mark)}>
          {mark}
        </Toggle>
      </ToolbarButton>
    ))}
  </ToolbarGroup>
  <ToolbarGroup accessibilityLabel="Alignment" priority={2} fold="unit">
    {ALIGNS.map((align) => (
      <ToolbarButton
        menu={
          <MenuRadioItem checked={doc().align === align} onSelect={() => setAlign(align)}>
            {align}
          </MenuRadioItem>
        }
      >
        <Toggle
          pressed={doc().align === align}
          accessibilityLabel={align}
          onPressedChange={() => setAlign(align)}
        >
          {align}
        </Toggle>
      </ToolbarButton>
    ))}
  </ToolbarGroup>
  <ToolbarOverflow accessibilityLabel="More formatting">
    <MenuItem onSelect={clear}>Clear formatting</MenuItem>
  </ToolbarOverflow>
</Toolbar>;
```

## API

Every prop of [`nsh/base` Toolbar](https://nsh.dev/elements/toolbar), `ToolbarGroup` and
`ToolbarSeparator` passes through; `style` goes over the look's, and items keep their own (`Button`,
`Toggle`, …). `disabled` on the bar locks every item it knows — a `Button`, a `Toggle`, a `Link`, a
menu's or popover's trigger — and the arrows skip it. A control that is not a bar item keeps its
own, such as a `Command` palette or a text field. A menu's trigger is one of those items: a string
child is a `Button`, any other element is the item itself, so give that element `role="button"`, a
name and `accessibilityState`.

| Part               | Props                                                                                                                                                                                               | Description                                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `Toolbar`          | `axis`, and every `nsh/base` Toolbar prop                                                                                                                                                           | The bar: one toolbar for screen readers, arrow keys along `axis`, on the track                                                                 |
| `ToolbarGroup`     | `priority`, `fold` (`"unit" \| "none"`), and every `nsh/base` ToolbarGroup prop                                                                                                                     | A named run of items; its direction follows the bar, and with `ToolbarOverflow` it folds as one unit or per item                               |
| `ToolbarSeparator` | every `nsh/base` ToolbarSeparator prop                                                                                                                                                              | The hairline between runs, never a tab stop (omitted when `ToolbarOverflow` manages the rules between visible units)                           |
| `ToolbarButton`    | `menu`, `priority`, `foldable`, and every view prop                                                                                                                                                 | Wraps one tool so a bar with `ToolbarOverflow` can measure its width and fold it into `"⋯"` when space runs out                                |
| `ToolbarOverflow`  | `accessibilityLabel`, `label`, `open`, `defaultOpen`, `onOpenChange`, `tooltip`, `testID`, `class`, `classList`, `disabled`, `side`, `align`, `sideOffset`, `collisionPadding`, `style`, `children` | The `"⋯"` trigger and menu showing folded tools in bar order (grouped under each `ToolbarGroup`'s `accessibilityLabel`), before any `children` |

### ToolbarGroup

<!-- api:ToolbarGroup -->

| Prop       | Type               | Default  |
| ---------- | ------------------ | -------- |
| `priority` | `number`           | `0`      |
| `fold`     | `"unit" \| "none"` | `"unit"` |

<!-- /api -->

`disabled` on a group locks that run alone, the rest of the bar still reached.

### ToolbarButton

<!-- api:ToolbarButton -->

| Prop       | Type          | Default |
| ---------- | ------------- | ------- |
| `menu`     | `JSX.Element` |         |
| `priority` | `number`      | `0`     |
| `foldable` | `boolean`     | `true`  |
| `children` | `JSX.Element` |         |

<!-- /api -->

### ToolbarOverflow

<!-- api:ToolbarOverflow -->

| Prop                 | Type                                                                    | Default    |
| -------------------- | ----------------------------------------------------------------------- | ---------- |
| `open`               | `boolean \| null`                                                       |            |
| `defaultOpen`        | `boolean`                                                               |            |
| `onOpenChange`       | `(open: boolean, details: ChangeDetails<MenuOpenChangeReason>) => void` |            |
| `accessibilityLabel` | `string`                                                                | `"More"`   |
| `label`              | `string`                                                                |            |
| `tooltip`            | `JSX.Element`                                                           |            |
| `testID`             | `string`                                                                |            |
| `class`              | `string`                                                                |            |
| `classList`          | `Record<string, boolean \| null \| undefined>`                          |            |
| `disabled`           | `boolean`                                                               |            |
| `side`               | `PopupSide`                                                             | `"bottom"` |
| `align`              | `PopupAlign`                                                            | `"end"`    |
| `sideOffset`         | `number`                                                                | `6`        |
| `collisionPadding`   | `number`                                                                | `8`        |
| `style`              | `StyleProp<ViewStyle>`                                                  |            |
| `children`           | `JSX.Element`                                                           |            |

<!-- /api -->

The "⋯" menu folds lower-priority tools as the bar narrows and carries the hairline rules between
visible units. Wrap a tool in `ToolbarButton` with the `menu` it becomes when folded; the bar hides
until its first measurements arrive. Focus does not move to "⋯" when a focused tool folds:
`nsh/base`'s `Button`, `Toggle` and `Link` forward no focus events, so `Toolbar` exposes no
`onFocusIn` / `onFocusOut`.
