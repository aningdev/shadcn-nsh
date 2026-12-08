---
title: InputGroup
description: A field's frame around an input and what sits beside it — an icon, a unit, a button.
component: true
demo: input-group
---

## Installation

```npm
npx shadcn-nsh@latest add input-group
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { InputGroup } from "shadcn-nsh/input-group";
```

## Usage

```tsx
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Icon } from "@/lib/ui/icons";
```

The examples draw icons with `Icon` from `lib/ui/icons`; see [Icons](../icons) for adding it and picking a size and color.

```tsx
<InputGroup>
  <InputGroupInput placeholder="Search" accessibilityLabel="Search" />
</InputGroup>
```

The group draws the field: its fill, its edge and, while the input inside has the keys, the focus edge and its ring. The input inside draws none of that, so a group has one frame, not two.

## Composition

Use the following composition to build an `InputGroup`:

```text
InputGroup
├── InputGroupInput
├── InputGroupTextarea
└── InputGroupAddon
    ├── InputGroupText
    └── InputGroupButton
```

## Examples

### Invalid and disabled

```tsx
<InputGroup invalid>
  <InputGroupInput value={email()} placeholder="you@example.com" />
</InputGroup>
<InputGroup disabled>
  <InputGroupInput value="ada@example.com" />
</InputGroup>
```

A disabled group disables what it holds and dims it.

### Align

`align` places an addon: on the control's line before it (`inline-start`, the default) or after it (`inline-end`), or on a line of its own above it (`block-start`) or below it (`block-end`). `inline-*` suits an `InputGroupInput`, `block-*` an `InputGroupTextarea`.

Write the parts in the order they show: the group lays them out as written, and `align` gives each addon the inset that faces the frame's edge. (shadcn writes the addon after the control and moves it with CSS `order`; a native layout has no `order`, so the written order is the order on screen, and the order the keys travel.)

A press on an addon puts the keys in the control, so the magnifier works as part of the field; a press on a button in it is the button's alone.

```tsx
<InputGroup>
  <InputGroupAddon align="inline-start">
    <InputGroupText>
      <Icon icon={Search} size={16} tint={colors.mutedForeground} />
    </InputGroupText>
  </InputGroupAddon>
  <InputGroupInput
    value={query()}
    onChange={({ value }) => query.set(value)}
    placeholder="Search plugins"
  />
  <InputGroupAddon align="inline-end">
    <InputGroupButton
      size="icon-xs"
      accessibilityLabel="Clear"
      disabled={!query()}
      onPress={() => query.set("")}
    >
      <Icon icon={CircleX} {...buttonGlyph("ghost", { size: "sm" })} />
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

`block-start` and `block-end` take a line of their own, above or below the control's: a word over a note, a count under it.

```tsx
<InputGroup>
  <InputGroupAddon align="block-start">
    <InputGroupText>Release note</InputGroupText>
  </InputGroupAddon>
  <InputGroupTextarea value={note()} onChange={({ value }) => note.set(value)} />
  <InputGroupAddon align="block-end">
    <InputGroupText>{`${note().length} / 200`}</InputGroupText>
  </InputGroupAddon>
</InputGroup>
```

### Icon

An icon in an `InputGroupText` takes the field's muted ink; put one on either side.

```tsx
<InputGroup>
  <InputGroupAddon align="inline-start">
    <InputGroupText>
      <Icon icon={CreditCard} size={16} tint={colors.mutedForeground} />
    </InputGroupText>
  </InputGroupAddon>
  <InputGroupInput placeholder="Card number" />
  <InputGroupAddon align="inline-end">
    <InputGroupText>
      <Icon icon={Check} size={16} tint={colors.mutedForeground} />
    </InputGroupText>
  </InputGroupAddon>
</InputGroup>
```

### Text

Words that frame what is typed — a scheme and a domain, a mail host, what is left of a limit — are `InputGroupText`, in the field's type and muted.

```tsx
<InputGroup>
  <InputGroupAddon align="inline-start">
    <InputGroupText>https://</InputGroupText>
  </InputGroupAddon>
  <InputGroupInput placeholder="example" />
  <InputGroupAddon align="inline-end">
    <InputGroupText>.com</InputGroupText>
  </InputGroupAddon>
