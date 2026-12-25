---
version: alpha
name: "Solid Glass"
description: "Solid Glass: near-solid panes told apart by a lit top rim, a thin edge and their thickness, over a cool grey page with monochrome controls."
colors:
  scrim: "#0000001a"
  light:
    background: "#e4e6eb"
    card: "#eff1f5"
    popover: "#f9fafc"
    muted: "#dbdee3"
    foreground: "#0d0d0d"
    muted-foreground: "#5b5b5b"
    primary: "#161616"
    primary-foreground: "#fafafa"
    secondary: "#d5d7dd"
    accent: "#d5d7dd"
    border: "#292e3821"
    line: "#292e3821"
    input: "#292e3826"
    ring: "#9e9e9e"
    info: "#0060c1"
    success: "#05773b"
    warning: "#a85500"
    destructive: "#d90007"
    primary-ink: "#161616"
    primary-line: "#161616"
    card-foreground: "#0d0d0d"
    popover-foreground: "#0d0d0d"
    secondary-foreground: "#0d0d0d"
    accent-foreground: "#0d0d0d"
    chart-1: "#9e9e9e"
    chart-2: "#6f6f6f"
    chart-3: "#525252"
    chart-4: "#3a3a3a"
    chart-5: "#262626"
  dark:
    background: "#0d0d0d"
    card: "#1d1d1d"
    popover: "#1b1b1b"
    muted: "#252525"
    foreground: "#fafafa"
    muted-foreground: "#a4a4a4"
    primary: "#ebebeb"
    primary-foreground: "#121212"
    secondary: "#2c2c2c"
    accent: "#292929"
    border: "#ffffff1c"
    line: "#ffffff1c"
    input: "#ffffff21"
    ring: "#696969"
    info: "#73b6fa"
    success: "#4ac777"
    warning: "#f79c40"
    destructive: "#ff6467"
    primary-ink: "#ebebeb"
    primary-line: "#ebebeb"
    card-foreground: "#fafafa"
    popover-foreground: "#fafafa"
    secondary-foreground: "#fafafa"
    accent-foreground: "#fafafa"
    chart-1: "#ebebeb"
    chart-2: "#c7c7c7"
    chart-3: "#9b9b9b"
    chart-4: "#747474"
    chart-5: "#525252"
typography:
  caption:
    fontSize: 11px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  detail:
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  body:
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label:
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  title:
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  headline:
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  display:
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
rounded:
  control: 11px
  container: 20px
  modal: 20px
spacing:
  hit: 0px
  density:
    pad: 16px
    gap: 12px
  item:
    inset: 4px
    pad: 8px
    bleed: 4px
  control:
    padding: 8px
    gap: 8px
  height:
    sm: 28px
    md: 32px
    lg: 36px
  stroke:
    hairline: 1px
    control: 1px
  focus:
    width: 3px
    offset: 0px
  icon:
    sm: 12px
    md: 16px
    lg: 20px
motion:
  instant:
    duration: 120ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  fast:
    duration: 180ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  base:
    duration: 240ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  slow:
    duration: 360ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  slower:
    duration: 500ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
components:
  button-primary:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "{spacing.height.md}"
    padding: "{spacing.density.gap}"
  button-secondary:
    backgroundColor: "#f5f6f8"
    textColor: "{colors.light.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "{spacing.height.md}"
    padding: "{spacing.density.gap}"
  card:
    backgroundColor: "{colors.light.card}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.container}"
    padding: "{spacing.density.pad}"
  input-field:
    backgroundColor: "#f4f5f7"
    textColor: "{colors.light.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "{spacing.height.md}"
    padding: "{spacing.control.padding}"
  menu-popover:
    backgroundColor: "{colors.light.popover}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.container}"
    padding: "{spacing.control.padding}"
  dialog:
    backgroundColor: "{colors.light.popover}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.modal}"
    padding: "{spacing.density.pad}"
  tooltip:
    backgroundColor: "{colors.light.popover}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.detail}"
    rounded: "{rounded.container}"
---

# Solid Glass

## Overview

Solid Glass: near-solid panes told apart by a lit top rim, a thin edge and their thickness, over a cool grey page with monochrome controls.

## Colors

- **`background`**: light `#e4e6eb`, dark `#0d0d0d`
- **`card`**: light `#eff1f5`, dark `#1d1d1d`
- **`popover`**: light `#f9fafc`, dark `#1b1b1b`
- **`muted`**: light `#dbdee3`, dark `#252525`
- **`foreground`**: light `#0d0d0d`, dark `#fafafa`
- **`muted-foreground`**: light `#5b5b5b`, dark `#a4a4a4`
- **`primary`**: light `#161616`, dark `#ebebeb`
- **`primary-foreground`**: light `#fafafa`, dark `#121212`
- **`secondary`**: light `#d5d7dd`, dark `#2c2c2c`
- **`accent`**: light `#d5d7dd`, dark `#292929`
- **`border`**: light `#292e3821`, dark `#ffffff1c`
- **`line`**: light `#292e3821`, dark `#ffffff1c`
- **`input`**: light `#292e3826`, dark `#ffffff21`
- **`ring`**: light `#9e9e9e`, dark `#696969`
- **`info`**: light `#0060c1`, dark `#73b6fa`
- **`success`**: light `#05773b`, dark `#4ac777`
- **`warning`**: light `#a85500`, dark `#f79c40`
- **`destructive`**: light `#d90007`, dark `#ff6467`
- **`primary-ink`**: light `#161616`, dark `#ebebeb`
- **`primary-line`**: light `#161616`, dark `#ebebeb`
- **`card-foreground`**: light `#0d0d0d`, dark `#fafafa`
- **`popover-foreground`**: light `#0d0d0d`, dark `#fafafa`
- **`secondary-foreground`**: light `#0d0d0d`, dark `#fafafa`
- **`accent-foreground`**: light `#0d0d0d`, dark `#fafafa`
- **`chart-1`**: light `#9e9e9e`, dark `#ebebeb`
- **`chart-2`**: light `#6f6f6f`, dark `#c7c7c7`
- **`chart-3`**: light `#525252`, dark `#9b9b9b`
- **`chart-4`**: light `#3a3a3a`, dark `#747474`
- **`chart-5`**: light `#262626`, dark `#525252`

## Typography

- `theme.json` writes `font-sans: system-ui` and `font-mono: monospace`.
- **`caption`**: 11px / 16px, weight 400, letter-spacing 0px
- **`detail`**: 12px / 16px, weight 400, letter-spacing 0px
- **`body`**: 13px / 20px, weight 400, letter-spacing 0px
- **`label`**: 14px / 20px, weight 500, letter-spacing 0px
- **`title`**: 16px / 24px, weight 600, letter-spacing 0px
- **`headline`**: 20px / 28px, weight 600, letter-spacing 0px
- **`display`**: 26px / 32px, weight 600, letter-spacing 0px

## Layout

- Control heights (pointer): 28px / 32px / 36px; touch hit target: 44px.

## Elevation & Depth

Depth is thickness: a pane carries a bright top rim, an edge line and one long soft shade; a groove carries the same light the other way round.

## Shapes

- Radii: `radius-md` (control) 11px, `radius-lg` (container) 20px, `radius-xl` (modal) 20px; theme.json `radius` equals `radius-md` (`curve: "circular"`).

## Motion & Micro-interaction

- Press scale: `1`, instant transition: 120ms `out-cubic`, theme switch: `fade` (200ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Read hovered, chosen and held as one neutral state layer.
- **Do:** Cut switches, sliders and tab trays into the page with the `inset` shade.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not raise the transparency: a popup keeps its fill at 96%.
