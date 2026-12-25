---
version: alpha
name: Bisel
description: "Bisel: warm paper, machined bevels on raised controls and capsule buttons, flat outlined fields, and soft flat cards."
colors:
  scrim: "#00000073"
  light:
    background: "#f6f5f2"
    card: "#fffffe"
    popover: "#fffffe"
    muted: "#f1efeb"
    foreground: "#1b1a18"
    muted-foreground: "#56534d"
    primary: "#1b70a2"
    primary-foreground: "#ffffff"
    secondary: "#ffffff"
    accent: "#e7f1f9"
    border: "#d3cfc7"
    line: "#0000002e"
    input: "#8d897f"
    ring: "#1b70a2"
    info: "#9374c4"
    success: "#1c7a4e"
    warning: "#8a5a01"
    destructive: "#b3261e"
    primary-ink: "#005b8c"
    primary-line: "#1b70a2"
    card-foreground: "#1b1a18"
    popover-foreground: "#1b1a18"
    secondary-foreground: "#1b1a18"
    accent-foreground: "#1b1a18"
    chart-1: "#1b70a2"
    chart-2: "#8e897f"
    chart-3: "#e7f2fa"
    chart-4: "#9374c4"
    chart-5: "#6d3800"
  dark:
    background: "#111213"
    card: "#1a1b1d"
    popover: "#1a1b1d"
    muted: "#25272b"
    foreground: "#ecebe8"
    muted-foreground: "#b8b5af"
    primary: "#2173a6"
    primary-foreground: "#ffffff"
    secondary: "#25272b"
    accent: "#162d3d"
    border: "#3f4247"
    line: "#ffffff24"
    input: "#6c6f76"
    ring: "#509dd2"
    info: "#c6aaf6"
    success: "#5cc28f"
    warning: "#e0a83a"
    destructive: "#f07a72"
    primary-ink: "#86c2ee"
    primary-line: "#2173a6"
    card-foreground: "#ecebe8"
    popover-foreground: "#ecebe8"
    secondary-foreground: "#ecebe8"
    accent-foreground: "#ecebe8"
    chart-1: "#509dd2"
    chart-2: "#74716b"
    chart-3: "#162d3d"
    chart-4: "#c6aaf6"
    chart-5: "#a16225"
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
  control: 14px
  container: 14px
  modal: 20px
spacing:
  hit: 0px
  density:
    pad: 12px
    gap: 12px
  item:
    inset: 4px
    pad: 8px
    bleed: 4px
  control:
    padding: 16px
    gap: 8px
  height:
    sm: 32px
    md: 36px
    lg: 44px
  stroke:
    hairline: 1px
    control: 1px
  focus:
    width: 2px
    offset: 2px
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
    duration: 150ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  base:
    duration: 260ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  slow:
    duration: 440ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  slower:
    duration: 440ms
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
    backgroundColor: "{colors.light.card}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "{spacing.height.md}"
    padding: "{spacing.control.padding}"
  menu-popover:
    backgroundColor: "{colors.light.card}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.container}"
    padding: "{spacing.control.padding}"
  dialog:
    backgroundColor: "{colors.light.card}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.modal}"
    padding: "{spacing.density.pad}"
  tooltip:
    backgroundColor: "{colors.light.card}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.detail}"
    rounded: "{rounded.container}"
---

# Bisel

## Overview

Bisel: warm paper, machined bevels on raised controls and capsule buttons, flat outlined fields, and soft flat cards.

## Colors

- **`background`**: light `#f6f5f2`, dark `#111213`
- **`card`**: light `#fffffe`, dark `#1a1b1d`
- **`popover`**: light `#fffffe`, dark `#1a1b1d`
- **`muted`**: light `#f1efeb`, dark `#25272b`
- **`foreground`**: light `#1b1a18`, dark `#ecebe8`
- **`muted-foreground`**: light `#56534d`, dark `#b8b5af`
- **`primary`**: light `#1b70a2`, dark `#2173a6`
- **`primary-foreground`**: light `#ffffff`, dark `#ffffff`
- **`secondary`**: light `#ffffff`, dark `#25272b`
- **`accent`**: light `#e7f1f9`, dark `#162d3d`
- **`border`**: light `#d3cfc7`, dark `#3f4247`
- **`line`**: light `#0000002e`, dark `#ffffff24`
- **`input`**: light `#8d897f`, dark `#6c6f76`
- **`ring`**: light `#1b70a2`, dark `#509dd2`
- **`info`**: light `#9374c4`, dark `#c6aaf6`
- **`success`**: light `#1c7a4e`, dark `#5cc28f`
- **`warning`**: light `#8a5a01`, dark `#e0a83a`
- **`destructive`**: light `#b3261e`, dark `#f07a72`
- **`primary-ink`**: light `#005b8c`, dark `#86c2ee`
- **`primary-line`**: light `#1b70a2`, dark `#2173a6`
- **`card-foreground`**: light `#1b1a18`, dark `#ecebe8`
- **`popover-foreground`**: light `#1b1a18`, dark `#ecebe8`
- **`secondary-foreground`**: light `#1b1a18`, dark `#ecebe8`
- **`accent-foreground`**: light `#1b1a18`, dark `#ecebe8`
- **`chart-1`**: light `#1b70a2`, dark `#509dd2`
- **`chart-2`**: light `#8e897f`, dark `#74716b`
- **`chart-3`**: light `#e7f2fa`, dark `#162d3d`
- **`chart-4`**: light `#9374c4`, dark `#c6aaf6`
- **`chart-5`**: light `#6d3800`, dark `#a16225`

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

- Control heights (pointer): 32px / 36px / 44px; touch hit target: 44px.

## Elevation & Depth

Cards lie flat with a hairline and a short drop; only controls carry the cut bevel, and floating layers take the deeper soft shadow.

## Shapes

- Radii: `radius-md` (control) 14px, `radius-lg` (container) 14px, `radius-xl` (modal) 20px; theme.json `radius` equals `radius-md` (`curve: "circular"`).

## Motion & Micro-interaction

- Press scale: `0.96`, instant transition: 120ms `out-cubic`, theme switch: `fade` (200ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Keep fields flat and outlined; focus is the accent edge plus its soft halo.
- **Do:** Use capsule buttons for all button sizes; keep cards at 14 pt and dialogs at 20 pt.
- **Do:** Let the bevel answer the press: controls sink to 0.96 and swap to the pressed surface.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not raise a field or give it a bevel.
- **Don't:** Do not use the 999 px radius on cards or dialogs; it is only for buttons.
- **Don't:** Do not tint a control with a colour outside the palette.
