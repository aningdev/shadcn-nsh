---
version: alpha
name: NES.css
description: "NES.css's 8-bit console look: white ground and near-black ink, thick borders with the corner pixel left out, flat bright fills shaded on the right and bottom edge, and a pixel or monospaced face throughout."
colors:
  scrim: "#0000004d"
  light:
    background: "#ffffff"
    card: "#ffffff"
    popover: "#ffffff"
    muted: "#e7e7e7"
    foreground: "#212529"
    muted-foreground: "#5c636a"
    primary: "#209cee"
    primary-foreground: "#ffffff"
    secondary: "#ffffff"
    accent: "#e7e7e7"
    border: "#212529"
    line: "#00000026"
    input: "#212529"
    ring: "#006bb3"
    info: "#006bb3"
    success: "#3a7d22"
    warning: "#946000"
    destructive: "#ce372b"
    primary-ink: "#006bb3"
    primary-line: "#006bb3"
    card-foreground: "#212529"
    popover-foreground: "#212529"
    secondary-foreground: "#212529"
    accent-foreground: "#212529"
    chart-1: "#209cee"
    chart-2: "#92cc41"
    chart-3: "#f7d51d"
    chart-4: "#e76e55"
    chart-5: "#212529"
  dark:
    background: "#212529"
    card: "#212529"
    popover: "#212529"
    muted: "#3a4047"
    foreground: "#ffffff"
    muted-foreground: "#adafbc"
    primary: "#209cee"
    primary-foreground: "#ffffff"
    secondary: "#3a4047"
    accent: "#4a5159"
    border: "#ffffff"
    line: "#ffffff26"
    input: "#ffffff"
    ring: "#209cee"
    info: "#6cc0f5"
    success: "#92cc41"
    warning: "#f7d51d"
    destructive: "#ee8a74"
    primary-ink: "#6cc0f5"
    primary-line: "#209cee"
    card-foreground: "#ffffff"
    popover-foreground: "#ffffff"
    secondary-foreground: "#ffffff"
    accent-foreground: "#ffffff"
    chart-1: "#209cee"
    chart-2: "#92cc41"
    chart-3: "#f7d51d"
    chart-4: "#e76e55"
    chart-5: "#ffffff"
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
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  title:
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  headline:
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  display:
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
rounded:
  control: 3px
  container: 3px
  modal: 3px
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
    sm: 32px
    md: 36px
    lg: 44px
  stroke:
    hairline: 2px
    control: 3px
  focus:
    width: 4px
    offset: 0px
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
    backgroundColor: "{colors.light.popover}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.detail}"
    rounded: "{rounded.container}"
---

# NES.css

## Overview

NES.css's 8-bit console look: white ground and near-black ink, thick borders with the corner pixel left out, flat bright fills shaded on the right and bottom edge, and a pixel or monospaced face throughout.

## Colors

- **`background`**: light `#ffffff`, dark `#212529`
- **`card`**: light `#ffffff`, dark `#212529`
- **`popover`**: light `#ffffff`, dark `#212529`
- **`muted`**: light `#e7e7e7`, dark `#3a4047`
- **`foreground`**: light `#212529`, dark `#ffffff`
- **`muted-foreground`**: light `#5c636a`, dark `#adafbc`
- **`primary`**: light `#209cee`, dark `#209cee`
- **`primary-foreground`**: light `#ffffff`, dark `#ffffff`
- **`secondary`**: light `#ffffff`, dark `#3a4047`
- **`accent`**: light `#e7e7e7`, dark `#4a5159`
- **`border`**: light `#212529`, dark `#ffffff`
- **`line`**: light `#00000026`, dark `#ffffff26`
- **`input`**: light `#212529`, dark `#ffffff`
- **`ring`**: light `#006bb3`, dark `#209cee`
- **`info`**: light `#006bb3`, dark `#6cc0f5`
- **`success`**: light `#3a7d22`, dark `#92cc41`
- **`warning`**: light `#946000`, dark `#f7d51d`
- **`destructive`**: light `#ce372b`, dark `#ee8a74`
- **`primary-ink`**: light `#006bb3`, dark `#6cc0f5`
- **`primary-line`**: light `#006bb3`, dark `#209cee`
- **`card-foreground`**: light `#212529`, dark `#ffffff`
- **`popover-foreground`**: light `#212529`, dark `#ffffff`
- **`secondary-foreground`**: light `#212529`, dark `#ffffff`
- **`accent-foreground`**: light `#212529`, dark `#ffffff`
- **`chart-1`**: light `#209cee`, dark `#209cee`
- **`chart-2`**: light `#92cc41`, dark `#92cc41`
- **`chart-3`**: light `#f7d51d`, dark `#f7d51d`
- **`chart-4`**: light `#e76e55`, dark `#e76e55`
- **`chart-5`**: light `#212529`, dark `#ffffff`

## Typography

- `theme.json` writes `font-sans: "Press Start 2P", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` and `font-mono: "Press Start 2P", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.
- **`caption`**: 11px / 16px, weight 400, letter-spacing 0px
- **`detail`**: 12px / 16px, weight 400, letter-spacing 0px
- **`body`**: 13px / 20px, weight 400, letter-spacing 0px
- **`label`**: 14px / 20px, weight 400, letter-spacing 0px
- **`title`**: 16px / 24px, weight 700, letter-spacing 0px
- **`headline`**: 20px / 28px, weight 700, letter-spacing 0px
- **`display`**: 26px / 32px, weight 700, letter-spacing 0px

## Layout

- Control heights (pointer): 32px / 36px / 44px; touch hit target: 44px.

## Elevation & Depth

Nothing casts a shadow. A button is raised by a hard inner shade on its right and bottom edge, and pushed by the same shade on its top and left; panels stand on their border alone.

## Shapes

- Radii: `radius-md` (control) 3px, `radius-lg` (container) 3px, `radius-xl` (modal) 3px; theme.json `radius` equals `radius-md` (`curve: "circular"`).

## Motion & Micro-interaction

- Press scale: `1`, instant transition: 40ms `linear`, theme switch: `none` (0ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Keep the thick border around every button, field and panel; it separates them, not a shadow.
- **Do:** Ship the Press Start 2P face with the app for the full look, and check long labels: it is wide.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not blur, fade or round; every edge is a hard step.
- **Don't:** Do not tint panels; colour belongs to buttons, badges and progress.
