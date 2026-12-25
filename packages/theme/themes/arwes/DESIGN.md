---
version: alpha
name: Arwes
description: "Arwes' dark sci-fi console: a cyan-tinted near-black page, bright cyan readings and edges, square corners, one-point lines and a zero-offset cyan glow. The light appearance is derived from the same ramps with a cool off-white page, dark teal ink and weaker glow."
colors:
  scrim: "#080c0cb8"
  light:
    background: "#eff5f5"
    card: "#f9fbfb"
    popover: "#fafcfc"
    muted: "#dae7e7"
    foreground: "#152828"
    muted-foreground: "#416262"
    primary: "#115959"
    primary-foreground: "#f3fdfd"
    secondary: "#e3e367"
    accent: "#8ee9e9"
    border: "#198282"
    line: "#1f7a7a47"
    input: "#198282"
    ring: "#156f6f"
    info: "#115959"
    success: "#198282"
    warning: "#98981c"
    destructive: "#b7513d"
    primary-ink: "#115959"
    primary-line: "#115959"
    card-foreground: "#152828"
    popover-foreground: "#152828"
    secondary-foreground: "#0c0c08"
    accent-foreground: "#152828"
    chart-1: "#1fa0a0"
    chart-2: "#e3e367"
    chart-3: "#b7513d"
    chart-4: "#37d9d9"
    chart-5: "#98981c"
  dark:
    background: "#080c0c"
    card: "#111818"
    popover: "#151e1e"
    muted: "#1f2f2f"
    foreground: "#d4f7f7"
    muted-foreground: "#8ee9e9"
    primary: "#37d9d9"
    primary-foreground: "#080c0c"
    secondary: "#555500"
    accent: "#2b2b1d"
    border: "#1fa0a0"
    line: "#99e6e629"
    input: "#24bebe"
    ring: "#37d9d9"
    info: "#37d9d9"
    success: "#8ee9e9"
    warning: "#e2e268"
    destructive: "#df664e"
    primary-ink: "#37d9d9"
    primary-line: "#37d9d9"
    card-foreground: "#d4f7f7"
    popover-foreground: "#d4f7f7"
    secondary-foreground: "#f4f4c3"
    accent-foreground: "#fcfcee"
    chart-1: "#37d9d9"
    chart-2: "#e2e268"
    chart-3: "#df664e"
    chart-4: "#1fa0a0"
    chart-5: "#cdcd27"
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
    padding: 16px
    gap: 8px
  height:
    sm: 24px
    md: 32px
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
    backgroundColor: "{colors.light.card}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.detail}"
    rounded: "{rounded.container}"
---

# Arwes

## Overview

Arwes' dark sci-fi console: a cyan-tinted near-black page, bright cyan readings and edges, square corners, one-point lines and a zero-offset cyan glow. The light appearance is derived from the same ramps with a cool off-white page, dark teal ink and weaker glow.

## Colors

- **`background`**: light `#eff5f5`, dark `#080c0c`
- **`card`**: light `#f9fbfb`, dark `#111818`
- **`popover`**: light `#fafcfc`, dark `#151e1e`
- **`muted`**: light `#dae7e7`, dark `#1f2f2f`
- **`foreground`**: light `#152828`, dark `#d4f7f7`
- **`muted-foreground`**: light `#416262`, dark `#8ee9e9`
- **`primary`**: light `#115959`, dark `#37d9d9`
- **`primary-foreground`**: light `#f3fdfd`, dark `#080c0c`
- **`secondary`**: light `#e3e367`, dark `#555500`
- **`accent`**: light `#8ee9e9`, dark `#2b2b1d`
- **`border`**: light `#198282`, dark `#1fa0a0`
- **`line`**: light `#1f7a7a47`, dark `#99e6e629`
- **`input`**: light `#198282`, dark `#24bebe`
- **`ring`**: light `#156f6f`, dark `#37d9d9`
- **`info`**: light `#115959`, dark `#37d9d9`
- **`success`**: light `#198282`, dark `#8ee9e9`
- **`warning`**: light `#98981c`, dark `#e2e268`
- **`destructive`**: light `#b7513d`, dark `#df664e`
- **`primary-ink`**: light `#115959`, dark `#37d9d9`
- **`primary-line`**: light `#115959`, dark `#37d9d9`
- **`card-foreground`**: light `#152828`, dark `#d4f7f7`
- **`popover-foreground`**: light `#152828`, dark `#d4f7f7`
- **`secondary-foreground`**: light `#0c0c08`, dark `#f4f4c3`
- **`accent-foreground`**: light `#152828`, dark `#fcfcee`
- **`chart-1`**: light `#1fa0a0`, dark `#37d9d9`
- **`chart-2`**: light `#e3e367`, dark `#e2e268`
- **`chart-3`**: light `#b7513d`, dark `#df664e`
- **`chart-4`**: light `#37d9d9`, dark `#1fa0a0`
- **`chart-5`**: light `#98981c`, dark `#cdcd27`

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

- Control heights (pointer): 24px / 32px / 40px; touch hit target: 44px.

## Elevation & Depth

No cast shadow: every step is a zero-offset blur in the primary cyan, enlarging from 4 points to 24 in dark and 3 to 18 at reduced alpha in light.

## Shapes

- Radii: `radius-md` (control) 0px, `radius-lg` (container) 0px, `radius-xl` (modal) 0px; theme.json `radius` equals `radius-md` (`curve: "continuous"`).

## Motion & Micro-interaction

- Press scale: `1`, instant transition: 120ms `out-cubic`, theme switch: `fade` (200ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Keep surfaces near the page colour and let one-point cyan edges and the glow carry separation.
- **Do:** Use square corners and flat fills; the source's frames are drawn in SVG, not rounded.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not restore cut corners, corner brackets, frame assembly, text decoding, canvas backgrounds or sound; those are source motion and canvas effects outside the theme contract.
- **Don't:** Do not introduce cast shadows or rounded corners.
