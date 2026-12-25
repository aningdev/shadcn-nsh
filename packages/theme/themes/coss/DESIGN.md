---
version: alpha
name: "coss ui"
description: "coss ui's default look: white and near-black neutrals, 10-point controls, 16-point cards and a one-line bevel inside every panel and field."
colors:
  scrim: "#00000052"
  light:
    background: "#ffffff"
    card: "#ffffff"
    popover: "#ffffff"
    muted: "#f5f5f5"
    foreground: "#262626"
    muted-foreground: "#656565"
    primary: "#262626"
    primary-foreground: "#fafafa"
    secondary: "#f5f5f5"
    accent: "#f5f5f5"
    border: "#00000014"
    line: "#00000014"
    input: "#0000001a"
    ring: "#a1a1a1"
    info: "#1447e6"
    success: "#007a55"
    warning: "#bb4d00"
    destructive: "#c10007"
    primary-ink: "#262626"
    primary-line: "#262626"
    card-foreground: "#262626"
    popover-foreground: "#262626"
    secondary-foreground: "#262626"
    accent-foreground: "#262626"
    chart-1: "#f54900"
    chart-2: "#009689"
    chart-3: "#104e64"
    chart-4: "#ffb900"
    chart-5: "#fe9a00"
  dark:
    background: "#141414"
    card: "#191919"
    popover: "#1d1d1d"
    muted: "#242424"
    foreground: "#f5f5f5"
    muted-foreground: "#8c8c8c"
    primary: "#f5f5f5"
    primary-foreground: "#262626"
    secondary: "#242424"
    accent: "#242424"
    border: "#ffffff0f"
    line: "#ffffff14"
    input: "#ffffff14"
    ring: "#737373"
    info: "#51a2ff"
    success: "#00d492"
    warning: "#ffb900"
    destructive: "#ff6467"
    primary-ink: "#f5f5f5"
    primary-line: "#f5f5f5"
    card-foreground: "#f5f5f5"
    popover-foreground: "#f5f5f5"
    secondary-foreground: "#f5f5f5"
    accent-foreground: "#f5f5f5"
    chart-1: "#1447e6"
    chart-2: "#00bc7d"
    chart-3: "#fe9a00"
    chart-4: "#ad46ff"
    chart-5: "#ff2056"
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
  control: 10px
  container: 16px
  modal: 16px
spacing:
  hit: 0px
  density:
    pad: 24px
    gap: 12px
  item:
    inset: 4px
    pad: 8px
    bleed: 4px
  control:
    padding: 12px
    gap: 8px
  height:
    sm: 28px
    md: 32px
    lg: 36px
  stroke:
    hairline: 1px
    control: 1px
  focus:
    width: 2px
    offset: 1px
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
    backgroundColor: "{colors.light.secondary}"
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
    backgroundColor: "{colors.light.background}"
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

# coss ui

## Overview

coss ui's default look: white and near-black neutrals, 10-point controls, 16-point cards and a one-line bevel inside every panel and field.

## Colors

- **`background`**: light `#ffffff`, dark `#141414`
- **`card`**: light `#ffffff`, dark `#191919`
- **`popover`**: light `#ffffff`, dark `#1d1d1d`
- **`muted`**: light `#f5f5f5`, dark `#242424`
- **`foreground`**: light `#262626`, dark `#f5f5f5`
- **`muted-foreground`**: light `#656565`, dark `#8c8c8c`
- **`primary`**: light `#262626`, dark `#f5f5f5`
- **`primary-foreground`**: light `#fafafa`, dark `#262626`
- **`secondary`**: light `#f5f5f5`, dark `#242424`
- **`accent`**: light `#f5f5f5`, dark `#242424`
- **`border`**: light `#00000014`, dark `#ffffff0f`
- **`line`**: light `#00000014`, dark `#ffffff14`
- **`input`**: light `#0000001a`, dark `#ffffff14`
- **`ring`**: light `#a1a1a1`, dark `#737373`
- **`info`**: light `#1447e6`, dark `#51a2ff`
- **`success`**: light `#007a55`, dark `#00d492`
- **`warning`**: light `#bb4d00`, dark `#ffb900`
- **`destructive`**: light `#c10007`, dark `#ff6467`
- **`primary-ink`**: light `#262626`, dark `#f5f5f5`
- **`primary-line`**: light `#262626`, dark `#f5f5f5`
- **`card-foreground`**: light `#262626`, dark `#f5f5f5`
- **`popover-foreground`**: light `#262626`, dark `#f5f5f5`
- **`secondary-foreground`**: light `#262626`, dark `#f5f5f5`
- **`accent-foreground`**: light `#262626`, dark `#f5f5f5`
- **`chart-1`**: light `#f54900`, dark `#1447e6`
- **`chart-2`**: light `#009689`, dark `#00bc7d`
- **`chart-3`**: light `#104e64`, dark `#fe9a00`
- **`chart-4`**: light `#ffb900`, dark `#ad46ff`
- **`chart-5`**: light `#fe9a00`, dark `#ff2056`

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

Shadows stay at 5%: a one-point drop under cards and fields, a wide one under popups. The bevel is a dark line at the foot in light and a light line at the top in dark.

## Shapes

- Radii: `radius-md` (control) 10px, `radius-lg` (container) 16px, `radius-xl` (modal) 16px; theme.json `radius` equals `radius-md` (`curve: "circular"`).

## Motion & Micro-interaction

- Press scale: `1`, instant transition: 120ms `out-cubic`, theme switch: `fade` (200ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Keep the bevel with the drop: together they lift a white panel off a white page.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not add accent colour to neutral controls; status colours carry status only.
