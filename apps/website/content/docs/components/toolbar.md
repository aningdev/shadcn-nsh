---
title: Toolbar
description: An inset track of tools, with groups and hairline separators.
related: [toggle, button]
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
  <ToolbarGroup accessibilityLabel="Marks">
    <ToggleGroup inset={false} multiple value={marks()} onValueChange={(next) => marks.set(next)}>
      <Toggle value="bold">B</Toggle>
      <Toggle value="italic">I</Toggle>
    </ToggleGroup>
  </ToolbarGroup>
  <ToolbarSeparator />
  <ToolbarGroup accessibilityLabel="Alignment">
    <ToggleGroup
      inset={false}
      deselectable={false}
      value={[align()]}
      onValueChange={(next) => next[0] && align.set(next[0])}
    >
      <Toggle value="left">L</Toggle>
    </ToggleGroup>
  </ToolbarGroup>
</Toolbar>
```

A run of toggles that changes one choice is a `ToggleGroup`, not a toggle per value: the group reads
the bar's own `disabled`, folds as one item when the bar runs out of room, and says which of its
toggles are pressed. A lone toggle takes `pressed` and reports it.

A toolbar holds a row of related tools, with groups, hairlines and folding; a
[ToggleGroup](/components/toggle) is one run of toggles without them. `toolbarTrack`
(`@/lib/ui/surface-look`) and `toolbarRule` draw the track and the hairline for a bar you build yourself.

## Composition

Use the following composition to build a `Toolbar`:

```text
Toolbar
├── ToolbarGroup
│   └── ToolbarItem
├── ToolbarItem
├── ToolbarSeparator
└── ToolbarOverflow
```

## Examples

### Disabled

```tsx
<Toolbar accessibilityLabel="Formatting" disabled>
  <ToolbarGroup accessibilityLabel="Marks">
    <ToggleGroup inset={false} multiple value={marks()} onValueChange={(next) => marks.set(next)}>
      <Toggle value="bold">B</Toggle>
      <Toggle value="italic">I</Toggle>
    </ToggleGroup>
  </ToolbarGroup>
  <ToolbarSeparator />
  <Button variant="ghost">Undo</Button>
</Toolbar>
```

### Vertical

```tsx
<Toolbar axis="vertical" accessibilityLabel="Tools">
  <ToggleGroup
    orientation="vertical"
    inset={false}
    deselectable={false}
    value={[tool()]}
    onValueChange={(next) => next[0] && tool.set(next[0])}
  >
    <Toggle value="pen">✎</Toggle>
    <Toggle value="hand">✋</Toggle>
  </ToggleGroup>
</Toolbar>
```

### The look alone

```tsx
import { Toolbar, ToolbarSeparator, toolbarRule } from "@/components/ui/toolbar";
import { toolbarTrack } from "@/lib/ui/surface-look";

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
  <ToggleGroup
    inset={false}
    multiple
    value={doc().marks}
    onValueChange={(next) => commit({ marks: next })}
  >
    {MARKS.map((mark) => (
      <Toggle value={mark} accessibilityLabel={mark}>
        {mark}
      </Toggle>
    ))}
  </ToggleGroup>
  <ToolbarSeparator style={toolbarRule()} />
  <ToggleGroup
    inset={false}
    deselectable={false}
    value={[doc().align]}
    onValueChange={(next) => next[0] && commit({ align: next[0] })}
  >
    {ALIGNS.map((align) => (
      <Toggle value={align} accessibilityLabel={align}>
        {align}
      </Toggle>
    ))}
  </ToggleGroup>
</Toolbar>;
```

### Overflow

```tsx
import { MenuCheckboxItem, MenuItem, MenuRadioItem } from "@/components/ui/menu";
import { Toolbar, ToolbarGroup, ToolbarItem, ToolbarOverflow } from "@/components/ui/toolbar";