</InputGroup>

<InputGroup>
  <InputGroupInput placeholder="Enter your username" />
  <InputGroupAddon align="inline-end">
    <InputGroupText>@company.com</InputGroupText>
  </InputGroupAddon>
</InputGroup>

<InputGroup>
  <InputGroupTextarea
    value={bio()}
    onChange={({ value }) => bio.set(value.slice(0, 120))}
    placeholder="Write a short bio"
  />
  <InputGroupAddon align="block-end">
    <InputGroupText>{`${120 - bio().length} characters left`}</InputGroupText>
  </InputGroupAddon>
</InputGroup>
```

### A unit after the control

```tsx
<InputGroup>
  <InputGroupInput
    value={amount()}
    onChange={({ value }) => amount.set(value)}
    placeholder="0.00"
  />
  <InputGroupAddon align="inline-end">
    <InputGroupText>USD</InputGroupText>
  </InputGroupAddon>
</InputGroup>
```

### A radius of your own

Write the radius and the padding on the group. The focus ring is drawn on the group's edge, so it follows the radius: a composer on 22 points lights a 22-point ring, with the input and its button inside it.

```tsx
<InputGroup style={{ borderRadius: 22, padding: 6 }}>
  <InputGroupTextarea
    value={message()}
    onChange={({ value }) => message.set(value)}
    placeholder="Ask anything"
  />
  <InputGroupAddon align="inline-end">
    <InputGroupButton size="icon-sm" variant="default" accessibilityLabel="Send" onPress={send}>
      <Icon icon={Send} {...buttonGlyph("default")} />
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

### Button

`InputGroupButton` sizes a button inside a group: `xs` is a `sm` button (24 points high with a
pointer), `sm` a `default` one (28), and `icon-xs` / `icon-sm` a square of that height. `variant`
is a button's, `ghost` unless set.

```tsx
<InputGroup>
  <InputGroupInput placeholder="Filter the list" />
  <InputGroupAddon align="inline-end">
    <InputGroupButton size="xs" accessibilityLabel="Apply the filter">
      <Icon icon={Search} {...buttonGlyph("ghost", { size: "sm" })} />
    </InputGroupButton>
    <InputGroupButton size="sm" accessibilityLabel="Clear the filter">
      <Icon icon={X} {...buttonGlyph("ghost", { size: "default" })} />
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

A labelled button reads as the field's action — a search over what is typed:

```tsx
<InputGroup>
  <InputGroupInput placeholder="Type to search…" />
  <InputGroupAddon align="inline-end">
    <InputGroupButton variant="secondary" onPress={search}>
      Search
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

### Kbd

A key hint in an addon says how to reach the field from anywhere; the shortcut itself is the app's.

```tsx
<InputGroup>
  <InputGroupAddon align="inline-start">
    <InputGroupText>
      <Icon icon={Search} size={16} tint={colors.mutedForeground} />
    </InputGroupText>
  </InputGroupAddon>
  <InputGroupInput placeholder="Search…" />
  <InputGroupAddon align="inline-end">
    <KbdGroup>
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  </InputGroupAddon>
</InputGroup>
```

### Dropdown

A [Menu](../menu) whose trigger is an `InputGroupButton` picks what the field works on — where a search looks, a unit.

```tsx
<InputGroup>
  <InputGroupInput placeholder="Enter search query" />
  <InputGroupAddon align="inline-end">
    <Menu>
      <MenuTrigger>
        <InputGroupButton accessibilityLabel="Search in">{`${scope()} ▾`}</InputGroupButton>
      </MenuTrigger>
      <MenuContent align="end">
        <MenuItem onSelect={() => scope.set("Everything")}>Everything</MenuItem>
        <MenuItem onSelect={() => scope.set("Documentation")}>Documentation</MenuItem>
        <MenuItem onSelect={() => scope.set("Blog posts")}>Blog posts</MenuItem>
      </MenuContent>
    </Menu>
  </InputGroupAddon>
</InputGroup>
```

### Spinner

A [Spinner](../spinner) beside a word says the field's work is under way: a save, a check, a search (below).

