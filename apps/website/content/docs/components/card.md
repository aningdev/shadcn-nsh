---
title: Card
description: "A flat surface that groups related content: a header with its action, a body and a footer."
component: true
demo: card
---

## Installation

```npm
npx shadcn-nsh@latest add card
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Card } from "shadcn-nsh/card";
```

## Usage

A card groups related content, with a header that can carry an action and a
footer for the act the content leads to.

```tsx
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
```

```tsx
<Card>
  <CardHeader>
    <CardTitle>Sign in</CardTitle>
    <CardDescription>Enter your email to continue.</CardDescription>
    <CardAction>
      <Button variant="ghost">Create account</Button>
    </CardAction>
  </CardHeader>
  <CardContent>
    <Input placeholder="m@example.com" />
  </CardContent>
  <CardFooter>
    <Button>Sign in</Button>
  </CardFooter>
</Card>
```

## Composition

Use the following composition to build a `Card`:

```text
Card
├── CardHeader
│   ├── CardTitle
│   ├── CardDescription
│   └── CardAction
├── CardContent
└── CardFooter
```

## Examples

### With a form

```tsx
<Card>
  <CardHeader>
    <CardTitle>Payment method</CardTitle>
    <CardDescription>All transactions are secure and encrypted.</CardDescription>
  </CardHeader>
  <CardContent>
    <View style={{ gap: 10 }}>
      <Field>
        <FieldLabel>Name on card</FieldLabel>
        <Input placeholder="Evil Rabbit" />
      </Field>
      <Field>
        <FieldLabel>Card number</FieldLabel>
        <Input placeholder="1234 5678 9012 3456" />
      </Field>
    </View>
  </CardContent>
  <CardFooter>
    <Button>Pay</Button>
  </CardFooter>
</Card>
```

### Two side by side

```tsx
<View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
  <Card style={{ flexGrow: 1, flexBasis: 300 }}>…</Card>
  <Card style={{ flexGrow: 1, flexBasis: 300 }}>…</Card>
</View>
```

### A footer that wraps

```tsx
<CardFooter>
  <Button style={{ flexGrow: 1 }}>Sign in</Button>
  <Button variant="secondary" style={{ flexGrow: 1 }}>
    Google
  </Button>
</CardFooter>
```

### Flush

```tsx
<Card>
  <CardHeader>
    <CardTitle>Cover</CardTitle>
  </CardHeader>
  <CardContent flush>
    <View style={{ height: 160, backgroundColor: "var(--inset)" }} />
  </CardContent>
</Card>
```

## API

Each part is the `nsh` element it is drawn with; `CardTitle` and `CardDescription` are `Text` and take its props. `CardTitle` reads as a heading at `accessibilityLevel` 2 unless you pass `role` or `accessibilityLevel`. A card takes the width its `style` gives it, so `flexGrow` with a `flexBasis` puts two across a window and one across a phone.

| Part              | Props        | Description                                                                  |
| ----------------- | ------------ | ---------------------------------------------------------------------------- |
| `Card`            | —            | The container holding related content.                                       |
| `CardHeader`      | `selectable` | Title over description in the first column, the action at the trailing edge. |
| `CardTitle`       | —            | A heading at level 2.                                                        |
| `CardDescription` | —            | The description under the title.                                             |
| `CardAction`      | —            | The control at the trailing edge, beside title and description.              |
| `CardContent`     | `flush`      | The card's body; `flush` meets the card's side and bottom edges.             |
| `CardFooter`      | —            | A wrapping row.                                                              |

### CardHeader

<!-- api:CardHeader -->

| Prop         | Type      | Default |
| ------------ | --------- | ------- |
| `selectable` | `boolean` | `true`  |

<!-- /api -->

- A card's header — its title and its description — is one selection, and its action is chrome that stays out of a copy.
- The header is a grid of two columns, title over description in the first and the action at the trailing edge of the first row, whichever order the three are written in; `selectable={false}` leaves those two texts to the platform, as a card that is itself a control needs.
- The body and the footer hold the app's own content, so the app marks what in them selects.

### CardContent

<!-- api:CardContent -->

| Prop    | Type      | Default |
| ------- | --------- | ------- |
| `flush` | `boolean` |         |

<!-- /api -->

It pads its sides and nothing else, so space the fields the way the form needs; `flush` drops that padding and pulls the body through the card's bottom edge, and the header stays padded.
