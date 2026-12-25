---
version: alpha
name: RetroUI
description: "RetroUI's neo-brutalist light and dark: warm paper and ink black, a yellow `primary` with black ink, square corners, 2-point black borders and offset hard shadows in place of blur."
colors:
  scrim: "#000000d9"
  light:
    background: "#f5ece7"
    card: "#ffffff"
    popover: "#ffffff"
    muted: "#d5d5d5"
    foreground: "#000000"
    muted-foreground: "#5a5a5a"
    primary: "#ffdb33"
    primary-foreground: "#000000"
    secondary: "#000000"
    accent: "#fae583"
    border: "#000000"
    line: "#00000026"
    input: "#000000"
    ring: "#000000"
    info: "#005fa8"
    success: "#346d26"
    warning: "#8e5400"
    destructive: "#e63946"
    primary-ink: "#866300"
    primary-line: "#866300"
    card-foreground: "#000000"
    popover-foreground: "#000000"
    secondary-foreground: "#ffffff"
    accent-foreground: "#000000"
    chart-1: "#c4a1ff"
    chart-2: "#01ffcc"
    chart-3: "#e7f192"
    chart-4: "#000000"
    chart-5: "#ff30cd"
  dark:
    background: "#1a1a1a"
    card: "#242424"
    popover: "#242424"
    muted: "#3f3f46"
    foreground: "#f5f5f5"
    muted-foreground: "#b1b1b1"
    primary: "#ffdb33"
    primary-foreground: "#000000"
    secondary: "#3a3a3a"
    accent: "#fae583"
    border: "#5c5c5c"
    line: "#ffffff1f"
    input: "#f5f5f5"
    ring: "#ffdb33"
    info: "#7abdff"
    success: "#7acf7e"
    warning: "#f0ba59"
    destructive: "#e63946"
    primary-ink: "#ffdb33"
    primary-line: "#ffdb33"
    card-foreground: "#f5f5f5"
    popover-foreground: "#f5f5f5"
    secondary-foreground: "#f5f5f5"
    accent-foreground: "#000000"
    chart-1: "#ffdb33"
    chart-2: "#000000"
    chart-3: "#a5a5a5"
    chart-4: "#fae583"
    chart-5: "#e63946"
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
  control: 0px
  container: 0px
  modal: 0px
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
    hairline: 2px
    control: 2px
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
    backgroundColor: "{colors.light.background}"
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

# RetroUI

## Overview

RetroUI's neo-brutalist light and dark: warm paper and ink black, a yellow `primary` with black ink, square corners, 2-point black borders and offset hard shadows in place of blur.

## Colors

- **`background`**: light `#f5ece7`, dark `#1a1a1a`
- **`card`**: light `#ffffff`, dark `#242424`
- **`popover`**: light `#ffffff`, dark `#242424`
- **`muted`**: light `#d5d5d5`, dark `#3f3f46`
- **`foreground`**: light `#000000`, dark `#f5f5f5`
- **`muted-foreground`**: light `#5a5a5a`, dark `#b1b1b1`
- **`primary`**: light `#ffdb33`, dark `#ffdb33`
- **`primary-foreground`**: light `#000000`, dark `#000000`
- **`secondary`**: light `#000000`, dark `#3a3a3a`
- **`accent`**: light `#fae583`, dark `#fae583`
- **`border`**: light `#000000`, dark `#5c5c5c`
- **`line`**: light `#00000026`, dark `#ffffff1f`
- **`input`**: light `#000000`, dark `#f5f5f5`
- **`ring`**: light `#000000`, dark `#ffdb33`
- **`info`**: light `#005fa8`, dark `#7abdff`
- **`success`**: light `#346d26`, dark `#7acf7e`
- **`warning`**: light `#8e5400`, dark `#f0ba59`
- **`destructive`**: light `#e63946`, dark `#e63946`
- **`primary-ink`**: light `#866300`, dark `#ffdb33`
- **`primary-line`**: light `#866300`, dark `#ffdb33`
- **`card-foreground`**: light `#000000`, dark `#f5f5f5`
- **`popover-foreground`**: light `#000000`, dark `#f5f5f5`
- **`secondary-foreground`**: light `#ffffff`, dark `#f5f5f5`
- **`accent-foreground`**: light `#000000`, dark `#000000`
- **`chart-1`**: light `#c4a1ff`, dark `#ffdb33`
- **`chart-2`**: light `#01ffcc`, dark `#000000`
- **`chart-3`**: light `#e7f192`, dark `#a5a5a5`
- **`chart-4`**: light `#000000`, dark `#fae583`
- **`chart-5`**: light `#ff30cd`, dark `#e63946`

## Typography

- `theme.json` writes `font-sans: system-ui` and `font-mono: monospace`.
- **`caption`**: 11px / 16px, weight 400, letter-spacing 0px
- **`detail`**: 12px / 16px, weight 400, letter-spacing 0px
- **`body`**: 13px / 20px, weight 400, letter-spacing 0px
- **`label`**: 14px / 20px, weight 500, letter-spacing 0px
- **`title`**: 16px / 24px, weight 700, letter-spacing 0px
- **`headline`**: 20px / 28px, weight 700, letter-spacing 0px
- **`display`**: 26px / 32px, weight 700, letter-spacing 0px

## Layout

- Control heights (pointer): 32px / 36px / 40px; touch hit target: 44px.

## Elevation & Depth

Every shadow is a solid offset in the border colour with no blur: 2 points on small controls and slider thumbs, 3 on the hover step, 4 on cards, buttons and popups, and 6 under dialogs.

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
- **Do:** Keep the black edge and the hard shadow together; a flat bordered box without its offset shadow loses the look.
- **Do:** Keep pressed controls travelling 4 points right and down while the shadow drops to none.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not soften shadows or round corners; the theme is square and hard-edged by design.
- **Don't:** Do not use accent colour for surfaces other than `primary`, `accent` and status tones.
