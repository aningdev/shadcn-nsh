---
version: alpha
name: XP.css
description: "Windows XP Luna: a warm grey page, white wells, 3 pt corners, pale three-stop button gradients, an orange inner glow under the pointer, a blue inset focus and glossy green progress."
colors:
  scrim: "#00000073"
  light:
    background: "#ece9d8"
    card: "#ffffff"
    popover: "#ffffff"
    muted: "#e4e2d8"
    foreground: "#000000"
    muted-foreground: "#4a4a4a"
    primary: "#2267cb"
    primary-foreground: "#ffffff"
    secondary: "#ecebe5"
    accent: "#fdd889"
    border: "#919b9c"
    line: "#0000002e"
    input: "#7f9db9"
    ring: "#2267cb"
    info: "#2267cb"
    success: "#2e7d32"
    warning: "#845000"
    destructive: "#b3261e"
    primary-ink: "#003c74"
    primary-line: "#2267cb"
    card-foreground: "#000000"
    popover-foreground: "#000000"
    secondary-foreground: "#000000"
    accent-foreground: "#000000"
    chart-1: "#2267cb"
    chart-2: "#2e7d32"
    chart-3: "#b26b00"
    chart-4: "#b3261e"
    chart-5: "#6a4c93"
  dark:
    background: "#1c2430"
    card: "#232d3b"
    popover: "#293443"
    muted: "#333f50"
    foreground: "#ebf1f7"
    muted-foreground: "#b0bccb"
    primary: "#3a6fd0"
    primary-foreground: "#ffffff"
    secondary: "#3a4659"
    accent: "#3b4b61"
    border: "#6b7a92"
    line: "#ffffff24"
    input: "#8fa3bd"
    ring: "#6fa8ff"
    info: "#6fa8ff"
    success: "#6fd18a"
    warning: "#f0b95c"
    destructive: "#ff8a7a"
    primary-ink: "#8fb4ff"
    primary-line: "#8fb4ff"
    card-foreground: "#ebf1f7"
    popover-foreground: "#ebf1f7"
    secondary-foreground: "#ebf1f7"
    accent-foreground: "#ebf1f7"
    chart-1: "#6fa8ff"
    chart-2: "#6fd18a"
    chart-3: "#f0b95c"
    chart-4: "#ff8a7a"
    chart-5: "#b99cff"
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
  container: 3px
  modal: 8px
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
    padding: 12px
    gap: 8px
  height:
    sm: 24px
    md: 28px
    lg: 32px
  stroke:
    hairline: 1px
    control: 1px
  focus:
    width: 2px
    offset: 0px
  icon:
    sm: 12px
    md: 16px
    lg: 20px
motion:
  instant:
    duration: 60ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  fast:
    duration: 80ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  base:
    duration: 120ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  slow:
    duration: 160ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  slower:
    duration: 220ms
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

# XP.css

## Overview

Windows XP Luna: a warm grey page, white wells, 3 pt corners, pale three-stop button gradients, an orange inner glow under the pointer, a blue inset focus and glossy green progress.

## Colors

- **`background`**: light `#ece9d8`, dark `#1c2430`
- **`card`**: light `#ffffff`, dark `#232d3b`
- **`popover`**: light `#ffffff`, dark `#293443`
- **`muted`**: light `#e4e2d8`, dark `#333f50`
- **`foreground`**: light `#000000`, dark `#ebf1f7`
- **`muted-foreground`**: light `#4a4a4a`, dark `#b0bccb`
- **`primary`**: light `#2267cb`, dark `#3a6fd0`
- **`primary-foreground`**: light `#ffffff`, dark `#ffffff`
- **`secondary`**: light `#ecebe5`, dark `#3a4659`
- **`accent`**: light `#fdd889`, dark `#3b4b61`
- **`border`**: light `#919b9c`, dark `#6b7a92`
- **`line`**: light `#0000002e`, dark `#ffffff24`
- **`input`**: light `#7f9db9`, dark `#8fa3bd`
- **`ring`**: light `#2267cb`, dark `#6fa8ff`
- **`info`**: light `#2267cb`, dark `#6fa8ff`
- **`success`**: light `#2e7d32`, dark `#6fd18a`
- **`warning`**: light `#845000`, dark `#f0b95c`
- **`destructive`**: light `#b3261e`, dark `#ff8a7a`
- **`primary-ink`**: light `#003c74`, dark `#8fb4ff`
- **`primary-line`**: light `#2267cb`, dark `#8fb4ff`
- **`card-foreground`**: light `#000000`, dark `#ebf1f7`
- **`popover-foreground`**: light `#000000`, dark `#ebf1f7`
- **`secondary-foreground`**: light `#000000`, dark `#ebf1f7`
- **`accent-foreground`**: light `#000000`, dark `#ebf1f7`
- **`chart-1`**: light `#2267cb`, dark `#6fa8ff`
- **`chart-2`**: light `#2e7d32`, dark `#6fd18a`
- **`chart-3`**: light `#b26b00`, dark `#f0b95c`
- **`chart-4`**: light `#b3261e`, dark `#ff8a7a`
- **`chart-5`**: light `#6a4c93`, dark `#b99cff`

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

Surfaces are nearly flat: buttons and fields draw a 1 pt Luna border plus the XP.css gradient, not a drop shadow. Only floating panels take the short soft drop shadows.

## Shapes

- Radii: `radius-md` (control) 0px, `radius-lg` (container) 3px, `radius-xl` (modal) 8px; theme.json `radius` equals `radius-md` (`curve: "circular"`).

## Motion & Micro-interaction

- Press scale: `1`, instant transition: 60ms `out-cubic`, theme switch: `fade` (120ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Keep fields white with the #7f9db9 rim and a blue focus glow.
- **Do:** Use the pale button gradient; the orange hover glow is the only hover decoration.
- **Do:** Keep the orange line on the selected tab and the orange glow under the pointer.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not use square corners or 98-style black bevels.
- **Don't:** Do not animate press with scale; XP buttons swap gradients in place.
- **Don't:** Do not turn the progress bar into a flat single-colour fill.
