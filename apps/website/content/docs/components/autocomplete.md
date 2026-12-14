---
title: Autocomplete
description: A text field that suggests as you type — the value is the text, choosing a suggestion fills it, and async sources drop stale answers.
component: true
demo: autocomplete
---

## Installation

```npm
npx shadcn-nsh@latest add autocomplete
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "shadcn-nsh/autocomplete";
```

## Usage

```tsx
import {
  Autocomplete,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@/components/ui/autocomplete";
```

```tsx
<Autocomplete placeholder="Search fruit" onValueChange={(next) => setText(next)}>
  <AutocompleteInput accessibilityLabel="Fruit" />
  <AutocompleteList>
    <AutocompleteItem value="apple" label="Apple" description="Pome fruit" />
    <AutocompleteItem value="banana" label="Banana" />
  </AutocompleteList>
</Autocomplete>
```

`Autocomplete` is a free-text field whose value is the text itself, not a chosen option: typing keeps
whatever the user writes, and picking a suggestion fills its `label` into the field. The text is
controlled with `value` / `defaultValue` and reported through `onValueChange(value, details)`;
`details.reason` is `"itemPress"` when a suggestion filled it and `"none"` for typing. `onSelect(option)`
fires only when a suggestion is picked, with the full `AutocompleteOption` (`value`, `label`,
`description`, `keywords`, `disabled`).

Suggestions are given as root `items` — strings or `AutocompleteOption` objects — or declaratively
as `AutocompleteItem` children. Matching is case- and diacritic-insensitive, ranks exact, prefix,
word-start, substring and subsequence matches, and highlights the matched ranges in the row; a
`description` or `keywords` match also makes the row a suggestion. Empty text lists every suggestion.

An async source is a `load(query, { signal })` function: the field debounces typing (`debounce`,
default 200 ms), aborts the previous request when the query changes, and ignores a stale answer even
if the loader does not. `minLength` keeps short queries from loading. The list reports `loading`,
`empty` and `error` states and announces them; `loadingText`, `emptyText` and `errorText` override
their copy, or `AutocompleteStatus` and `AutocompleteEmpty` supply your own content.

## Composition

Use the following composition to build an `Autocomplete`:

```text
Autocomplete
├── AutocompleteInput
└── AutocompleteList
    ├── AutocompleteItem
    ├── AutocompleteEmpty
    └── AutocompleteStatus
```

## Examples

### Disabled

```tsx
<Autocomplete defaultValue="Apple" disabled>
  <AutocompleteInput accessibilityLabel="Fruit" />
  <AutocompleteList>
    <AutocompleteItem value="apple" label="Apple" />
  </AutocompleteList>
</Autocomplete>
```

### Static suggestions

```tsx
<Autocomplete placeholder="Search fruit">
  <AutocompleteInput accessibilityLabel="Fruit" />
  <AutocompleteList>
    <AutocompleteItem value="apple" label="Apple" description="Pome fruit" keywords={["orchard"]} />
    <AutocompleteItem value="banana" label="Banana" description="Tropical fruit" />
    <AutocompleteEmpty>No fruit matches</AutocompleteEmpty>
  </AutocompleteList>
</Autocomplete>
```

### Async source

```tsx
<Autocomplete
  load={async (query, { signal }) => {
    const response = await fetch(`/api/fruit?q=${encodeURIComponent(query)}`, { signal });
    return response.json();
  }}
  debounce={200}
  minLength={1}
  loadingText="Loading suggestions…"
  errorText="Suggestions could not be loaded"
>
  <AutocompleteInput accessibilityLabel="Fruit" />
  <AutocompleteList>
    <AutocompleteStatus />
  </AutocompleteList>
</Autocomplete>
```

### Free text is kept

```tsx
<Autocomplete defaultValue="a custom answer" placeholder="Anything goes">
  <AutocompleteInput accessibilityLabel="Answer" />
  <AutocompleteList>
    <AutocompleteItem value="apple" label="Apple" />
  </AutocompleteList>
</Autocomplete>
```

### Controlled with a picked suggestion

```tsx
const text = signal("");
const picked = signal("");

<Autocomplete
  value={text()}
  onValueChange={(next) => text.set(next)}
  onSelect={(option) => picked.set(option.value)}
>
  <AutocompleteInput accessibilityLabel="Fruit" />
  <AutocompleteList>
    <AutocompleteItem value="apple" label="Apple" />
    <AutocompleteItem value="banana" label="Banana" />
  </AutocompleteList>
</Autocomplete>;
```

## API

The root accepts `nsh` View props, and `AutocompleteInput` passes every `Input` prop through except
the value, focus, disabled and placeholder props the root owns. Style props go over the look's. The
list is a popup anchored to the field on pointer screens and a sheet on touch screens, using the
library's list look; the input exposes `accessibilityControls` and the active descendant to assistive
technology, and the loading, empty and error messages are live regions.

