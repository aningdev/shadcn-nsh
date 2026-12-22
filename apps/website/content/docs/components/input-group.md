---
title: InputGroup
description: A field's frame around an input and what sits beside it — an icon, a unit, a button.
related: [input, label, field]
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

The examples draw icons with `Icon` from `lib/ui/icons`; see [Icons](/docs/icons) for adding it and picking a size and color.

```tsx
<InputGroup>
  <InputGroupInput placeholder="Search" accessibilityLabel="Search" />
</InputGroup>
```

The group draws the field — its fill, its edge and, while the input inside has the keys, the focus
edge and its ring — and the input inside draws none of that, so a group has one frame, not two. A
field that is only its text is an [`Input`](/components/input); reach for a group when something else belongs
inside the frame. `variant="soft"` rests the frame on the theme's faint fill with no edge, for a
sidebar search or toolbar filter; `ghost` draws nothing at rest.

## Composition

Use the following composition to build an `InputGroup`:

```text
InputGroup
├── InputGroupInput
├── InputGroupTextarea
└── InputGroupAddon
    ├── InputGroupText
    ├── InputGroupButton
    └── InputClear
```

## Examples

### Variant

```tsx
<InputGroup>
  <InputGroupInput placeholder="Default" accessibilityLabel="Default field" />
</InputGroup>
<InputGroup variant="soft">
  <InputGroupInput placeholder="Search" accessibilityLabel="Search" />
</InputGroup>
<InputGroup variant="ghost">
  <InputGroupInput placeholder="Ghost" accessibilityLabel="Ghost field" />
</InputGroup>
```

### Invalid and disabled

```tsx
<InputGroup invalid>
  <InputGroupInput value={email()} placeholder="you@example.com" />
</InputGroup>
<InputGroup disabled>
  <InputGroupInput value="ada@example.com" />
</InputGroup>
```

### Align

```tsx
<InputGroup>
  <InputGroupAddon align="inline-start">
    <InputGroupText>
      <Icon icon={Search} size={16} tint={colors.mutedForeground} />
    </InputGroupText>
  </InputGroupAddon>
  <InputGroupInput
    value={query()}
    onValueChange={(value) => query.set(value)}
    placeholder="Search plugins"
  />
  <InputGroupAddon align="inline-end">
    <InputGroupButton
      accessibilityLabel="Clear"
      disabled={!query()}
      onPress={() => query.set("")}
      icon={CircleX}
    />
  </InputGroupAddon>
</InputGroup>
```

```tsx
<InputGroup>
  <InputGroupAddon align="block-start">
    <InputGroupText>Release note</InputGroupText>
  </InputGroupAddon>
  <InputGroupTextarea value={note()} onValueChange={(value) => note.set(value)} />
  <InputGroupAddon align="block-end">
    <InputGroupText>{`${note().length} / 200`}</InputGroupText>
  </InputGroupAddon>
</InputGroup>
```

### Icon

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
    onValueChange={(value) => bio.set(value.slice(0, 120))}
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
    onValueChange={(value) => amount.set(value)}
    placeholder="0.00"
  />
  <InputGroupAddon align="inline-end">
    <InputGroupText>USD</InputGroupText>
  </InputGroupAddon>
</InputGroup>
```

### A radius of your own

```tsx
<InputGroup style={{ borderRadius: 22, padding: 6 }}>
  <InputGroupTextarea
    value={message()}
    onValueChange={(value) => message.set(value)}
    placeholder="Ask anything"
  />
  <InputGroupAddon align="inline-end">
    <InputGroupButton
      size="lg"
      variant="default"
      accessibilityLabel="Send"
      onPress={send}
      icon={Send}
    />
  </InputGroupAddon>