```tsx
<InputGroup>
  <InputGroupInput value={title()} onChange={({ value }) => title.set(value)} />
  <InputGroupAddon align="inline-end">
    {saving() ? <Spinner diameter={12} tint={colors.faint} /> : null}
    <InputGroupText>{saving() ? "Saving…" : "Saved"}</InputGroupText>
  </InputGroupAddon>
</InputGroup>
```

### A search field

A magnifier before the control, the work after it: a spinner while the query settles, then a button
that clears it. Search on what the field settles on, not on every key — 300 ms after the last one
is enough, and the spinner says the search is under way. Put the matches under the field, with the
letters that matched in the accent, so the answer reads as the field's.

```tsx
const query = signal("");
const settled = signal("");
const pending = signal(false);
let wait: ReturnType<typeof setTimeout> | undefined;

const search = (value: string) => {
  query.set(value);
  if (wait !== undefined) clearTimeout(wait);
  if (value.trim() === "") {
    pending.set(false);
    settled.set("");
    return;
  }
  pending.set(true);
  wait = setTimeout(() => {
    settled.set(value);
    pending.set(false);
  }, 300);
};
cleanup(() => {
  if (wait !== undefined) clearTimeout(wait);
});

<View style={{ gap: 8 }}>
  <InputGroup>
    <InputGroupAddon align="inline-start">
      <InputGroupText>
        <Icon icon={Search} size={16} tint={colors.mutedForeground} />
      </InputGroupText>
    </InputGroupAddon>
    <InputGroupInput
      value={query()}
      onChange={({ value }) => search(value)}
      placeholder="Search cities"
      returnKeyType="search"
      autoCapitalize="none"
    />
    <InputGroupAddon align="inline-end">
      {pending() ? <Spinner diameter={14} tint={colors.faint} /> : null}
      {query().length > 0 ? (
        <InputGroupButton
          size="icon-xs"
          accessibilityLabel="Clear the search"
          onPress={() => search("")}
        >
          <Icon icon={CircleX} {...buttonGlyph("ghost", { size: "sm" })} />
        </InputGroupButton>
      ) : null}
    </InputGroupAddon>
  </InputGroup>
  {/* The panel of matches is the app's, not the group's: Pressable rows, or a List. */}
  <View style={{ ...sectionSurface(), overflow: "hidden" }}>
    <Each of={matches()}>
      {(city) => <Pressable onPress={() => search(city().name)}>{city().name}</Pressable>}
    </Each>
  </View>
</View>;
```

### Textarea

`InputGroupTextarea` is the group's several lines. A `block-start` addon heads it and a `block-end` one closes it — a code editor's file name and copy button over the code, its status line and Run under it.

```tsx
<InputGroup>
  <InputGroupAddon align="block-start" style={{ justifyContent: "space-between" }}>
    <InputGroupText>
      <Icon icon={FileCode} size={14} tint={colors.mutedForeground} />
      script.js
    </InputGroupText>
    <InputGroupButton size="icon-xs" accessibilityLabel="Copy the code" onPress={copy}>
      <Icon icon={Copy} {...buttonGlyph("ghost", { size: "sm" })} />
    </InputGroupButton>
  </InputGroupAddon>
  <InputGroupTextarea
    value={code()}
    onChange={({ value }) => code.set(value)}
    style={{ minHeight: 96, fontFamily: font.mono }}
  />
  <InputGroupAddon align="block-end" style={{ justifyContent: "space-between" }}>
    <InputGroupText>{`Lines: ${code().split("\n").length}`}</InputGroupText>
    <InputGroupButton size="sm" variant="default" onPress={run}>
      Run
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

### A message composer

The composer of a chat: a `block-end` addon under the textarea holds a round button that opens
what can be added, the key hint, and the send button. Give the group the composer's radius and
padding (`borderRadius: 22`, `padding: 6`), and let the textarea grow to five lines with
`grownFieldHeight` — an `Input` takes the lines' height from `onContentSizeChange`. Return sends
and Shift-Return breaks the line under a keyboard (`submitBehavior="submit"` on desktop); on a
touch screen Return breaks the line, and the button sends.

```tsx
import { grownFieldHeight } from "@/components/ui/input";

