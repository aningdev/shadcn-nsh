import { describe, expect, test } from "bun:test";

import { mergeSpec } from "../merge-spec";
import { compileNshTheme, defineTheme } from "../schema";
import { baseSpec } from "../themes/nsh-gallery";

describe("mergeSpec", () => {
  test("a surface patch with sheen merges sparsely and replaces the sheen array whole", () => {
    const base = {
      background: "card",
      border: "border",
      shadow: "md",
      sheen: [{ y: 1, blur: 2, color: "foreground" }],
    };
    const patch = {
      sheen: [{ y: 0, blur: 1, color: "primary" }],
    };
    expect(mergeSpec(base, patch)).toEqual({
      background: "card",
      border: "border",
      shadow: "md",
      sheen: [{ y: 0, blur: 1, color: "primary" }],
    });
  });

  test("defineTheme keeps inherited surface fields when a patch adds sheen", () => {
    const base = defineTheme({
      ...baseSpec,
      id: "sheen-base",
      label: "Sheen Base",
      surfaces: {
        ...baseSpec.surfaces,
        card: {
          ...baseSpec.surfaces.card,
          sheen: [{ y: 1, blur: 0.5, spread: 0, color: "foreground" }],
        },
      },
    });
    const extended = defineTheme({
      id: "sheen-ext",
      label: "Sheen Ext",
      extends: base.spec,
      surfaces: {
        card: { sheen: [{ y: 0, blur: 2, color: "primary" }] },
      },
    });
    expect(extended.spec.surfaces.card).toMatchObject({
      background: base.spec.surfaces.card.background,
      foreground: base.spec.surfaces.card.foreground,
      border: base.spec.surfaces.card.border,
      shadow: base.spec.surfaces.card.shadow,
      sheen: [{ y: 0, blur: 2, color: "primary" }],
    });
  });
});

describe("mergeTokens derived foregrounds", () => {
  const derived = {
    "primary-ink": "oklch(0.4 0.1 200)",
    "card-foreground": "oklch(0.4 0.1 201)",
    "popover-foreground": "oklch(0.4 0.1 202)",
    "secondary-foreground": "oklch(0.4 0.1 203)",
    "accent-foreground": "oklch(0.4 0.1 204)",
  } as const;
  const baseWithDerived = defineTheme({
    ...baseSpec,
    id: "derived-base",
    label: "Derived Base",
    tokens: {
      ...baseSpec.tokens,
      light: { ...baseSpec.tokens.light, ...derived },
      dark: { ...baseSpec.tokens.dark, ...derived },
    },
  });
  const { "primary-ink": _ink, ...coreLight } = baseSpec.tokens.light;
  const lightPalette = { ...coreLight, primary: "oklch(0.52 0.19 252)" };

  test("a one-side palette clears only undeclared derived foregrounds on that side", () => {
    const lightOnly = defineTheme({
      id: "light-only",
      label: "Light Only",
      extends: baseWithDerived.spec,
      tokens: { light: lightPalette },
    });
    for (const key of Object.keys(derived)) {
      expect(lightOnly.spec.tokens.light[key as keyof typeof derived]).toBeUndefined();
      expect(lightOnly.spec.tokens.dark[key as keyof typeof derived]).toBe(
        derived[key as keyof typeof derived],
      );
    }
    const compiled = compileNshTheme(lightOnly.spec);
    expect(compiled.cssVars.light["primary-ink"]).toBe("var(--primary)");
    expect(compiled.cssVars.light["card-foreground"]).toBe("var(--foreground)");
  });

  test("a side's palette keeps derived foregrounds it declares and clears the rest", () => {
    const declared = defineTheme({
      id: "declared-ink",
      label: "Declared Ink",
      extends: baseWithDerived.spec,
      tokens: {
        light: {
          ...lightPalette,
          "primary-ink": "oklch(0.5 0.1 100)",
          "card-foreground": "oklch(0.5 0.1 101)",
        },
      },
    });
    expect(declared.spec.tokens.light["primary-ink"]).toBe("oklch(0.5 0.1 100)");
    expect(declared.spec.tokens.light["card-foreground"]).toBe("oklch(0.5 0.1 101)");
    expect(declared.spec.tokens.light["popover-foreground"]).toBeUndefined();
    expect(declared.spec.tokens.light["secondary-foreground"]).toBeUndefined();
    expect(declared.spec.tokens.light["accent-foreground"]).toBeUndefined();
    expect(declared.spec.tokens.dark["primary-ink"]).toBe(derived["primary-ink"]);
    expect(declared.spec.tokens.dark["card-foreground"]).toBe(derived["card-foreground"]);
  });

  test("a material patch replaces the inherited MaterialSpec whole", () => {
    const base = { material: { glass: "regular", blur: "regular" } };
    expect(mergeSpec<unknown>(base, { material: { blur: "thick" } })).toEqual({
      material: { blur: "thick" },
    });
    expect(mergeSpec<unknown>(base, { material: null })).toEqual({ material: null });
  });
});
