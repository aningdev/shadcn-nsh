---
version: alpha
name: Aqua
description: "Mac OS X Aqua: gel buttons lit from above, a pinstriped sidebar, white beads on sunken grooves, a barber-pole progress bar and one deep blue."
colors:
  scrim: "#00000073"
  light:
    background: "#eef0f3"
    card: "#f7f8fa"
    popover: "#f7f8fa"
    muted: "#e4e7ec"
    foreground: "#000000"
    muted-foreground: "#5f656e"
    primary: "#2a6fd0"
    primary-foreground: "#ffffff"
    secondary: "#e4e7ec"
    accent: "#d5e6fb"
    border: "#aeb3bc"
    line: "#00000024"
    input: "#8b909a"
    ring: "#3a86e0"
    info: "#1c5fb8"
    success: "#2c7a33"
    warning: "#8a5a00"
    destructive: "#c42b22"
    primary-ink: "#1c5fb8"
    primary-line: "#2a6fd0"
    card-foreground: "#000000"
    popover-foreground: "#000000"
    secondary-foreground: "#000000"
    accent-foreground: "#000000"
    chart-1: "#2f7de0"
    chart-2: "#4aa64f"
    chart-3: "#e39a1c"
    chart-4: "#e03a2f"
    chart-5: "#8b5cc7"
  dark:
    background: "#25282d"
    card: "#2e3238"
    popover: "#343940"
    muted: "#3a3f47"
    foreground: "#ffffff"
    muted-foreground: "#adb3bd"
    primary: "#2f6fc4"
    primary-foreground: "#ffffff"
    secondary: "#474c55"
    accent: "#2b4668"
    border: "#565c66"
    line: "#ffffff21"
    input: "#7d838e"
    ring: "#6cb0f7"
    info: "#8dc0f8"
    success: "#7fd084"
    warning: "#f0bd5a"
    destructive: "#ff8a7e"
    primary-ink: "#8dc0f8"
    primary-line: "#8dc0f8"
    card-foreground: "#ffffff"
    popover-foreground: "#ffffff"
    secondary-foreground: "#ffffff"
    accent-foreground: "#ffffff"
    chart-1: "#6cb0f7"
    chart-2: "#7fd084"
    chart-3: "#f0bd5a"
    chart-4: "#ff8a7e"
    chart-5: "#b99ae6"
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
  control: 6px
  container: 10px
  modal: 10px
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
    padding: 8px
    gap: 8px
  height:
    sm: 24px
    md: 28px
    lg: 32px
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
    backgroundColor: "#4a95ef"
    textColor: "#000000"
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
    backgroundColor: "#ffffff"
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
    backgroundColor: "{colors.light.background}"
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

# Aqua

## Overview

Mac OS X Aqua: gel buttons lit from above, a pinstriped sidebar, white beads on sunken grooves, a barber-pole progress bar and one deep blue.

## Colors

- **`background`**: light `#eef0f3`, dark `#25282d`
- **`card`**: light `#f7f8fa`, dark `#2e3238`
- **`popover`**: light `#f7f8fa`, dark `#343940`
- **`muted`**: light `#e4e7ec`, dark `#3a3f47`
- **`foreground`**: light `#000000`, dark `#ffffff`
- **`muted-foreground`**: light `#5f656e`, dark `#adb3bd`
- **`primary`**: light `#2a6fd0`, dark `#2f6fc4`
- **`primary-foreground`**: light `#ffffff`, dark `#ffffff`
- **`secondary`**: light `#e4e7ec`, dark `#474c55`
- **`accent`**: light `#d5e6fb`, dark `#2b4668`
- **`border`**: light `#aeb3bc`, dark `#565c66`
- **`line`**: light `#00000024`, dark `#ffffff21`
- **`input`**: light `#8b909a`, dark `#7d838e`
- **`ring`**: light `#3a86e0`, dark `#6cb0f7`
- **`info`**: light `#1c5fb8`, dark `#8dc0f8`
- **`success`**: light `#2c7a33`, dark `#7fd084`
- **`warning`**: light `#8a5a00`, dark `#f0bd5a`
- **`destructive`**: light `#c42b22`, dark `#ff8a7e`
- **`primary-ink`**: light `#1c5fb8`, dark `#8dc0f8`
- **`primary-line`**: light `#2a6fd0`, dark `#8dc0f8`
- **`card-foreground`**: light `#000000`, dark `#ffffff`
- **`popover-foreground`**: light `#000000`, dark `#ffffff`
- **`secondary-foreground`**: light `#000000`, dark `#ffffff`
- **`accent-foreground`**: light `#000000`, dark `#ffffff`
- **`chart-1`**: light `#2f7de0`, dark `#6cb0f7`
- **`chart-2`**: light `#4aa64f`, dark `#7fd084`
- **`chart-3`**: light `#e39a1c`, dark `#f0bd5a`
- **`chart-4`**: light `#e03a2f`, dark `#ff8a7e`
- **`chart-5`**: light `#8b5cc7`, dark `#b99ae6`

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

- Control heights (pointer): 24px / 28px / 32px; touch hit target: 44px.

## Elevation & Depth

Gel is a gradient with a hard line at its middle and light inside its rim; windows, menus and dialogs stand on one soft blue-grey shadow.

## Shapes

- Radii: `radius-md` (control) 6px, `radius-lg` (container) 10px, `radius-xl` (modal) 10px; theme.json `radius` equals `radius-md` (`curve: "circular"`).

## Motion & Micro-interaction

- Press scale: `1`, instant transition: 120ms `out-cubic`, theme switch: `fade` (200ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Give one button in a dialog the blue gel; the rest stay pearl white.
- **Do:** Keep pinstripes on the window frame, behind a sidebar.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not lay long text over gel: it is for a button's label, a tab and a mark.
- **Don't:** Do not flatten the gel into one colour.