const message = signal("");
const grown = signal(0);
const replying = signal(false);
const attaching = signal(false);

<InputGroup style={{ borderRadius: 22, padding: 6 }}>
  <InputGroupTextarea
    value={message()}
    onChange={({ value }) => message.set(value)}
    onContentSizeChange={({ size }) => grown.set(size.height)}
    style={grown() > 0 ? { height: grownFieldHeight(grown(), 5) } : undefined}
    placeholder="Ask anything"
    submitBehavior={desktop ? "submit" : "newline"}
    onSubmit={send}
  />
  <InputGroupAddon align="block-end" style={{ paddingHorizontal: 0, paddingBottom: 0, gap: 8 }}>
    <RoundButton
      variant="secondary"
      size="sm"
      accessibilityLabel="Add an attachment"
      style={attaching() ? { transform: "rotate(45deg)" } : undefined}
    >
      <Icon icon={Plus} {...roundButtonGlyph("secondary", { size: "sm" })} />
    </RoundButton>
    <View style={{ flex: 1 }} />
    <Text style={{ fontSize: 11, color: colors.faint }}>
      {desktop ? "Return sends · Shift-Return breaks the line" : "Return breaks the line"}
    </Text>
    {replying() ? (
      <RoundButton size="sm" accessibilityLabel="Stop the reply" onPress={stop}>
        <Icon icon={Square} {...roundButtonGlyph("default", { size: "sm" })} />
      </RoundButton>
    ) : (
      <RoundButton
        size="sm"
        accessibilityLabel="Send"
        disabled={message().trim().length === 0}
        onPress={send}
      >
        <Icon icon={Send} {...roundButtonGlyph("default", { size: "sm" })} />
      </RoundButton>
    )}
  </InputGroupAddon>
</InputGroup>;
```

While a reply streams, the send button becomes a stop: the same press that sent the message stops
the answer. The plus turns a quarter as the menu under it opens, so the same button shows it can be
closed.

### When to use a group, and when an `Input`

A field that is only its text — one line or several — is an [`Input`](../input): `<Input multiline />` is a note, a comment, a description, with the field's own frame and focus ring. Reach for a group when something else belongs inside that frame: an icon, a word before or after the text, a button, a key hint, a menu, a header or a footer. `InputGroupTextarea` is that same multiline field without a frame of its own, so the group's frame holds it and its addons together.

| What the field holds                                                | Use                                 |
| ------------------------------------------------------------------- | ----------------------------------- |
| Text, one line                                                      | `<Input />`                         |
| Text, several lines                                                 | `<Input multiline />`               |
| Text and an icon, a word, a button, a menu, a key hint              | `InputGroup` + `InputGroupInput`    |
| Lines and a header or a footer (a composer, a code editor, a count) | `InputGroup` + `InputGroupTextarea` |

A frame of your own around an input is a group. Do not wrap a `variant="ghost"` `Input` in a `View` with a border: the ghost input keeps its own focus edge and ring, so the frame ends up with a second edge inside it that does not follow the frame's radius.

```tsx
{
  /* Not this: the ghost input draws its own focus edge inside your frame. */
}
<View style={{ borderRadius: 22, padding: 6, borderWidth: 1 }}>
  <Input variant="ghost" placeholder="Search" />
</View>;

{
  /* This: the group draws the frame, and the input draws nothing. */
}
<InputGroup style={{ borderRadius: 22, padding: 6 }}>
  <InputGroupInput placeholder="Search" />
</InputGroup>;
```

### RTL

Nothing in a group names a side: `inline-start` is where the writing direction starts, and the control's text starts there too. Under `direction: "rtl"` the same group puts its start addon on the right, and the text is typed from the right.

```tsx
<View style={{ direction: "rtl" }}>
  <InputGroup>
    <InputGroupAddon align="inline-start">
      <InputGroupText>
        <Icon icon={Search} size={16} tint={colors.mutedForeground} />
      </InputGroupText>
    </InputGroupAddon>
    <InputGroupInput placeholder="بحث" />
    <InputGroupAddon align="inline-end">
      <InputGroupText>١٢ نتيجة</InputGroupText>
    </InputGroupAddon>
  </InputGroup>