</InputGroup>
```

### Button

```tsx
<InputGroup>
  <InputGroupInput placeholder="Filter the list" />
  <InputGroupAddon align="inline-end">
    <InputGroupButton accessibilityLabel="Apply the filter">
      <Icon icon={Search} {...buttonGlyph("ghost", { size: "sm" })} />
    </InputGroupButton>
    <InputGroupButton size="lg" accessibilityLabel="Clear the filter">
      <Icon icon={X} {...buttonGlyph("ghost", { size: "md" })} />
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```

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

```tsx
<InputGroup>
  <InputGroupInput value={title()} onValueChange={(value) => title.set(value)} />
  <InputGroupAddon align="inline-end">
    {saving() ? <Spinner diameter={12} tint={colors.mutedForeground} /> : null}
    <InputGroupText>{saving() ? "Saving…" : "Saved"}</InputGroupText>
  </InputGroupAddon>
</InputGroup>
```

### A search field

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
      onValueChange={(value) => search(value)}
      placeholder="Search cities"
      returnKeyType="search"
      autoCapitalize="none"
    />
    <InputGroupAddon align="inline-end">
      {pending() ? <Spinner diameter={14} tint={colors.mutedForeground} /> : null}
      <InputClear />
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

### Clear

`InputClear` is the clear button: it shows while the control has text, and a press empties the
control, reports it as the control's `onValueChange` with `reason: "clearPress"`, and puts the keys
back in the control. While an `InputClear` is in the group, Escape in a filled control clears it
once too, with `reason: "escapeKey"` — a group without one leaves Escape to the app. While the
control is `readOnly` or disabled, `InputClear` is hidden, Escape leaves the text, and clearing
does nothing; Escape-clear is also skipped while IME composition is in progress.

```tsx
<InputGroup>
  <InputGroupInput
    value={query()}
    onValueChange={(value) => query.set(value)}
    placeholder="Search…"
    accessibilityLabel="Search"
  />
  <InputGroupAddon align="inline-end">
    <InputClear />
  </InputGroupAddon>
</InputGroup>
```

### Textarea

```tsx
<InputGroup>
  <InputGroupAddon align="block-start" style={{ justifyContent: "space-between" }}>
    <InputGroupText>
      <Icon icon={FileCode} size={14} tint={colors.mutedForeground} />
      script.js
    </InputGroupText>
    <InputGroupButton accessibilityLabel="Copy the code" onPress={copy} icon={Copy} />
  </InputGroupAddon>
  <InputGroupTextarea
    value={code()}
    onValueChange={(value) => code.set(value)}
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

```tsx
import { grownFieldHeight } from "@/components/ui/input";

const message = signal("");
const grown = signal(0);
const replying = signal(false);
const attaching = signal(false);

<InputGroup style={{ borderRadius: 22, padding: 6 }}>
  <InputGroupTextarea
    value={message()}
    onValueChange={(value) => message.set(value)}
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
    <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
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

### Your own frame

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

```tsx
let search: InputRef | undefined;

<InputGroup>
  <InputGroupInput ref={search} placeholder="Search" />
