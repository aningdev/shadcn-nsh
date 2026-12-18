---
title: NavStack
description: Pages pushed on a stack — the system header on a phone, the app's own themed header on a desktop.
component: true
demo: nav-stack
---

## Installation

```npm
npx shadcn-nsh@latest add nav-stack
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { NavStack } from "shadcn-nsh/nav-stack";
```

## Usage

```tsx
import { createNavStack, NavPage, NavStack } from "@/components/ui/nav-stack";
```

```tsx
type Route = { id: "settings" } | { id: "general" };

const nav = createNavStack<Route>([{ id: "settings" }]);

<NavStack state={nav}>
  {(route) => (
    <NavPage title={route.id === "settings" ? "Settings" : "General"}>{/* the page */}</NavPage>
  )}
</NavStack>;
```

## Composition

Use the following composition to build a `NavStack`:

```text
NavStack
└── NavPage
```

## Examples

### The stack and its routes

```tsx
const nav = createNavStack<Route>([{ id: "settings" }]);

nav.push({ id: "general" }); // a page on top of the one shown
nav.pop(); // and back; the first page stays
nav.popToRoot(); // to the bottom in one step
nav.replace({ id: "general" }); // the top page becomes another

<Text>{() => `depth ${nav.routes().length}`}</Text>;
```

### The header on a desktop

```tsx
<NavPage
  title="General"
  headerRight={
    <Button variant="ghost" size="sm" onPress={reset}>
      Reset
    </Button>
  }
>
  {/* the page */}
</NavPage>
```

### The back button

```tsx
<NavPage
  title="Appearance"
  popOnBack={false}
  onBackPress={askToDiscard} // the press is reported either way
>
  {/* … */}
</NavPage>
```

### Your own header

```tsx
<NavPage title="General" header={(page) => <MyTitleBar page={page} title="General" />}>
  {/* the page */}
</NavPage>
```

```tsx
import { PageHeader } from "@/components/ui/nav-stack";

<NavPage
  title="General"
  header={(page) => (
    <PageHeader
      title="General"
      above={() => page.pages() > 1}
      back={() => page.back()}
      right={
        <Button variant="ghost" size="sm" onPress={reset}>
          Reset
        </Button>
      }
    />
  )}
>
  {/* the page */}
</NavPage>;
```

### A large title

```tsx
const offset = signal(0);

<NavPage
  title="Library"
  header={(page) => (
    <PageHeader
      title={() => (offset() > 40 ? "Library" : "")}
      above={() => page.pages() > 1}
      back={() => page.back()}
    />
  )}
>
  <Scroll onScroll={(event) => offset.set(Math.round(event.offset.y))}>
    <Text style={{ fontSize: 34, fontWeight: "700" }}>Library</Text>
    <Text style={{ color: colors.mutedForeground }}>24 titles · synced today</Text>
    {/* the list */}
  </Scroll>
</NavPage>;
```

### Asking before leaving

```tsx
const draft = signal("");
const ask = signal(false);

<NavPage
  title="A draft"
  popOnBack={draft().length === 0}
  onBackPress={() => {
    if (draft().length > 0) ask.set(true);
  }}
>
  <Input value={draft()} onValueChange={(value) => draft.set(value)} />
</NavPage>;

<AlertDialog
  open={ask()}
  onOpenChange={(open) => ask.set(open)}
  onAction={({ action }) => {
    ask.set(false);
    if (action === "discard") nav.pop();
  }}
>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
      <AlertDialogDescription>The draft is not saved.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogAction id="keep" role="cancel">
        Keep editing
      </AlertDialogAction>
      <AlertDialogAction id="discard" role="destructive">
        Discard
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>;
```

### Zoom transitions and shared elements

Give a card and the next page's hero the same `sharedBounds` key: the view moves between the two
bounds, its contents crossfading. Name that key in `ios.zoomTransition` on the page, and iOS zooms
the page out of the card (and back into it, with the swipe and pinch following the finger).

```tsx
<Pressable onPress={() => nav.push({ id: "detail" })}>
  <Card sharedBounds="hero">
    <CardHeader>
      <CardTitle>Arc</CardTitle>
      <CardDescription>A card that becomes the page's hero</CardDescription>
    </CardHeader>
    <CardContent flush>
      <Image src={photoUrl("arc")} style={{ width: "100%", height: 128 }} />
    </CardContent>
  </Card>
</Pressable>

<NavPage title="Arc" ios={{ zoomTransition: "hero" }}>
  <Card sharedBounds="hero">
    <CardHeader>
      <CardTitle>Arc</CardTitle>
      <CardDescription>A card that becomes the page's hero</CardDescription>
    </CardHeader>
    <CardContent flush>
      <Image src={photoUrl("arc")} style={{ width: "100%", height: 220 }} />
    </CardContent>
  </Card>
</NavPage>;
```

