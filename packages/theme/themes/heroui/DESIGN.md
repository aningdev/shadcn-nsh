---
version: alpha
name: HeroUI
description: "HeroUI v3's default look: neutral grounds, one blue accent, capsule buttons, borderless fields and 24-point cards on a one-point ring shadow."
colors:
  scrim: "#00000080"
  light:
    background: "#f5f5f5"
    card: "#ffffff"
    popover: "#ffffff"
    muted: "#ebebec"
    foreground: "#18181b"
    muted-foreground: "#71717a"
    primary: "#0485f7"
    primary-foreground: "#fcfcfc"
    secondary: "#ebebec"
    accent: "#ebebec"
    border: "#dedee0"
    line: "#e4e4e7"
    input: "#dedee0"
    ring: "#0485f7"
    info: "#1e63ae"
    success: "#2b7745"
    warning: "#855f2e"
    destructive: "#a43433"
    primary-ink: "#1e63ae"
    primary-line: "#0485f7"
    card-foreground: "#18181b"
    popover-foreground: "#18181b"
    secondary-foreground: "#1e63ae"
    accent-foreground: "#18181b"
    chart-1: "#0485f7"
    chart-2: "#1e63ae"
    chart-3: "#2b7745"
    chart-4: "#855f2e"
    chart-5: "#a43433"
  dark:
    background: "#060607"
    card: "#18181b"
    popover: "#18181b"
    muted: "#27272a"
    foreground: "#fcfcfc"
    muted-foreground: "#9f9fa9"
    primary: "#0485f7"
    primary-foreground: "#fcfcfc"
    secondary: "#27272a"
    accent: "#27272a"
    border: "#28282c"
    line: "#28282c"
    input: "#28282c"
    ring: "#0485f7"
    info: "#62a8fb"
    success: "#74d88f"
    warning: "#f9cb86"
    destructive: "#eb7872"
    primary-ink: "#62a8fb"
    primary-line: "#0485f7"
    card-foreground: "#fcfcfc"
    popover-foreground: "#fcfcfc"
    secondary-foreground: "#62a8fb"
    accent-foreground: "#fcfcfc"
    chart-1: "#0485f7"
    chart-2: "#62a8fb"
    chart-3: "#74d88f"
    chart-4: "#f9cb86"
    chart-5: "#eb7872"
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
  control: 12px
  container: 24px
  modal: 24px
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
    padding: 16px
    gap: 8px
  height:
    sm: 32px
    md: 36px
    lg: 40px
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
    backgroundColor: "{colors.light.card}"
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

# HeroUI

## Overview

HeroUI v3's default look: neutral grounds, one blue accent, capsule buttons, borderless fields and 24-point cards on a one-point ring shadow.

## Colors

- **`background`**: light `#f5f5f5`, dark `#060607`
- **`card`**: light `#ffffff`, dark `#18181b`
- **`popover`**: light `#ffffff`, dark `#18181b`
- **`muted`**: light `#ebebec`, dark `#27272a`
- **`foreground`**: light `#18181b`, dark `#fcfcfc`
- **`muted-foreground`**: light `#71717a`, dark `#9f9fa9`
- **`primary`**: light `#0485f7`, dark `#0485f7`
- **`primary-foreground`**: light `#fcfcfc`, dark `#fcfcfc`
- **`secondary`**: light `#ebebec`, dark `#27272a`
- **`accent`**: light `#ebebec`, dark `#27272a`
- **`border`**: light `#dedee0`, dark `#28282c`
- **`line`**: light `#e4e4e7`, dark `#28282c`
- **`input`**: light `#dedee0`, dark `#28282c`
- **`ring`**: light `#0485f7`, dark `#0485f7`
- **`info`**: light `#1e63ae`, dark `#62a8fb`
- **`success`**: light `#2b7745`, dark `#74d88f`
- **`warning`**: light `#855f2e`, dark `#f9cb86`
- **`destructive`**: light `#a43433`, dark `#eb7872`
- **`primary-ink`**: light `#1e63ae`, dark `#62a8fb`
- **`primary-line`**: light `#0485f7`, dark `#0485f7`
- **`card-foreground`**: light `#18181b`, dark `#fcfcfc`
- **`popover-foreground`**: light `#18181b`, dark `#fcfcfc`
- **`secondary-foreground`**: light `#1e63ae`, dark `#62a8fb`
- **`accent-foreground`**: light `#18181b`, dark `#fcfcfc`
- **`chart-1`**: light `#0485f7`, dark `#0485f7`
- **`chart-2`**: light `#1e63ae`, dark `#62a8fb`
- **`chart-3`**: light `#2b7745`, dark `#74d88f`
- **`chart-4`**: light `#855f2e`, dark `#f9cb86`
- **`chart-5`**: light `#a43433`, dark `#eb7872`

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

- Control heights (pointer): 32px / 36px / 40px; touch hit target: 44px.

## Elevation & Depth

Cards, fields and unchecked boxes take a one-point ring and a one-point drop; popovers and dialogs a wide soft shadow in light and an inner hairline in dark.

## Shapes

- Radii: `radius-md` (control) 12px, `radius-lg` (container) 24px, `radius-xl` (modal) 24px; theme.json `radius` equals `radius-md` (`curve: "circular"`).

## Motion & Micro-interaction

- Press scale: `0.97`, instant transition: 120ms `out-cubic`, theme switch: `fade` (200ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Keep fields borderless: the ring in `elevation.sm` is what separates them from the page.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not add backdrop blur or gradients to HeroUI surfaces.