</View>
```

### Focus from code

A ref on the control focuses it from code — a shortcut, a request to focus a draft. The ref is the control's, not the group's.

```tsx
let search: InputRef | undefined;

<InputGroup>
  <InputGroupInput ref={search} placeholder="Search" />
</InputGroup>
<Button onPress={() => search?.focus()}>Find</Button>
```

### Custom input

A group frames the fields it owns: `InputGroupInput` for one line, `InputGroupTextarea` for several.
A control of the app's own is not a part — it keeps its own frame inside the group, as a `View`
beside the group's fields or as its own `Input` outside the group. For an icon or a word before the
field, `InputGroupText` sits where the control does.

```tsx
<InputGroup>
  <InputGroupText>@</InputGroupText>
  <InputGroupInput placeholder="handle" />
  <InputGroupAddon align="inline-end">
    <InputGroupButton size="sm" variant="default">
      Submit
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

## API

| Part                 | Props                                                                                                                                                                                      | Description                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `InputGroup`         | `invalid`; every `View` prop; `class`, `style` and `disabledStyle` over the look's                                                                                                         | The field's frame around its parts             |
| `InputGroupAddon`    | `align`: `"inline-start" \| "inline-end" \| "block-start" \| "block-end"` (default `"inline-start"`); every `View` prop                                                                    | An icon, a word or a button beside the control |
| `InputGroupText`     | `children`; every `View` prop                                                                                                                                                              | A word or an icon in the field's type          |
| `InputGroupButton`   | `size`: `"xs" \| "sm" \| "icon-xs" \| "icon-sm"` (default `"xs"`), `variant`: `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` (default `"ghost"`); every `Button` prop | A button sized for a group                     |
| `InputGroupInput`    | every `nsh/base` Input prop, `ref` included                                                                                                                                                | The group's single-line control                |
| `InputGroupTextarea` | every `nsh/base` Input prop, `ref` included                                                                                                                                                | The group's multiline control                  |

### InputGroupInput

<!-- api:InputGroupInput -->

| Prop       | Type      | Default |
| ---------- | --------- | ------- |
| `readOnly` | `boolean` |         |

<!-- /api -->

### InputGroupTextarea

<!-- api:InputGroupTextarea -->

| Prop       | Type      | Default |
| ---------- | --------- | ------- |
| `readOnly` | `boolean` |         |

<!-- /api -->

### InputGroup

<!-- api:InputGroup -->

| Prop      | Type      | Default |
| --------- | --------- | ------- |
| `invalid` | `boolean` | `false` |

<!-- /api -->

### InputGroupAddon

<!-- api:InputGroupAddon -->

| Prop    | Type                                                             | Default          |
| ------- | ---------------------------------------------------------------- | ---------------- |
| `align` | `"inline-start" \| "inline-end" \| "block-start" \| "block-end"` | `"inline-start"` |

<!-- /api -->

### InputGroupText

<!-- api:InputGroupText -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### InputGroupButton

<!-- api:InputGroupButton -->

| Prop      | Type                                                                | Default   |
| --------- | ------------------------------------------------------------------- | --------- |
| `size`    | `"xs" \| "sm" \| "icon-xs" \| "icon-sm"`                            | `"xs"`    |
| `variant` | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"ghost"` |

<!-- /api -->

`InputGroup` is a view: every `View` prop passes through. `class`, `style` and `disabledStyle` go over its look's.

| Prop      | Type        | Default | What it does                                                         |
| --------- | ----------- | ------- | -------------------------------------------------------------------- |
| `invalid` | `boolean`   |         | Edged in the danger tone, its focus edge too.                        |
| `style`   | `ViewStyle` |         | Over the look's: the radius, the padding and the width of the group. |

`InputGroupInput` and `InputGroupTextarea` take every prop of [`nsh/base` Input](https://nsh.dev/elements/input), `ref` included: `value`, `onChange`, `placeholder`, `keyboardType`, `maxLength`, `readonly`, `disabled` and the rest. `InputGroupTextarea` is the multiline one. Their `style` goes over the look's. A `ref` is the control's `InputRef`: `ref.focus()` puts the keys in it from code (a shortcut, a request to focus a draft).