</InputGroup>
<Button onPress={() => search?.focus()}>Find</Button>
```

### Custom input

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

`InputGroup` is a view: every `View` prop passes through, and `class`, `style` and `disabledStyle`
go over its look's. `variant` gives the frame the field's look: `default` its fill and edge, `soft`
the theme's faint fill with no resting edge (hover deepens it), and `ghost` nothing at rest; all
keep the focus edge and ring. `invalid` edges the field and its focus edge in the danger tone, and
a disabled group disables and dims what it holds. Write the radius and the padding on the group,
since the focus ring follows the radius, and a `variant="ghost"` `Input` in a bordered `View`
would keep its own focus edge and ring inside that frame.

| Part                 | Props                                                                                                                                                                                                  | Description                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `InputGroup`         | `invalid`, `size`: `"sm" \| "md" \| "lg"` (default `"md"`), `variant`: `"default" \| "soft" \| "ghost"` (default `"default"`); every `View` prop; `class`, `style` and `disabledStyle` over the look's | The field's frame around its parts             |
| `InputGroupAddon`    | `align`: `"inline-start" \| "inline-end" \| "block-start" \| "block-end"` (default `"inline-start"`); every `View` prop                                                                                | An icon, a word or a button beside the control |
| `InputGroupText`     | `children`; every `View` prop                                                                                                                                                                          | A word or an icon in the field's type          |
| `InputGroupButton`   | `size`: `"sm" \| "md" \| "lg"` (default `"md"`), `variant`: `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` (default `"ghost"`); every `Button` prop                               | A button sized for a group                     |
| `InputClear`         | `accessibilityLabel` (default the words "Clear"); every `InputGroupButton` prop but `size`, `variant`, `icon` and `children`                                                                           | Clears the group's control                     |
| `InputGroupInput`    | every `nsh/base` Input prop, `ref` included                                                                                                                                                            | The group's single-line control                |
| `InputGroupTextarea` | every `nsh/base` Input prop, `ref` included                                                                                                                                                            | The group's multiline control                  |

### InputGroupInput

<!-- api:InputGroupInput -->

| Prop            | Type                                                                 | Default |
| --------------- | -------------------------------------------------------------------- | ------- |
| `onValueChange` | `(value: string, details: ChangeDetails<InputChangeReason>) => void` |         |
| `readOnly`      | `boolean`                                                            |         |

<!-- /api -->

### InputGroupTextarea

<!-- api:InputGroupTextarea -->

| Prop            | Type                                                                 | Default |
| --------------- | -------------------------------------------------------------------- | ------- |
| `onValueChange` | `(value: string, details: ChangeDetails<InputChangeReason>) => void` |         |
| `readOnly`      | `boolean`                                                            |         |

<!-- /api -->

### InputGroup

<!-- api:InputGroup -->

| Prop      | Type           | Default     |
| --------- | -------------- | ----------- |
| `invalid` | `boolean`      | `false`     |
| `size`    | `FieldSize`    | `"md"`      |
| `variant` | `FieldVariant` | `"default"` |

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
| `size`    | `"sm" \| "md" \| "lg"`                                              | `"md"`    |
| `variant` | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive"` | `"ghost"` |

<!-- /api -->

`align` gives an addon its place: before or after the control (`inline-start`, `inline-end`), or on a
line of its own above or below it (`block-start`, `block-end`), where it stands clear of the
control's text. Parts are laid out in the order
written — the order the keys travel too — so write an `inline-end` addon after the control; a press
on an addon puts the keys in the control, and a press on a button in it is the button's alone. No
side is named: `inline-start` is where the writing direction starts, so under `direction: "rtl"` the
start addon sits on the right and the text is typed from the right.

`InputGroupText` draws a string in the field's type and anything else — an icon — as given.
`InputGroupInput` and `InputGroupTextarea` take every `nsh/base` Input prop, `ref` included — the
ref is the control's, not the group's — with the `readonly` prop written `readOnly`;
`InputGroupTextarea` is the multiline one, without a frame of its own. Both report typed text
through `onValueChange(value, details)` — `details.reason` is `"none"` for typing — and take no
`onChange`: `value` with `onValueChange` makes a controlled control, `defaultValue` an uncontrolled
one. A control of the app's own is no part: it keeps its own frame inside the group.
`InputGroupButton` sizes a button on the group's scale: `sm` (extrapolated: 20 points high with a
pointer, 32 on a touch screen), `md` is a `sm` button (24 / 36), and `lg` a `md` one
(28 / 40); an `icon` with no children draws it square at that height. `InputClear` is one of those
buttons with the work of clearing — and it is what puts Escape to that work, only while the control
is editable.

### InputClear

<!-- api:InputClear -->

| Prop                 | Type     | Default |
| -------------------- | -------- | ------- |
| `accessibilityLabel` | `string` |         |

<!-- /api -->
