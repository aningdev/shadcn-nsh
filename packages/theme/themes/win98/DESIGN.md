---
version: alpha
name: 98.css
description: "Windows 98's grey control panel: square corners, raised and sunken multi-line bevels, silver grey faces, white sunken fields and navy (rgb(0 0 128)) primary actions and menu highlights."
colors:
  scrim: "#00000073"
  light:
    background: "#c0c0c0"
    card: "#c0c0c0"
    popover: "#c0c0c0"
    muted: "#b8b8b8"
    foreground: "#222222"
    muted-foreground: "#404040"
    primary: "#000080"
    primary-foreground: "#ffffff"
    secondary: "#c0c0c0"
    accent: "#d0d0d0"
    border: "#808080"
    line: "#00000033"
    input: "#808080"
    ring: "#222222"
    info: "#000080"
    success: "#008000"
    warning: "#808000"
    destructive: "#800000"
    primary-ink: "#000080"
    primary-line: "#000080"
    card-foreground: "#222222"
    popover-foreground: "#222222"
    secondary-foreground: "#222222"
    accent-foreground: "#222222"
    chart-1: "#000080"
    chart-2: "#008080"
    chart-3: "#008000"
    chart-4: "#808000"
    chart-5: "#800000"
  dark:
    background: "#2f2f2f"
    card: "#383838"
    popover: "#383838"
    muted: "#444444"
    foreground: "#f0f0f0"
    muted-foreground: "#c8c8c8"
    primary: "#3b5fd9"
    primary-foreground: "#ffffff"
    secondary: "#383838"
    accent: "#4a4a4a"
    border: "#5b5b5b"
    line: "#ffffff24"
    input: "#b0b0b0"
    ring: "#f0f0f0"
    info: "#6ea8ff"
    success: "#6cc79a"
    warning: "#e6b85c"
    destructive: "#ff8a80"
    primary-ink: "#9ab6ff"
    primary-line: "#9ab6ff"
    card-foreground: "#f0f0f0"
    popover-foreground: "#f0f0f0"
    secondary-foreground: "#f0f0f0"
    accent-foreground: "#f0f0f0"
    chart-1: "#6b95ee"
    chart-2: "#2ba1a7"
    chart-3: "#6cc79a"
    chart-4: "#e6b85c"
    chart-5: "#ff8a80"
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
  control: 0px
  container: 0px
  modal: 0px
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
    sm: 20px
    md: 24px
    lg: 28px
  stroke:
    hairline: 1px
    control: 1px
  focus:
    width: 1px
    offset: 2px
  icon:
    sm: 12px
    md: 16px
    lg: 20px
motion:
  instant:
    duration: 40ms
    delay: 0ms
    timingFunction: "cubic-bezier(0, 0, 1, 1)"
  fast:
    duration: 60ms
    delay: 0ms
    timingFunction: "cubic-bezier(0, 0, 1, 1)"
  base:
    duration: 100ms
    delay: 0ms
    timingFunction: "cubic-bezier(0, 0, 1, 1)"
  slow:
    duration: 150ms
    delay: 0ms
    timingFunction: "cubic-bezier(0, 0, 1, 1)"
  slower:
    duration: 200ms
    delay: 0ms
    timingFunction: "cubic-bezier(0, 0, 1, 1)"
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

# 98.css

## Overview

Windows 98's grey control panel: square corners, raised and sunken multi-line bevels, silver grey faces, white sunken fields and navy (rgb(0 0 128)) primary actions and menu highlights.

## Colors

- **`background`**: light `#c0c0c0`, dark `#2f2f2f`
- **`card`**: light `#c0c0c0`, dark `#383838`
- **`popover`**: light `#c0c0c0`, dark `#383838`
- **`muted`**: light `#b8b8b8`, dark `#444444`
- **`foreground`**: light `#222222`, dark `#f0f0f0`
- **`muted-foreground`**: light `#404040`, dark `#c8c8c8`
- **`primary`**: light `#000080`, dark `#3b5fd9`
- **`primary-foreground`**: light `#ffffff`, dark `#ffffff`
- **`secondary`**: light `#c0c0c0`, dark `#383838`
- **`accent`**: light `#d0d0d0`, dark `#4a4a4a`
- **`border`**: light `#808080`, dark `#5b5b5b`
- **`line`**: light `#00000033`, dark `#ffffff24`
- **`input`**: light `#808080`, dark `#b0b0b0`
- **`ring`**: light `#222222`, dark `#f0f0f0`
- **`info`**: light `#000080`, dark `#6ea8ff`
- **`success`**: light `#008000`, dark `#6cc79a`
- **`warning`**: light `#808000`, dark `#e6b85c`
- **`destructive`**: light `#800000`, dark `#ff8a80`
- **`primary-ink`**: light `#000080`, dark `#9ab6ff`
- **`primary-line`**: light `#000080`, dark `#9ab6ff`
- **`card-foreground`**: light `#222222`, dark `#f0f0f0`
- **`popover-foreground`**: light `#222222`, dark `#f0f0f0`
- **`secondary-foreground`**: light `#222222`, dark `#f0f0f0`
- **`accent-foreground`**: light `#222222`, dark `#f0f0f0`
- **`chart-1`**: light `#000080`, dark `#6b95ee`
- **`chart-2`**: light `#008080`, dark `#2ba1a7`
- **`chart-3`**: light `#008000`, dark `#6cc79a`
- **`chart-4`**: light `#808000`, dark `#e6b85c`
- **`chart-5`**: light `#800000`, dark `#ff8a80`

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

- Control heights (pointer): 20px / 24px / 28px; touch hit target: 44px.

## Elevation & Depth

Depth is drawn entirely with 1–2 point inset bevels: raised faces carry a white top-left and black bottom-right lip, sunken fields reverse it. There are no soft drop shadows.

## Shapes

- Radii: `radius-md` (control) 0px, `radius-lg` (container) 0px, `radius-xl` (modal) 0px; theme.json `radius` equals `radius-md` (`curve: "circular"`).

## Motion & Micro-interaction

- Press scale: `1`, instant transition: 40ms `linear`, theme switch: `none` (0ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Keep controls square and put the raised bevel on anything pressable: buttons, cards, popovers, slider and switch knobs.
- **Do:** Use the sunken bevel for fields, checkboxes, progress tracks and switches.
- **Do:** Use the navy primary for filled actions and the current menu row; white ink sits on it.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not round corners or add soft blurred shadows.
- **Don't:** Do not animate control changes; durations are at the legibility floor so state swaps are immediate.
