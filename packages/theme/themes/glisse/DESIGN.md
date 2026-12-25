---
version: alpha
name: Glisse
description: "Glisse: Liquid Glass drawn for the web, with capsule controls, a lit rim on every pane, a faint colour split at its sides, and system blue."
colors:
  scrim: "#00000033"
  light:
    background: "#f2f2f7"
    card: "#ffffff"
    popover: "#ffffff"
    muted: "#e5e5ea"
    foreground: "#1f1f1f"
    muted-foreground: "#636366"
    primary: "#0088ff"
    primary-foreground: "#ffffff"
    secondary: "#e9e9ec"
    accent: "#e5e5ea"
    border: "#d8d8dc"
    line: "#3c3c4326"
    input: "#c7c7cc"
    ring: "#868686"
    info: "#0088ff"
    success: "#1b7e35"
    warning: "#a94d06"
    destructive: "#ff383c"
    primary-ink: "#0088ff"
    primary-line: "#0088ff"
    card-foreground: "#1f1f1f"
    popover-foreground: "#1f1f1f"
    secondary-foreground: "#1f1f1f"
    accent-foreground: "#1f1f1f"
    chart-1: "#0088ff"
    chart-2: "#0088ff"
    chart-3: "#1b7e35"
    chart-4: "#a94d06"
    chart-5: "#ff383c"
  dark:
    background: "#0a0a0a"
    card: "#1c1c1f"
    popover: "#282828"
    muted: "#2c2c2e"
    foreground: "#ffffff"
    muted-foreground: "#a1a1a6"
    primary: "#0091ff"
    primary-foreground: "#ffffff"
    secondary: "#2f2f31"
    accent: "#2c2c2e"
    border: "#3a3a3c"
    line: "#ebebf529"
    input: "#48484a"
    ring: "#8f8f8f"
    info: "#0091ff"
    success: "#30d158"
    warning: "#ff9f0a"
    destructive: "#ff4245"
    primary-ink: "#0091ff"
    primary-line: "#0091ff"
    card-foreground: "#ffffff"
    popover-foreground: "#ffffff"
    secondary-foreground: "#ffffff"
    accent-foreground: "#ffffff"
    chart-1: "#0091ff"
    chart-2: "#0091ff"
    chart-3: "#30d158"
    chart-4: "#ff9f0a"
    chart-5: "#ff4245"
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
  control: 16px
  container: 20px
  modal: 26px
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
    padding: 8px
    gap: 8px
  height:
    sm: 28px
    md: 32px
    lg: 40px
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
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "{spacing.height.md}"
    padding: "{spacing.density.gap}"
  button-secondary:
    backgroundColor: "#ffffff"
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
    backgroundColor: "#ffffffbf"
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

# Glisse

## Overview

Glisse: Liquid Glass drawn for the web, with capsule controls, a lit rim on every pane, a faint colour split at its sides, and system blue.

## Colors

- **`background`**: light `#f2f2f7`, dark `#0a0a0a`
- **`card`**: light `#ffffff`, dark `#1c1c1f`
- **`popover`**: light `#ffffff`, dark `#282828`
- **`muted`**: light `#e5e5ea`, dark `#2c2c2e`
- **`foreground`**: light `#1f1f1f`, dark `#ffffff`
- **`muted-foreground`**: light `#636366`, dark `#a1a1a6`
- **`primary`**: light `#0088ff`, dark `#0091ff`
- **`primary-foreground`**: light `#ffffff`, dark `#ffffff`
- **`secondary`**: light `#e9e9ec`, dark `#2f2f31`
- **`accent`**: light `#e5e5ea`, dark `#2c2c2e`
- **`border`**: light `#d8d8dc`, dark `#3a3a3c`
- **`line`**: light `#3c3c4326`, dark `#ebebf529`
- **`input`**: light `#c7c7cc`, dark `#48484a`
- **`ring`**: light `#868686`, dark `#8f8f8f`
- **`info`**: light `#0088ff`, dark `#0091ff`
- **`success`**: light `#1b7e35`, dark `#30d158`
- **`warning`**: light `#a94d06`, dark `#ff9f0a`
- **`destructive`**: light `#ff383c`, dark `#ff4245`
- **`primary-ink`**: light `#0088ff`, dark `#0091ff`
- **`primary-line`**: light `#0088ff`, dark `#0091ff`
- **`card-foreground`**: light `#1f1f1f`, dark `#ffffff`
- **`popover-foreground`**: light `#1f1f1f`, dark `#ffffff`
- **`secondary-foreground`**: light `#1f1f1f`, dark `#ffffff`
- **`accent-foreground`**: light `#1f1f1f`, dark `#ffffff`
- **`chart-1`**: light `#0088ff`, dark `#0091ff`
- **`chart-2`**: light `#0088ff`, dark `#0091ff`
- **`chart-3`**: light `#1b7e35`, dark `#30d158`
- **`chart-4`**: light `#a94d06`, dark `#ff9f0a`
- **`chart-5`**: light `#ff383c`, dark `#ff4245`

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

- Control heights (pointer): 28px / 32px / 40px; touch hit target: 44px.

## Elevation & Depth

A floating pane is lit along its top and bottom, splits a little colour at its sides, and stands on one wide soft shadow; cards and controls stay close to the page.

## Shapes

- Radii: `radius-md` (control) 16px, `radius-lg` (container) 20px, `radius-xl` (modal) 26px; theme.json `radius` equals `radius-md` (`curve: "circular"`).

## Motion & Micro-interaction

- Press scale: `0.97`, stretch `0.12` at full reach under a mouse, follow `6`pt, instant transition: 120ms `out-cubic`, theme switch: `fade` (200ms).

## Voice & Content Strategy

Voice & Content Strategy is intentionally omitted; copy and tone belong to the host application.

## Components

Components read semantic `resolveSurface()`, `feedback`, `motion`, and `control()` primitives.

## Do's and Don'ts

- **Do:** Read colors, surfaces, feedback, and controls via `@shadcn-nsh/theme` rather than hardcoded literals.
- **Do:** Put floating glass over a picture, a colour or scrolling content: over a plain page it reads as a faint outline.
- **Do:** Keep toolbars and docks on the `chrome` and `dock` roles, where iOS, macOS and Android draw system glass that really bends.
- **Don't:** Branch on theme IDs inside UI components.
- **Don't:** Do not stack glass on glass: a control inside a pane takes a plain fill.