`sharedBounds` pairs the card and the hero even when their contents differ; a key that is on both
sides of a route animates the frame, and `ios.zoomTransition` only adds the page-level zoom on
iOS. Without the key on the source, the page still pushes and pops normally — the zoom simply
has nothing to come from.

## API

`NavStack` and `NavPage` take every prop of [`nsh/base`'s NavStack and
NavPage](https://nsh.dev/elements/nav-stack); `style` goes over the look's. `createNavStack`,
`NavStackState` and `NavStackChangeEvent` are `nsh/base`'s, re-exported.

| Part             | Props                                                                  | Description                                                                              |
| ---------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `NavStack`       | `state`, `children`, `onChange(routes, details)`                       | `state` from `createNavStack`; `children(route, index)`; `onChange(routes, details)`     |
| `NavPage`        | `title`, `headerRight`, `header`, `onBackPress`, `popOnBack`           | The page's header on the desktops and the web; `header` takes an element or a function   |
| `PageHeader`     | `title`, `right`, `back`, `above`                                      | The drawn header, for a `header` that adds to it; `above()` says whether a page is below |
| `createNavStack` | `routes`, `push`, `pop`, `popToRoot`, `replace`, `setRoutes`, `remove` | `nsh/base`'s, re-exported                                                                |

### NavPageAction

<!-- api:NavPageAction -->

| Prop       | Type                                                    | Default |
| ---------- | ------------------------------------------------------- | ------- |
| `id`       | `string`                                                |         |
| `children` | `string`                                                |         |
| `onPress`  | `(details: ChangeDetails<NavPageActionReason>) => void` |         |

<!-- /api -->

### NavStack

<!-- api:NavStack -->

| Prop       | Type                                                     | Default |
| ---------- | -------------------------------------------------------- | ------- |
| `onChange` | `(routes: readonly R[], details: ChangeDetails) => void` |         |

<!-- /api -->

`state` is `createNavStack`'s, and `routes` is an accessor, so what reads it follows a push or a
pop. `onChange(routes, details)` fires after the change is rendered, and not for the routes the
stack starts with. `details.reason` is always `"none"` — `nsh/base` does not say which move it was.
`setRoutes` keeps the page and its state for a route that stays, and `remove` takes the topmost page
of a route out.

### PageHeader

<!-- api:PageHeader -->

| Prop        | Type                     | Default |
| ----------- | ------------------------ | ------- |
| `title`     | `Live<string>`           |         |
| `right`     | `JSX.Element`            |         |
| `back`      | `() => void`             |         |
| `above`     | `() => boolean`          |         |
| `leading`   | `JSX.Element`            |         |
| `class`     | `ViewProps["class"]`     |         |
| `classList` | `ViewProps["classList"]` |         |
| `style`     | `ViewProps["style"]`     |         |

<!-- /api -->

For a header that adds to the drawn one, `PageHeader` keeps the back button, the title and the
trailing slot; `above()` says whether a page sits below, so a header hides the back button when
there is none to go to. `title` is a `Live<string>`, read again as the page moves, and the bar
keeps its height at every offset, so the content starts under it wherever the page is scrolled.

### NavPage

<!-- api:NavPage -->

| Prop       | Type                                                                | Default |
| ---------- | ------------------------------------------------------------------- | ------- |
| `header`   | `NavPageHeader`                                                     |         |
| `actions`  | `readonly NavPageActionItem[]`                                      |         |
| `onAction` | `(id: string, details: ChangeDetails<NavPageActionReason>) => void` |         |

<!-- /api -->

On the desktops and the web `NavPage` draws the page's header — `title`, the back button while a
page is below it, `headerRight` at the trailing edge — and none when there is nothing in it. iOS
and Android show their system header, which takes `title`, `headerRight`, `headerLeft`,
`headerStyle`, `headerLargeTitle`, `hidesBottomBarWhenPushed` and `statusBar` itself. Every back —
the header's button, Escape, Alt+Left, the mouse's back, the browser's back, the iOS swipe,
Android's predictive back — calls `onBackPress`, then pops unless `popOnBack` is `false`; `header`
replaces the drawn one with an element or a function of the page's slot, which has `pages()`,
`back()`, `actions()` and `leading()`. `leading()` is what the drawn header has before its title:
the back button while a page is below, and the shell's item (`NavRootItem`) on a stack's first
page, so a header of the app's own places it and builds no back button.

The bar is the theme's tallest control height and never under 48 points, on the page's fill with a
hairline under it, 12 points either side with a pointer and 16 on a touch screen, its title in the
theme's `title` type. The back button, while a page is below, is the library's ghost `IconButton`
with a `ChevronLeft` in the button's own ink, named "Back". On a phone the system header is the platform's and does not
follow the theme unless the app passes it the theme's `header.headerStyle` as `headerStyle` — the
fill and text color the desktop bar already wears.
