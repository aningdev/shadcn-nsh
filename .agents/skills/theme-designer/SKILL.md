---
name: theme-designer
description: 'Author a shadcn-nsh Theme v5 theme from the L1 ThemeParadigm axes, sparse L2 defineTheme overrides, and L3 materials and WGSL effects. Use when designing or changing a theme, palette, density, motion, surface, or theme-switch transition in this repo.'
---

# Theme designer

Read `docs/theme.md` before changing a theme. The numbers `expandParadigm` writes live in `packages/theme/paradigm.ts`; the resolved values of every theme are in `docs/theme-values.md`. `scripts/theme/invariants.ts` is what rejects a theme.

Do not branch on `theme.id`. Do not put color literals in `packages/ui` or demos. Read `colors.*`, `tints.*`, `chart.*`, or `surface()` inside a reactive JSX thunk or style callback: a component body runs once.

## 3 layers

| Layer | What you write | Where it goes |
| --- | --- | --- |
| L1 | `ThemeParadigm`: up to six axes | `expandParadigm()` turns it into a sparse L2 patch; `defineTheme` drops `paradigm` from the `ThemeSpec` |
| L2 | Sparse `tokens`, `metrics`, `elevation`, `surfaces`, `feedback`, `motion`, `controls` | The same `defineTheme` call. These win over the paradigm |
| L3 | `material` (`"glass"` / `"acrylic"` or `MaterialSpec`) and `effect: { kind }` | `surfaces.<role>`, drawn by `<ThemedSurface>`. Theme switches use `motion.presets.themeSwitch` and `<ThemeTransition>` |

Merge order: extended theme, then `expandParadigm(paradigm)`, then the call's own L2 fields. Write only differences: `check:theme` rejects a value equal to the inherited one, whole palettes excepted.

## Six axes

Each axis has presets; pick by the intent, then override with L2 where the preset is close but not right.

| Axis | Presets | Pick it when |
| --- | --- | --- |
| `depth` | `flat`, `hairline`, `soft-shadow`, `glass`, `acrylic` | No lift vs. a hairline edge vs. floating cards vs. translucent chrome vs. heavier frost |
| `shape` | `sharp`, `rounded`, `soft`, `pill` | Editorial/dense vs. balanced product UI vs. generous curves vs. capsule buttons and tabs |
| `stroke` | `crisp`, `hairline`, `translucent` | Standard 1px edges vs. an Apple-like hairline vs. quiet edges |
| `motion` | `instant`, `snappy`, `fluid`, `springy` | No choreography vs. short CSS-like moves vs. organic fades vs. physics |
| `feedback` | `tint`, `underline`, `lift`, `ring` | Fill answers the pointer vs. fields emphasize the bottom edge vs. the control rises vs. keyboard focus is a ring |
| `density` | `compact`, `balanced`, `airy` | Dense pointer tools vs. the gallery default vs. reading and touch |

`0 <= radius.control <= radius.container <= radius.modal`; there is no separate `radius` token besides those three plus `curve`. `effect` is `{ kind, intensity? }`, not a string. `themeSwitch` is `{ kind, duration }` and the shader comes from the kind; `fade` and `none` have no shader.

## Colors

`brand` defaults to `var(--primary)`. Replacing `tokens.light` or `tokens.dark` clears inherited `tints` and `chart`, so set them in that same patch. Name a color after a role, never after a component (`button`, `sidebar`, `field`). Set `tokens.font` only to override the system font.

## Materials and shaders

A surface takes `"glass"`, `"acrylic"`, or a `MaterialSpec` with `kind: "glass" | "acrylic" | "blur"` and only the fields the drawing platform reads. On macOS 26+, an explicit `macos.backdrop` draws `NSVisualEffectView` over `NSGlassEffectView`; a theme that wants native Liquid Glass omits `macos` and lets `backdropFilter` fall back on older systems.

Surface effects: `liquid-glass` (edge lens, dispersion, sheen, rim; transparent center), `acrylic-noise` (Fluent grain and top highlight), `specular-rim`, `paper-grain`. Theme-switch shaders: `dissolve`, `radial-wipe`.

Springs: `motion.spring` plus optional tiers `motion.springs.{snappy, smooth, bouncy}`. Presets (`popoverEnter`, `dialogEnter`, `indicatorGlide`, `reveal`, `press`) take `spring?: boolean | "snappy" | "smooth" | "bouncy"`. `<ThemeTransition value={…}>` has no children and goes next to the screen it switches; change `value` in the same press that calls `selectTheme(theme)`. `<ProgressiveBlur edge="top" />` fades a backdrop filter off one edge.

## Invariants

`validateThemeInvariants` must return `[]`. It covers the 4px pointer/touch grid and the 44pt touch floor, ordered motion durations in their ranges, the spring damping ratio and stiffness/mass bounds, press depth and translation, the glass/acrylic `minOpacity` floor, and WCAG 2.2 contrast including a selected or hovered fill separating from its base by OKLCH lightness. `bun run check:theme` prints which one failed and the value it saw.

```sh
bun run theme:build
bun run check:theme
bun run test:unit
```

`bun run check` runs those, plus parity, docs, UI rules, and `nsh check`.

## Recipe

```ts
import { defineTheme } from "@shadcn-nsh/theme";
import { nshGallery } from "@shadcn-nsh/theme/themes";

export const editorialPaper = defineTheme({
  id: "editorial-paper",
  label: "Editorial Paper",
  extends: nshGallery.spec,
  paradigm: {
    depth: "hairline",
    shape: "sharp",
    stroke: "crisp",
    motion: "fluid",
    feedback: "underline",
    density: "airy",
  },
  // L2 wins. Paper grain replaces the effect the hairline axis cleared.
  surfaces: {
    card: { effect: { kind: "paper-grain" } },
    plate: { effect: { kind: "paper-grain" } },
  },
});
```

`selectTheme` takes an `AppTheme` (or `null` for the build-time preset), not a theme id string.
