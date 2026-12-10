---
title: Stat
description: A label above a value for metric grids.
component: true
demo: stat
---

## Installation

```npm
npx shadcn-nsh@latest add stat
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Stat } from "shadcn-nsh/stat";
```

## Usage

A stat is a muted label above a larger value, for grids of figures. `StatGroup` wraps several onto
one row and each stat in it shares that row.

```tsx
import { Stat, StatGroup } from "@/components/ui/stat";
```

```tsx
<Stat label="Users" value="12.4k" />
```

## Composition

Use the following composition to build a `StatGroup`:

```text
StatGroup
└── Stat
```

## Examples

### Tone

```tsx
<Stat label="Users" value="12.4k" tone="neutral" />
<Stat label="Latency" value="42 ms" tone="primary" />
<Stat label="Queue" value="3" tone="info" />
<Stat label="Errors" value="0.2%" tone="warning" />
<Stat label="Failures" value="2" tone="destructive" />
<Stat label="Growth" value="+8.1%" tone="success" />
<Stat label="Churn" value="−1.2%" tone="destructive" />
```

### Truncate

```tsx
<Stat label="Display" value="MacBook Pro 16-inch, 2024" truncate />
```

### Unit and note

```tsx
<Stat label="Latency" value="42" unit="ms" note="p95" tone="primary" />
```

### A row

```tsx
<StatGroup class="border-line border-t pt-3">
  <Stat label="Open" value="182.40" />
  <Stat label="High" value="184.10" />
</StatGroup>
```

### A trend beside a figure

```tsx
<View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
  <Stat label="Composite" value="4,182.60" note="+11.80 today" tone="success" />
  <View style={{ width: 104, height: 38 }}>
    <Plot
      data={minutes}
      y="price"
      yScale={{ type: "linear", domain: [lo, hi] }}
      interactive={false}
      style={{ width: 104, height: 38 }}
    >
      <Area curve="natural" backgroundStyle={plotWash(colors.success, 0.2)} />
      <Grid y={[previousClose]} style={plotReference(colors.mutedForeground)} />
      <Line curve="natural" style={{ stroke: colors.success, strokeWidth: 1.75 }} />
    </Plot>
    <View
      style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, pointerEvents: "none" }}
    >
      <Plot
        data={[minutes[minutes.length - 1]]}
        y="price"
        yScale={{ type: "linear", domain: [lo, hi] }}
        interactive={false}
        style={{ width: 104, height: 38 }}
      >
        <Dot
          value="price"
          r={5.5}
          style={{ fill: "transparent", stroke: alpha(colors.success, 0.4), strokeWidth: 1.5 }}
        />
        <Dot value="price" r={2.5} style={{ fill: colors.success }} />
      </Plot>
    </View>
  </View>
</View>
```

## API

No `nsh/base` counterpart: a gallery atom. Every view prop passes through.

| Part        | Props                                                                     | Description                                                                                            |
| ----------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `Stat`      | `label`, `value`, `unit`, `note`, `tone`, `truncate`, and every view prop | A muted label over a larger value; `tone` colors the value, `truncate` keeps a long value to one line. |
| `StatGroup` | —                                                                         | A wrapping row of stats, 12 points apart.                                                              |

### Stat

<!-- api:Stat -->

| Prop         | Type         | Default |
| ------------ | ------------ | ------- |
| `label`      | `string`     |         |
| `value`      | `string`     |         |
| `unit`       | `string`     |         |
| `note`       | `string`     |         |
| `tone`       | `Live<Tone>` |         |
| `truncate`   | `boolean`    |         |
| `labelClass` | `string`     |         |
| `valueClass` | `string`     |         |
| `unitClass`  | `string`     |         |
| `noteClass`  | `string`     |         |
| `selectable` | `boolean`    | `true`  |

<!-- /api -->

The label, value, unit and note select as one block; `selectable={false}` leaves them to the
platform, for a figure inside a row that is itself pressable. `labelClass`, `valueClass`, `unitClass`
and `noteClass` restyle each line's ink, over a `tone`; type, weight and truncation stay styles.

### StatGroup

The hairline above a chart's figures is the group's `class`, not the default. A figure inside takes a share of the row from a 108-point basis, so give one a `style` width when it should not.