<Toolbar accessibilityLabel="Formatting" style={{ alignSelf: "stretch" }}>
  <ToolbarGroup accessibilityLabel="History" fold="none">
    <ToolbarItem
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
    </ToolbarItem>
    <ToolbarItem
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
    </ToolbarItem>
  </ToolbarGroup>
  <ToolbarGroup accessibilityLabel="Marks" fold="none">
    <ToggleGroup
      inset={false}
      multiple
      value={doc().marks}
      onValueChange={(next) => commit({ marks: next })}
    >
      {MARKS.map((mark) => (
        <ToolbarItem
          foldable={mark !== "bold"}
          priority={mark === "italic" ? 5 : 1}
          menu={
            <MenuCheckboxItem checked={has(mark)} onSelect={() => toggle(mark)}>
              {mark}
            </MenuCheckboxItem>
          }
        >
          <Toggle value={mark} accessibilityLabel={mark}>
            {mark}
          </Toggle>
        </ToolbarItem>
      ))}
    </ToggleGroup>
  </ToolbarGroup>
  <ToolbarGroup accessibilityLabel="Alignment" priority={2} fold="unit">
    <ToggleGroup
      inset={false}
      deselectable={false}
      value={[doc().align]}
      onValueChange={(next) => next[0] && setAlign(next[0])}
    >
      {ALIGNS.map((align) => (
        <ToolbarItem
          menu={
            <MenuRadioItem checked={doc().align === align} onSelect={() => setAlign(align)}>
              {align}
            </MenuRadioItem>
          }
        >
          <Toggle value={align} accessibilityLabel={align}>
            {align}
          </Toggle>
        </ToolbarItem>
      ))}
    </ToggleGroup>
  </ToolbarGroup>
  <ToolbarOverflow accessibilityLabel="More formatting" tooltip="More">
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

| Part               | Props                                                                                                                                                                                                                                              | Description                                                                                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `Toolbar`          | `axis`, and every `nsh/base` Toolbar prop                                                                                                                                                                                                          | The bar: one toolbar for screen readers, arrow keys along `axis`, on the track                                                                 |
| `ToolbarGroup`     | `priority`, `fold` (`"unit" \| "none"`), and every `nsh/base` ToolbarGroup prop                                                                                                                                                                    | A named run of items; its direction follows the bar, and with `ToolbarOverflow` it folds as one unit or per item                               |
| `ToolbarSeparator` | every `nsh/base` ToolbarSeparator prop                                                                                                                                                                                                             | The hairline between runs, never a tab stop (omitted when `ToolbarOverflow` manages the rules between visible units)                           |
| `ToolbarItem`      | `menu`, `priority`, `foldable`, and every view prop                                                                                                                                                                                                | Wraps one tool so a bar with `ToolbarOverflow` can measure its width and fold it into `"⋯"` when space runs out                                |
| `ToolbarOverflow`  | `accessibilityLabel`, `label`, `open`, `defaultOpen`, `onOpenChange`, `tooltip`, `testID`, `class`, `classList`, `disabled`, `side`, `align`, `sideOffset`, `collisionPadding`, `style`, `children`, and every `IconButton` prop besides `onPress` | The `"⋯"` trigger and menu showing folded tools in bar order (grouped under each `ToolbarGroup`'s `accessibilityLabel`), before any `children` |

### ToolbarGroup

<!-- api:ToolbarGroup -->

| Prop       | Type               | Default  |
| ---------- | ------------------ | -------- |
| `priority` | `number`           | `0`      |
| `fold`     | `"unit" \| "none"` | `"unit"` |

<!-- /api -->

`disabled` on a group locks that run alone, the rest of the bar still reached.

### ToolbarItem

<!-- api:ToolbarItem -->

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
visible units. Its trigger is a ghost [`IconButton`](/components/button#icon-button) drawing `"⋯"`,
named by `accessibilityLabel` (`"More"`) and marked `expanded` while the menu is open; `icon` and
`variant` restyle it through the same props, so a bar has no trigger of its own to draw. Wrap a tool in `ToolbarItem` with the `menu` it becomes when folded; the bar hides
until its first measurements arrive. Focus does not move to "⋯" when a focused tool folds:
`nsh/base`'s `Button`, `Toggle` and `Link` forward no focus events, so `Toolbar` exposes no
`onFocusIn` / `onFocusOut`.
