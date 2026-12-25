---
version: alpha
name: WebTUI
description: "WebTUI's terminal look: monospace type, square corners, flat grey surfaces and pure line controls with no shadows, control hover fills or motion."
colors:
  scrim: "#00000099"
  light:
    background: "#ffffff"
    card: "#ffffff"
    popover: "#ffffff"
    muted: "#dddddd"
    foreground: "#000000"
    muted-foreground: "#444444"
    primary: "#000000"
    primary-foreground: "#ffffff"
    secondary: "#dddddd"
    accent: "#dddddd"
    border: "#bbbbbb"
    line: "#cccccc"
    input: "#888888"
    ring: "#000000"
    info: "#444444"
    success: "#000000"
    warning: "#888888"
    destructive: "#444444"
    primary-ink: "#000000"
    primary-line: "#000000"
    card-foreground: "#000000"
    popover-foreground: "#000000"
    secondary-foreground: "#000000"
    accent-foreground: "#000000"
    chart-1: "#000000"
    chart-2: "#444444"
    chart-3: "#888888"
    chart-4: "#999999"
    chart-5: "#bbbbbb"
  dark:
    background: "#000000"
    card: "#000000"
    popover: "#000000"
    muted: "#222222"
    foreground: "#ffffff"
    muted-foreground: "#999999"
    primary: "#ffffff"
    primary-foreground: "#000000"
    secondary: "#222222"
    accent: "#222222"
    border: "#444444"
    line: "#303030"
    input: "#666666"
    ring: "#ffffff"
    info: "#cccccc"
    success: "#ffffff"
    warning: "#999999"
    destructive: "#cccccc"
    primary-ink: "#ffffff"
    primary-line: "#ffffff"
    card-foreground: "#ffffff"
    popover-foreground: "#ffffff"
    secondary-foreground: "#ffffff"
    accent-foreground: "#ffffff"
    chart-1: "#ffffff"
    chart-2: "#cccccc"
    chart-3: "#999999"
    chart-4: "#666666"
    chart-5: "#444444"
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
    fontWeight: 700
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
    md: 28px
    lg: 32px
  stroke:
    hairline: 1px
    control: 1px
  focus:
    width: 1px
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
    backgroundColor: "{colors.light.background}"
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
    backgroundColor: "{colors.light.muted}"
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

# WebTUI

## Overview

WebTUI's terminal look: monospace type, square corners, flat grey surfaces and pure line controls with no shadows, control hover fills or motion.

## Colors

- **`background`**: light `#ffffff`, dark `#000000`
- **`card`**: light `#ffffff`, dark `#000000`
- **`popover`**: light `#ffffff`, dark `#000000`
- **`muted`**: light `#dddddd`, dark `#222222`
- **`foreground`**: light `#000000`, dark `#ffffff`
- **`muted-foreground`**: light `#444444`, dark `#999999`
- **`primary`**: light `#000000`, dark `#ffffff`
- **`primary-foreground`**: light `#ffffff`, dark `#000000`
- **`secondary`**: light `#dddddd`, dark `#222222`
- **`accent`**: light `#dddddd`, dark `#222222`
- **`border`**: light `#bbbbbb`, dark `#444444`
- **`line`**: light `#cccccc`, dark `#303030`
- **`input`**: light `#888888`, dark `#666666`
- **`ring`**: light `#000000`, dark `#ffffff`
- **`info`**: light `#444444`, dark `#cccccc`
- **`success`**: light `#000000`, dark `#ffffff`
- **`warning`**: light `#888888`, dark `#999999`
- **`destructive`**: light `#444444`, dark `#cccccc`
- **`primary-ink`**: light `#000000`, dark `#ffffff`
- **`primary-line`**: light `#000000`, dark `#ffffff`
- **`card-foreground`**: light `#000000`, dark `#ffffff`
- **`popover-foreground`**: light `#000000`, dark `#ffffff`
- **`secondary-foreground`**: light `#000000`, dark `#ffffff`
- **`accent-foreground`**: light `#000000`, dark `#ffffff`
- **`chart-1`**: light `#000000`, dark `#ffffff`
- **`chart-2`**: light `#444444`, dark `#cccccc`
- **`chart-3`**: light `#888888`, dark `#999999`
- **`chart-4`**: light `#999999`, dark `#666666`
- **`chart-5`**: light `#bbbbbb`, dark `#444444`

## Typography

- `theme.json` writes `font-sans: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` and `font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.
- **`caption`**: 11px / 16px, weight 400, letter-spacing 0px
- **`detail`**: 12px / 16px, weight 400, letter-spacing 0px
- **`body`**: 13px / 20px, weight 400, letter-spacing 0px
- **`label`**: 14px / 20px, weight 700, letter-spacing 0px
- **`title`**: 16px / 24px, weight 700, letter-spacing 0px
- **`headline`**: 20px / 28px, weight 700, letter-spacing 0px
- **`display`**: 26px / 32px, weight 700, letter-spacing 0px

## Layout

- Control heights (pointer): 20px / 28px / 32px; touch hit target: 44px.

## Elevation & Depth

No shadows or elevation; only 1px outline edges and inverted pressed fills.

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
- **Do:** Use filled monochrome primary buttons and flat line controls.
- **Do:** Keep controls square and shadows off.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not add colour accents, rounded corners or shadows.
- **Don't:** Do not add hover fills to controls, or motion.