| Part                 | Props                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Description                                           |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `Autocomplete`       | `value`: `string`, `defaultValue`: `string`, `onValueChange(value, details)`, `onSelect(option)`, `items`: `(string \| AutocompleteOption)[]`, `load`: `(query, { signal }) => Promise<AutocompleteOption[]>`, `debounce`: `number`, `minLength`: `number`, `open`: `boolean \| null`, `defaultOpen`: `boolean`, `onOpenChange(open, details)`, `disabled`: `boolean`, `placeholder`: `string`, `emptyText`: `string`, `loadingText`: `string`, `errorText`: `string` | The root that owns the text, suggestions and feedback |
| `AutocompleteInput`  | `Input` props, `placeholder`: `string`, `onFocus`, `onBlur`                                                                                                                                                                                                                                                                                                                                                                                                           | The text field, placed as the popup's trigger         |
| `AutocompleteList`   | `side`, `align`, `sideOffset`, `collisionPadding`, `listMinWidth`: `number`, `maxHeight`: `number`, `children`                                                                                                                                                                                                                                                                                                                                                        | The popup list of suggestions and feedback            |
| `AutocompleteItem`   | `value`: `string`, `label`: `string`, `description`: `string`, `keywords`: `string[]`, `disabled`: `boolean`, `children`: `string`                                                                                                                                                                                                                                                                                                                                    | A declarative suggestion                              |
| `AutocompleteEmpty`  | `children`: `string \| JSX.Element`                                                                                                                                                                                                                                                                                                                                                                                                                                   | The empty-list message and announcement               |
| `AutocompleteStatus` | `children`: `string \| JSX.Element`                                                                                                                                                                                                                                                                                                                                                                                                                                   | The loading and error message and announcement        |

### Autocomplete

<!-- api:Autocomplete -->

| Prop            | Type                                                                            | Default |
| --------------- | ------------------------------------------------------------------------------- | ------- |
| `value`         | `string`                                                                        |         |
| `defaultValue`  | `string`                                                                        |         |
| `onValueChange` | `(value: string, details: ChangeDetails<AutocompleteChangeReason>) => void`     |         |
| `onSelect`      | `(option: AutocompleteOption) => void`                                          |         |
| `open`          | `boolean \| null`                                                               |         |
| `defaultOpen`   | `boolean`                                                                       |         |
| `onOpenChange`  | `(open: boolean, details: ChangeDetails<AutocompleteOpenChangeReason>) => void` |         |
| `items`         | `readonly (string \| AutocompleteOption)[]`                                     |         |
| `load`          | `AutocompleteLoader`                                                            |         |
| `debounce`      | `number`                                                                        | `200`   |
| `minLength`     | `number`                                                                        | `0`     |
| `disabled`      | `boolean`                                                                       |         |
| `placeholder`   | `string`                                                                        |         |
| `emptyText`     | `string`                                                                        |         |
| `loadingText`   | `string`                                                                        |         |
| `errorText`     | `string`                                                                        |         |
| `children`      | `JSX.Element`                                                                   |         |

<!-- /api -->

### AutocompleteInput

<!-- api:AutocompleteInput -->

| Prop          | Type         | Default |
| ------------- | ------------ | ------- |
| `placeholder` | `string`     |         |
| `onFocus`     | `() => void` |         |
| `onBlur`      | `() => void` |         |

<!-- /api -->

### AutocompleteList

<!-- api:AutocompleteList -->

| Prop           | Type          | Default |
| -------------- | ------------- | ------- |
| `listMinWidth` | `number`      |         |
| `maxHeight`    | `number`      |         |
| `children`     | `JSX.Element` |         |

<!-- /api -->

### AutocompleteItem

<!-- api:AutocompleteItem -->

| Prop       | Type     | Default |
| ---------- | -------- | ------- |
| `value`    | `string` |         |
| `children` | `string` |         |

<!-- /api -->

### AutocompleteEmpty

<!-- api:AutocompleteEmpty -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

### AutocompleteStatus

<!-- api:AutocompleteStatus -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

`AutocompleteOption` has `value`, optional `label` (the text shown and filled in, defaulting to
`value`), `description`, `keywords` and `disabled`. A string item stands for an option whose value
and label are the string. A disabled suggestion is skipped by the keys and tells no press.

The list is built on the library's `Popover` and `lib/collection` rather than base `Combobox`:
`Combobox`'s `query` filters its options while its value is the chosen option, whereas here the
value is the typed text and free text is kept, so the popup, list walk and suggestion registration
come from the library's own parts. Typing opens the list and marks the input focused; choosing a
suggestion fills its label, closes the list and calls `onSelect`. With an async source, the field
starts a debounced load on every query change, aborts the request in flight, and drops any answer
that no longer matches the latest query.
