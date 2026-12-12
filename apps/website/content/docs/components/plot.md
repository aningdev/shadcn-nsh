---
title: Plot
description: Chart colors, grid, cross line and tooltip for nsh/base/plot.
component: true
demo: plot
---

## Installation

```npm
npx shadcn-nsh@latest add plot
```

As a TSX module, added once per app — nothing is copied into it:

```sh
nsh add github:aningdev/shadcn-nsh
```

```tsx
import { Plot } from "shadcn-nsh/plot";
```

## Usage

Rows in and a chart out, colored by the theme: the marks are [`nsh/base/plot`](https://nsh.dev/elements/plot),
and this library hands them the chart's colors, the grid, the cross line and the hover dot.

```tsx
import { Bar, Grid } from "nsh/base/plot";

import { Plot, seriesColor, plotGrid } from "@/components/ui/plot";
```

```tsx
<Plot data={rows} xScale={{ type: "band" }} style={{ height: 160 }}>
  <Grid y={[0, 50, 100]} style={plotGrid()} />
  <Bar value="online" style={{ fill: seriesColor(0) }} />
</Plot>
```

## Examples

### Legend

```tsx
<Legend color={seriesColor(0)} label="Revenue" value="42%" />
<Legend color={seriesColor(1)} label="Costs" />
```

### Line and area

```tsx
<Plot data={rows} y="price" yScale={{ type: "linear", domain: [40, 55] }}>
  <Grid style={plotGrid()} />
  <Grid style={plotBaseline()} />
  <Area backgroundStyle={plotWash(seriesColor(0))} style={{ fill: "transparent" }} />
  <Line
    style={{ stroke: seriesColor(0), strokeWidth: 2 }}
    hoverDotStyle={plotHoverDot(seriesColor(0))}
  />
</Plot>
```

### Cross line

```tsx
<Plot data={rows} xScale={{ type: "band" }} crossLine="band" style={{ height: 160 }}>
  <Bar value="online" style={{ fill: seriesColor(0) }} />
</Plot>

<Plot data={rows} y="price" crossLine={false}>
  <Line style={{ stroke: seriesColor(0), strokeWidth: 2 }} />
</Plot>
```

### Axis labels

```tsx
<PlotAxis placement="right" tickValues={[40, 48, 55]} labelStyle={plotAxisText()} />
```

### A sparkline

```tsx
<View style={{ width: 104, height: 38 }}>
  <Plot
    data={rows}
    y="price"
    yScale={{ type: "linear", domain: [lo, hi] }}
    interactive={false}
    style={{ width: 104, height: 38 }}
  >
    <Area curve="natural" backgroundStyle={plotWash(tone, 0.2)} />
    <Grid y={[previousClose]} style={plotReference(colors.mutedForeground)} />
    <Line curve="natural" style={{ stroke: tone, strokeWidth: 1.75 }} />
  </Plot>
  <View
    style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, pointerEvents: "none" }}
  >
    <Plot
      data={[rows[rows.length - 1]]}
      y="price"
      yScale={{ type: "linear", domain: [lo, hi] }}
      interactive={false}
      style={{ width: 104, height: 38 }}
    >
      <Dot
        value="price"
        r={5.5}
        style={{ fill: "transparent", stroke: alpha(tone, 0.4), strokeWidth: 1.5 }}
      />
      <Dot value="price" r={2.5} style={{ fill: tone }} />
    </Plot>
  </View>
</View>
```

### Bars and a donut

```tsx
<Plot
  data={sales}
  band
  xScale={{ paddingInner: 0.3, paddingOuter: 0.15, maxBandWidth: 56 }}
  yScale={{ type: "linear", domain: [0, 130] }}
  style={{ height: 200 }}
>
  <Grid y={[40, 80, 120]} style={plotGrid()} />
  <Grid y={[0]} style={plotBaseline()} />
  <Bar value="online" stack="sales" />
  <Bar value="store" stack="sales" />
</Plot>
```

```tsx
<View style={{ width: 132, height: 132 }}>
  <Plot data={regions} style={{ width: 132, height: 132 }}>
    <Pie
      value="revenue"
      innerRadius="62%"
      outerRadius={58}
      padAngle={2 / 58}
      cornerRadius={3}
      sliceClass={(_, i) => fills[i % fills.length]}
    />
  </Plot>
  <View
    style={{
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <Text style={{ fontSize: 11, color: colors.mutedForeground }}>Total</Text>
    <Text style={{ fontSize: 17, fontWeight: "600" }}>{money(total)}</Text>
  </View>
</View>
```

### Candles with volume

```tsx
<Plot
  data={days}
  xScale={bands}
  yScale={{ type: "linear", domain: [low, high] }}
  style={{ height: 150, marginRight: 40 }}
>
  <Grid y={[low + (high - low) / 3, low + ((high - low) * 2) / 3]} style={plotGrid()} />
  <Grid y={[low]} style={plotBaseline()} />
  <Rule value="high" base="low" color="dir" />
  <Bar value="close" base="open" color="dir" cornerRadii={1} />
  <PlotAxis placement="right" tickValues={[low, (low + high) / 2, high]} labelStyle={plotAxisText()} />
</Plot>

<Plot
  data={days}
  xScale={bands}
  yScale={{ type: "linear", domain: [0, volumeTop] }}
  style={{ height: 46, marginRight: 40 }}
>
  <Bar value="volume" color="dir" cornerRadii={1} />
  <PlotAxis placement="right" tickValues={[0, volumeTop / 2, volumeTop]} format={(v) => `${v}M`} labelStyle={plotAxisText()} />
  <PlotAxis tickValues={[0, 7, 15, 23]} format={(i) => `Day ${i + 1}`} labelStyle={plotAxisText()} />
</Plot>
```

## API

`Plot` wears the library's hover parts: the cross line under the pointer — the text color at 22%,
`"band"` a soft band the width of a bar's, `false` none — and a 10-point ringed dot. Every prop of
[`nsh/base/plot` Plot](https://nsh.dev/elements/plot) passes through, `crossLineClass` and
`crossLineStyle` too, which go over the look. `Legend` is a colored square and label beside a chart.

| Part     | Props                                                       | Description                                                 |
| -------- | ----------------------------------------------------------- | ----------------------------------------------------------- |
| `Plot`   | `crossLine` (`false \| "line" \| "band"`, default `"line"`) | The cross line under the pointer; a mark styles its own dot |
| `Legend` |                                                             | A colored square and label beside a chart                   |

### Plot

<!-- api:Plot -->

| Prop        | Type                        | Default  |
| ----------- | --------------------------- | -------- |
| `crossLine` | `false \| "line" \| "band"` | `"line"` |

<!-- /api -->

`interactive={false}` leaves out the cross line and the hover dot, for a sparkline whose `lo` and `hi`
pad the domain past the range — some 16% with a 0.2 floor — so the newest point's ring is not
clipped at either end, and whose `tone` is the theme's up or down role. A `Treemap` or a `Bar` label
whose cell's color is dark carries `data-dark`, so `labelClass` names both inks —
`text-foreground data-dark:text-background dark:data-dark:text-foreground`, the page's own ink on a dark cell; keep a
scale's midpoint opaque, or a fill mixed with the background reads dark and every label takes the
light ink. A donut's hole
figure is a view placed over the plot, not a label it writes, and a second `Plot` under the first
shares its band scale and `colorScale` to line up with it. An app that draws marks of its own takes
the looks — `seriesColor(i)` and `seriesColors()` (the five `chart-1`…`chart-5`, the primary's lead
first), `categoryColors()`, `plotGrid()`, `plotBaseline()`, `plotReference(color)`,
`plotAxisText()`, `plotHoverDot(color)`, `plotTooltip()`, `plotTooltipTitle()` and `plotWash()` —
since `Plot` exposes neither its scales nor a canvas to paint on.
