---
title: Progress
description: A determinate or indeterminate progress bar.
related: [spinner]
component: true
demo: progress
---

## Installation

```npm
npx shadcn-nsh@latest add progress
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Progress } from "shadcn-nsh/progress";
```

## Usage

```tsx
import {
  Progress,
  ProgressLabel,
  ProgressStep,
  ProgressSteps,
  ProgressValue,
  progressSweep,
} from "@/components/ui/progress";
```

```tsx
<Progress value={35} />
```

A Progress shows how far a task of known length has got; pass `indeterminate` while that length is
still unknown. For a wait with no end in sight, use a [Spinner](/components/spinner). For a
reading on a scale of its own — storage, battery, seats — use a `Progress` and pass `tone` from where
the reading stands.

## Composition

Use the following composition to build a `Progress` with steps:

```text
Progress
├── ProgressLabel
├── ProgressValue
└── ProgressSteps
    └── ProgressStep
```

## Examples

### Tone

```tsx
<Progress value={72} tone="neutral" />
<Progress value={72} tone="primary" />
<Progress value={72} tone="info" />
<Progress value={72} tone="warning" />
<Progress value={72} tone="success" />
<Progress value={72} tone="destructive" />
```

### Thin rail

```tsx
<Progress value={60} height={4} style={{ width: 240 }} />
```

### Indeterminate

```tsx
<Progress indeterminate style={{ width: 240 }} />
```

For several indeterminate bars that sweep together, make one shared sweep:

```tsx
const sweep = progressSweep();
<Progress indeterminate sweep={sweep} style={{ width: 240 }} />;
<Progress indeterminate sweep={sweep} style={{ width: 160 }} />;
```

### Label and value

```tsx
<Progress value={83} tone="success">
  <ProgressLabel>Library</ProgressLabel>
  <ProgressValue />
</Progress>
<Progress value={sent()}>
  <ProgressLabel>Sending 24 photos</ProgressLabel>
  <ProgressValue format={(value) => `${Math.round((value / 100) * 24)} of 24`} />
</Progress>
```

### Steps

```tsx
<View style={{ paddingHorizontal: progressStepSize() / 2 }}>
  <Progress value={(step() / 3) * 100} height={4} accessibilityLabel="Setup">
    <ProgressSteps>
      <ProgressStep state="done">Account</ProgressStep>
      <ProgressStep state="current">Profile</ProgressStep>
      <ProgressStep state="upcoming">Team</ProgressStep>
      <ProgressStep state="upcoming">Review</ProgressStep>
    </ProgressSteps>
  </Progress>
</View>
```

## API

`Progress` is a [`nsh/base` Progress](https://nsh.dev/elements/progress) in the library's look; every
base prop passes through. `height` sets the track and the fill, overriding the height and not the
theme's form — its shade and edge — the theme's track being 6 points in NSH Gallery and the themes
that extend it, 4 in Material, 3 in WinUI, 8 in Apple. `tone` is the fill's, or a function of the
reading; `trackClass` and `indicatorClass` instead colour the track and the fill, so
`<Progress trackClass="bg-destructive" />` works.

| Part               | Props                                                                                                                                       | Description                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `Progress`         | `height` (`number`, default the theme's track height), `tone` (`Tone \| (() => Tone)`, default the primary fill), `sweep` (`ProgressSweep`) | The bar; `class` and `style` dress the whole component, heading row included        |
| `ProgressLabel`    | `TextProps`-like, `children` (`string \| JSX.Element`)                                                                                      | The label above the rail; a string names the bar when `accessibilityLabel` is unset |
| `ProgressValue`    | `TextProps`-like, `format` (`(value: number) => string`)                                                                                    | The readout above the rail's end; muted, tabular figures, right-aligned             |
| `ProgressSteps`    | every `nsh` View prop                                                                                                                       | The row of marks over the bar, centred on it; a child of `Progress`                 |
| `ProgressStep`     | `state` (`"done" \| "current" \| "upcoming"`, default `upcoming`), `children` (a string is the label)                                       | One mark, its label under it                                                        |
| `ProgressStepMark` | `state` (`"done" \| "current" \| "upcoming"`, default `upcoming`)                                                                           | One mark, for a row of the app's own                                                |

### Progress

<!-- api:Progress -->

| Prop     | Type            | Default |
| -------- | --------------- | ------- |
| `height` | `number`        |         |
| `tone`   | `Live<Tone>`    |         |
| `sweep`  | `ProgressSweep` |         |

<!-- /api -->

`indeterminate` sweeps the fill across the rail on its own, then rests in the middle with reduced
motion. For several indeterminate bars moving in lockstep, make one sweep with `progressSweep()`
and pass it to each bar; the bars use that shared sweep instead of their own and stop it with the
component.

### ProgressLabel

<!-- api:ProgressLabel -->

| Prop       | Type                    | Default |
| ---------- | ----------------------- | ------- |
| `children` | `string \| JSX.Element` |         |

<!-- /api -->

`ProgressLabel` sits at the start of a heading row above the rail, in foreground ink at the control
label's size and regular weight. A string child also names the bar for screen readers when the
`Progress` has no `accessibilityLabel`; an element child is drawn as given, for a label with an icon
or a second line. `class` and `style` override the label's own look.

### ProgressValue

<!-- api:ProgressValue -->

| Prop     | Type                        | Default |
| -------- | --------------------------- | ------- |
| `format` | `(value: number) => string` |         |

<!-- /api -->

`ProgressValue` sits at the end of the heading row, right-aligned in muted ink with tabular figures.
It reads `value` and `indeterminate` from the `Progress`: an unknown length reads `—`, and a
known one reads `${Math.round(value)}%` unless `format` prints it another way. `class` and `style`
override its own look.

### ProgressStepMark

<!-- api:ProgressStepMark -->

| Prop    | Type                      | Default |
| ------- | ------------------------- | ------- |
| `state` | `Live<ProgressStepState>` |         |

<!-- /api -->

### ProgressStep

<!-- api:ProgressStep -->

| Prop       | Type                                | Default      |
| ---------- | ----------------------------------- | ------------ |
| `state`    | `"done" \| "current" \| "upcoming"` | `"upcoming"` |
| `children` | `string \| JSX.Element`             |              |

<!-- /api -->

A string child is the label under the mark and its name for screen readers. A `done` mark grows a
check in, the current one a ring and a dot, and the ring pops as it becomes current or done; with
reduced motion nothing moves. The row runs left to right whatever the reading direction, as the bar
fills. `value` stays the app's (0 at the first step, 100 at the last), as do Back and Next. The row
hangs half a mark (`progressStepSize()`) past each end of the bar, so give the `Progress` that room
at its sides.

`ProgressStepMark` and `progressStepSize()` stay exported for a row of your own.
