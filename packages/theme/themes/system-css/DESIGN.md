---
version: alpha
name: system.css
description: "system.css's monochrome desktop: white ground and ink black, 1.5-point solid edges, square corners and a blur-less 2-point hard shadow; pressing inverts to black ground with white ink. Dark is derived by inverting the four source colours."
colors:
  scrim: "#00000080"
  light:
    background: "#ffffff"
    card: "#ffffff"
    popover: "#ffffff"
    muted: "#a5a5a5"
    foreground: "#000000"
    muted-foreground: "#000000"
    primary: "#000000"
    primary-foreground: "#ffffff"
    secondary: "#ffffff"
    accent: "#a5a5a5"
    border: "#000000"
    line: "#00000026"
    input: "#000000"
    ring: "#000000"
    info: "#000000"
    success: "#000000"
    warning: "#000000"
    destructive: "#000000"
    primary-ink: "#000000"
    primary-line: "#000000"
    card-foreground: "#000000"
    popover-foreground: "#000000"
    secondary-foreground: "#000000"
    accent-foreground: "#000000"
    chart-1: "#000000"
    chart-2: "#5a5a5a"
    chart-3: "#a5a5a5"
    chart-4: "#b6b7b8"
    chart-5: "#868686"
  dark:
    background: "#000000"
    card: "#000000"
    popover: "#000000"
    muted: "#5a5a5a"
    foreground: "#ffffff"
    muted-foreground: "#ffffff"
    primary: "#ffffff"
    primary-foreground: "#000000"
    secondary: "#000000"
    accent: "#5a5a5a"
    border: "#ffffff"
    line: "#ffffff26"
    input: "#ffffff"
    ring: "#ffffff"
    info: "#ffffff"
    success: "#ffffff"
    warning: "#ffffff"
    destructive: "#ffffff"
    primary-ink: "#ffffff"
    primary-line: "#ffffff"
    card-foreground: "#ffffff"
    popover-foreground: "#ffffff"
    secondary-foreground: "#ffffff"
    accent-foreground: "#ffffff"
    chart-1: "#ffffff"
    chart-2: "#b6b7b8"
    chart-3: "#a5a5a5"
    chart-4: "#5a5a5a"
    chart-5: "#868686"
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
  control: 2px
  container: 2px
  modal: 2px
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
    hairline: 1.5px
    control: 1.5px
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
    backgroundColor: "{colors.light.card}"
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

# system.css

## Overview

system.css's monochrome desktop: white ground and ink black, 1.5-point solid edges, square corners and a blur-less 2-point hard shadow; pressing inverts to black ground with white ink. Dark is derived by inverting the four source colours.

## Colors

- **`background`**: light `#ffffff`, dark `#000000`
- **`card`**: light `#ffffff`, dark `#000000`
- **`popover`**: light `#ffffff`, dark `#000000`
- **`muted`**: light `#a5a5a5`, dark `#5a5a5a`
- **`foreground`**: light `#000000`, dark `#ffffff`
- **`muted-foreground`**: light `#000000`, dark `#ffffff`
- **`primary`**: light `#000000`, dark `#ffffff`
- **`primary-foreground`**: light `#ffffff`, dark `#000000`
- **`secondary`**: light `#ffffff`, dark `#000000`
- **`accent`**: light `#a5a5a5`, dark `#5a5a5a`
- **`border`**: light `#000000`, dark `#ffffff`
- **`line`**: light `#00000026`, dark `#ffffff26`
- **`input`**: light `#000000`, dark `#ffffff`
- **`ring`**: light `#000000`, dark `#ffffff`
- **`info`**: light `#000000`, dark `#ffffff`
- **`success`**: light `#000000`, dark `#ffffff`
- **`warning`**: light `#000000`, dark `#ffffff`
- **`destructive`**: light `#000000`, dark `#ffffff`
- **`primary-ink`**: light `#000000`, dark `#ffffff`
- **`primary-line`**: light `#000000`, dark `#ffffff`
- **`card-foreground`**: light `#000000`, dark `#ffffff`
- **`popover-foreground`**: light `#000000`, dark `#ffffff`
- **`secondary-foreground`**: light `#000000`, dark `#ffffff`
- **`accent-foreground`**: light `#000000`, dark `#ffffff`
- **`chart-1`**: light `#000000`, dark `#ffffff`
- **`chart-2`**: light `#5a5a5a`, dark `#b6b7b8`
- **`chart-3`**: light `#a5a5a5`, dark `#a5a5a5`
- **`chart-4`**: light `#b6b7b8`, dark `#5a5a5a`
- **`chart-5`**: light `#868686`, dark `#868686`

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

One hard shadow at every step: 2 points right and down, no blur, in the ink colour — black in light, white in dark.

## Shapes

- Radii: `radius-md` (control) 2px, `radius-lg` (container) 2px, `radius-xl` (modal) 2px; theme.json `radius` equals `radius-md` (`curve: "continuous"`).

## Motion & Micro-interaction

- Press scale: `1`, instant transition: 120ms `out-cubic`, theme switch: `fade` (200ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Keep edges solid and square; the bitmap-frame look is approximated with 1.5-point lines and 2-point corners.
- **Do:** Keep press as a plain inversion with no shrink or travel.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not add hover fills or motion; the source has neither.
- **Don't:** Do not use gradients or blur on surfaces.
