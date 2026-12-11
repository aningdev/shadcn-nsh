---
title: Progress
description: A determinate or indeterminate progress bar.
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
import { Progress, ProgressStep, ProgressSteps } from "@/components/ui/progress";
```

```tsx
<Progress value={35} />
```

A Progress shows how far a task of known length has got; pass `indeterminate` while that length is
still unknown. For a wait with no end in sight, use a [Spinner](/docs/components/spinner).

## Composition

Use the following composition to build a `Progress` with steps:

```text
Progress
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
const sweep = progressSweep();
<Progress indeterminate sweep={sweep} style={{ width: 240 }} />;
```

### Marker

```tsx
<Progress value={83} marker={90} />
<Progress value={92} marker={85} tone="warning" />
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
that extend it, 4 in Material, 3 in WinUI, 8 in Apple — and `marker` stands a 2-point hairline at
that percentage of the bar (0 to 100), on the bar's frame, so the track comes first in the bar's row
and a label of yours after it. `trackClass` and `indicatorClass` colour the
track and the fill, so `<Progress trackClass="bg-destructive" />` works, while the marker stays the
theme's foreground ink, which no class reaches.

| Part               | Props                                                                                                                                                                      | Description                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `Progress`         | `height` (`number`, default the theme's track height), `tone` (`Tone \| (() => Tone)`, default the primary fill), `sweep` (`ProgressSweep`), `marker` (`number`, 0 to 100) | The bar; `marker` stands a hairline at the limit                    |
| `ProgressSteps`    | every `nsh` View prop                                                                                                                                                      | The row of marks over the bar, centred on it; a child of `Progress` |
| `ProgressStep`     | `state` (`"done" \| "current" \| "upcoming"`, default `upcoming`), `children` (a string is the label)                                                                      | One mark, its label under it                                        |
| `ProgressStepMark` | `state` (`"done" \| "current" \| "upcoming"`, default `upcoming`)                                                                                                          | One mark, for a row of the app's own                                |

### Progress

<!-- api:Progress -->

| Prop     | Type            | Default |
| -------- | --------------- | ------- |
| `height` | `number`        |         |
| `tone`   | `Live<Tone>`    |         |
| `sweep`  | `ProgressSweep` |         |
| `marker` | `number`        |         |

<!-- /api -->

`indeterminate` sweeps the fill across the rail when it is given a `sweep` from `progressSweep()`;
make one per component and pass it to every bar that may be indeterminate.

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
