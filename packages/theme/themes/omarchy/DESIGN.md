---
version: alpha
name: Omarchy
description: "Omarchy's square, single-accent system: Flexoki light and Tokyo Night dark palettes, 1pt foreground outlines, flat surfaces and foreground-wash states."
colors:
  scrim: "#1a1b26b8"
  light:
    background: "#fffcf0"
    card: "#f2f0e5"
    popover: "#fffcf0"
    muted: "#e6e4d9"
    foreground: "#100f0f"
    muted-foreground: "#575653"
    primary: "#205ea6"
    primary-foreground: "#fffcf0"
    secondary: "#f2f0e5"
    accent: "#dad8ce"
    border: "#b7b5ac"
    line: "#d3d1c6"
    input: "#9f9d96"
    ring: "#205ea6"
    info: "#205ea6"
    success: "#526600"
    warning: "#855b00"
    destructive: "#af3029"
    primary-ink: "#205ea6"
    primary-line: "#205ea6"
    card-foreground: "#100f0f"
    popover-foreground: "#100f0f"
    secondary-foreground: "#100f0f"
    accent-foreground: "#100f0f"
    chart-1: "#205ea6"
    chart-2: "#a02f6f"
    chart-3: "#24837b"
    chart-4: "#855b00"
    chart-5: "#526600"
  dark:
    background: "#1a1b26"
    card: "#24283b"
    popover: "#1a1b26"
    muted: "#13141c"
    foreground: "#a9b1d6"
    muted-foreground: "#8a90af"
    primary: "#7aa2f7"
    primary-foreground: "#13141c"
    secondary: "#24283b"
    accent: "#292e42"
    border: "#414868"
    line: "#353a54"
    input: "#53576c"
    ring: "#7aa2f7"
    info: "#7aa2f7"
    success: "#9ece6a"
    warning: "#e0af68"
    destructive: "#f7768e"
    primary-ink: "#7aa2f7"
    primary-line: "#7aa2f7"
    card-foreground: "#a9b1d6"
    popover-foreground: "#a9b1d6"
    secondary-foreground: "#a9b1d6"
    accent-foreground: "#a9b1d6"
    chart-1: "#7aa2f7"
    chart-2: "#bb9af7"
    chart-3: "#7dcfff"
    chart-4: "#e0af68"
    chart-5: "#9ece6a"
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
    sm: 24px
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
    duration: 90ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  fast:
    duration: 90ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  base:
    duration: 140ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.333333, 1, 0.666667, 1)"
  slow:
    duration: 220ms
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
    backgroundColor: "#100f0f0a"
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

# Omarchy

## Overview

Omarchy's square, single-accent system: Flexoki light and Tokyo Night dark palettes, 1pt foreground outlines, flat surfaces and foreground-wash states.

## Colors

- **`background`**: light `#fffcf0`, dark `#1a1b26`
- **`card`**: light `#f2f0e5`, dark `#24283b`
- **`popover`**: light `#fffcf0`, dark `#1a1b26`
- **`muted`**: light `#e6e4d9`, dark `#13141c`
- **`foreground`**: light `#100f0f`, dark `#a9b1d6`
- **`muted-foreground`**: light `#575653`, dark `#8a90af`
- **`primary`**: light `#205ea6`, dark `#7aa2f7`
- **`primary-foreground`**: light `#fffcf0`, dark `#13141c`
- **`secondary`**: light `#f2f0e5`, dark `#24283b`
- **`accent`**: light `#dad8ce`, dark `#292e42`
- **`border`**: light `#b7b5ac`, dark `#414868`
- **`line`**: light `#d3d1c6`, dark `#353a54`
- **`input`**: light `#9f9d96`, dark `#53576c`
- **`ring`**: light `#205ea6`, dark `#7aa2f7`
- **`info`**: light `#205ea6`, dark `#7aa2f7`
- **`success`**: light `#526600`, dark `#9ece6a`
- **`warning`**: light `#855b00`, dark `#e0af68`
- **`destructive`**: light `#af3029`, dark `#f7768e`
- **`primary-ink`**: light `#205ea6`, dark `#7aa2f7`
- **`primary-line`**: light `#205ea6`, dark `#7aa2f7`
- **`card-foreground`**: light `#100f0f`, dark `#a9b1d6`
- **`popover-foreground`**: light `#100f0f`, dark `#a9b1d6`
- **`secondary-foreground`**: light `#100f0f`, dark `#a9b1d6`
- **`accent-foreground`**: light `#100f0f`, dark `#a9b1d6`
- **`chart-1`**: light `#205ea6`, dark `#7aa2f7`
- **`chart-2`**: light `#a02f6f`, dark `#bb9af7`
- **`chart-3`**: light `#24837b`, dark `#7dcfff`
- **`chart-4`**: light `#855b00`, dark `#e0af68`
- **`chart-5`**: light `#526600`, dark `#9ece6a`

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

No shadows or elevation; overlays are grounded only by a 1px outline edge, and controls draw with 1pt strokes.

## Shapes

- Radii: `radius-md` (control) 0px, `radius-lg` (container) 0px, `radius-xl` (modal) 0px; theme.json `radius` equals `radius-md` (`curve: "circular"`).

## Motion & Micro-interaction

- Press scale: `0.97`, instant transition: 90ms `out-cubic`, theme switch: `fade` (200ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Use the single accent for primary actions and focus rings.
- **Do:** Express hover, selected and pressed states as foreground washes (8%, 18%, 22%).
- **Do:** Keep corners square and surfaces flat.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not add shadows, rounded corners or raised fills.
- **Don't:** Do not introduce a second accent colour.
- **Don't:** Do not outline selected items.
