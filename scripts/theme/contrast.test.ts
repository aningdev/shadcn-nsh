/**
 * Unit tests for WCAG contrast and fill-separation checks (`scripts/theme/contrast.ts`).
 */
import { describe, expect, test } from "bun:test";

import { materials } from "../../packages/theme/materials";
import { defineTheme } from "../../packages/theme/schema";
import type { ThemePatch } from "../../packages/theme/spec";
import { ALL_THEMES, apple, nshGallery, shadcn, winui } from "../../packages/theme/themes";
import {
  checkContrast,
  cssReadability,
  exception,
  listFillsOn,
  readFills,
  readResults,
  themeFills,
  themePairs,
} from "./contrast";

function patchTheme(overrides: Omit<ThemePatch, "id" | "label" | "extends">) {
  return defineTheme({
    id: "fixture",
    label: "Fixture",
    extends: nshGallery.spec,
    ...overrides,
  });
}

describe("themePairs", () => {
  test("all role and surface pairs pass on nsh-gallery", () => {
    const results = themePairs(nshGallery, "light");
    expect(results.some((r) => r.fg === "foreground" && r.bg === "background" && r.pass)).toBe(
      true,
    );
    expect(results.some((r) => r.fg === "primary-foreground" && r.bg === "primary" && r.pass)).toBe(
      true,
    );
    expect(results.some((r) => r.bg === "surface.card" && r.pass)).toBe(true);
  });

  test("a low-contrast foreground/background fails with ratio < 4.5", () => {
    const low = patchTheme({
      tokens: {
        light: {
          ...nshGallery.spec.tokens.light,
          foreground: "oklch(0.75 0 0)",
          background: "oklch(0.95 0 0)",
        },
      },
    });
    const hit = themePairs(low, "light").find(
      (r) => r.fg === "foreground" && r.bg === "background",
    );
    expect(hit).toBeDefined();
    expect(hit!.pass).toBe(false);
    expect(hit!.ratio).toBeLessThan(4.5);
  });

  test("the primary's label is checked on the fill a theme gives it under the pointer", () => {
    const hoverOf = (theme: typeof nshGallery) =>
      themePairs(theme, "light").find((r) => r.bg === "feedback.hover.primary.face");
    expect(hoverOf(nshGallery)).toBeUndefined();
    const ink = nshGallery.spec.tokens.light["primary-foreground"];
    const unreadable = patchTheme({ feedback: { hover: { primary: { face: ink } } } });
    expect(hoverOf(unreadable)?.pass).toBe(false);
  });

  test("surface pairs check surface foreground and composite translucent backgrounds over page", () => {
    const overlayOf = (alpha: number) =>
      patchTheme({
        surfaces: {
          overlay: {
            background: { color: "primary", alpha },
            foreground: "primary-foreground",
          },
        },
      });
    const pairOf = (alpha: number) =>
      themePairs(overlayOf(alpha), "light").find((r) => r.bg === "surface.overlay")!;

    const solid = pairOf(1);
    expect(solid.fg).toBe("primary-foreground");
    expect(solid.pass).toBe(true);
    // 90% of the fill over the page is not the fill: the pair is measured on the composite (here the
    // lime blended toward the light page), so its ratio differs from the solid fill's.
    expect(pairOf(0.9).ratio).not.toBeCloseTo(solid.ratio, 1);
  });

  test("pressed primary pair is checked when feedback.press.primary defines face and ink", () => {
    const entry = patchTheme({
      feedback: {
        press: {
          primary: {
            opacity: 1,
            face: "oklch(0.2 0 0)",
            ink: "oklch(0.98 0 0)",
          },
        },
      },
    });
    const pressed = themePairs(entry, "light").find((r) => r.bg === "feedback.press.primary.face");
    expect(pressed).toBeDefined();
    expect(pressed!.pass).toBe(true);
  });
});

describe("required tiers", () => {
  const grey = "#8f8f8f"; // 3.2:1 on white
  const onWhite = (tokens: Record<string, string>) =>
    patchTheme({
      tokens: { light: { ...nshGallery.spec.tokens.light, background: "#ffffff", ...tokens } },
    });

  test("a 3.2:1 non-text pair (focus ring) passes at the 3:1 tier", () => {
    const hit = themePairs(onWhite({ ring: grey }), "light").find(
      (r) => r.fg === "ring" && r.bg === "background",
    );
    expect(hit).toBeDefined();
    expect(hit!.required).toBe(3);
    expect(hit!.ratio).toBeGreaterThan(3.1);
    expect(hit!.ratio).toBeLessThan(3.4);
    expect(hit!.pass).toBe(true);
  });

  test("a 3.2:1 text pair fails at the 4.5:1 tier", () => {
    const hit = themePairs(onWhite({ foreground: grey }), "light").find(
      (r) => r.fg === "foreground" && r.bg === "background",
    );
    expect(hit).toBeDefined();
    expect(hit!.required).toBe(4.5);
    expect(hit!.ratio).toBeGreaterThan(3.1);
    expect(hit!.pass).toBe(false);
  });

  const withField = (ground: string, edge: string) =>
    patchTheme({
      tokens: { light: { ...nshGallery.spec.tokens.light, background: "#ffffff" } },
      controls: { field: { face: ground, edge: { color: edge, sides: true, bottom: edge } } },
    });
  const fieldEdgeOnPage = (entry: ReturnType<typeof patchTheme>) =>
    themePairs(entry, "light").find((r) => r.fg === "field.edge" && r.bg === "background");

  test("a quiet edge on a fill that does not separate from the ground fails at 3:1", () => {
    const hit = fieldEdgeOnPage(withField("#ffffff", "#eeeeee"));
    expect(hit).toBeDefined();
    expect(hit!.required).toBe(3);
    expect(hit!.pass).toBe(false);
  });

  test("a quiet edge on a fill that separates from the ground is not checked", () => {
    expect(fieldEdgeOnPage(withField("#e0e0e0", "#eeeeee"))).toBeUndefined();
  });

  test("a bare control (fill none) is checked on its edge alone, a missing edge is not", () => {
    const choice = patchTheme({
      controls: { choice: { face: "none", edge: { color: "#eeeeee", width: 1 } } },
    });
    expect(themePairs(choice, "light").some((r) => r.fg === "choice.edge")).toBe(true);
    const bare = patchTheme({
      controls: { field: { edge: { color: "none", sides: false, bottom: "none" } } },
    });
    expect(themePairs(bare, "light").some((r) => r.fg === "field.edge")).toBe(false);
  });
});

describe("themeFills", () => {
  test("translucent fill is composited over each ground and meets fillFloor", () => {
    const results = themeFills(apple, "light");
    expect(results.map((r) => [r.fill, r.ground])).toEqual([
      ["accent", "background"],
      ["accent", "card"],
      ["accent", "popover"],
      ["list.hover", "chrome"],
      ["list.hover", "background"],
      ["list.hover", "card"],
      ["list.hover", "popover"],
      ["list.highlight", "chrome"],
      ["list.highlight", "background"],
      ["list.highlight", "card"],
      ["list.highlight", "popover"],
      ["list.selected", "chrome"],
      ["list.selected", "background"],
      ["list.selected", "card"],
      ["list.selected", "popover"],
      ["list.selectedHover", "chrome"],
      ["list.selectedHover", "background"],
      ["list.selectedHover", "card"],
      ["list.selectedHover", "popover"],
      ["list.option.selected", "popover"],
      ["list.option.highlight", "popover"],
    ]);
    for (const r of results) {
      expect(r.pass).toBe(true);
      expect(Math.abs(r.deltaL)).toBeGreaterThanOrEqual(r.floor);
    }
  });

  test("list state fills strengthen in order and move the same way from each ground", () => {
    for (const theme of ALL_THEMES) {
      for (const mode of ["light", "dark"] as const) {
        const fills = themeFills(theme, mode);
        for (const ground of ["chrome", "background", "card", "popover"]) {
          const hover = fills.find((r) => r.fill === "list.hover" && r.ground === ground)!;
          const selected = fills.find((r) => r.fill === "list.selected" && r.ground === ground)!;
          const selectedHover = fills.find(
            (r) => r.fill === "list.selectedHover" && r.ground === ground,
          )!;
          expect(Math.abs(hover.deltaL)).toBeGreaterThanOrEqual(0.015);
          expect(Math.abs(selected.deltaL)).toBeGreaterThan(Math.abs(hover.deltaL));
          expect(Math.abs(selectedHover.deltaL)).toBeGreaterThan(Math.abs(selected.deltaL));
          const direction = mode === "light" ? -1 : 1;
          expect(Math.sign(hover.deltaL)).toBe(direction);
          expect(Math.sign(selected.deltaL)).toBe(direction);
          expect(Math.sign(selectedHover.deltaL)).toBe(direction);
        }
      }
    }
  });

  test("list states also separate on the measured light sidebar composite", () => {
    const sidebar = { r: 224, g: 224, b: 224, a: 1 };
    for (const theme of ALL_THEMES) {
      const fills = listFillsOn(theme, "light", sidebar);
      const hover = fills.find((r) => r.fill === "list.hover")!;
      const selected = fills.find((r) => r.fill === "list.selected")!;
      const selectedHover = fills.find((r) => r.fill === "list.selectedHover")!;
      expect(hover.deltaL).toBeLessThan(0);
      expect(selected.deltaL).toBeLessThan(0);
      expect(selectedHover.deltaL).toBeLessThan(0);
      expect(Math.abs(selected.deltaL)).toBeGreaterThan(Math.abs(hover.deltaL));
      expect(Math.abs(selectedHover.deltaL)).toBeGreaterThan(Math.abs(selected.deltaL));
    }
  });

  test("a popup's current row is stronger than its chosen row, on the popup and on glass", () => {
    // Measured on the Apple theme's glass popup over a light page.
    const glass = { r: 231, g: 231, b: 231, a: 1 };
    for (const theme of ALL_THEMES) {
      const popups = [
        ...(["light", "dark"] as const).map((mode) =>
          themeFills(theme, mode).filter((r) => r.ground === "popover"),
        ),
        listFillsOn(theme, "light", glass, "glass"),
      ];
      for (const fills of popups) {
        const current = fills.find((r) => r.fill === "list.option.highlight")!;
        expect(current.pass).toBe(true);
        // A theme may mark its chosen row by the check alone, with no fill to compare.
        if (theme.spec.controls.list.option.selected === "transparent") continue;
        const chosen = fills.find((r) => r.fill === "list.option.selected")!;
        expect(chosen.pass).toBe(true);
        // nsh-gallery's current row differs by its brand hue, not only by lightness.
        if (theme.id === nshGallery.id) continue;
        expect(Math.abs(current.deltaL)).toBeGreaterThan(Math.abs(chosen.deltaL));
      }
    }
  });

  test("a selected fill identical to its ground fails fill separation", () => {
    const flat = patchTheme({
      tokens: {
        light: {
          ...nshGallery.spec.tokens.light,
        },
      },
      controls: {
        ...nshGallery.spec.controls,
        list: {
          item: {
            ...nshGallery.spec.controls.list.item,
            selected: { color: "background", alpha: 1 },
          },
        },
      },
    });
    const hit = themeFills(flat, "light").find(
      (r) => r.fill === "list.selected" && r.ground === "background",
    );
    expect(hit).toBeDefined();
    expect(hit!.pass).toBe(false);
    expect(hit!.deltaL).toBe(0);
  });

  test("identical fill and ground fails fill separation", () => {
    const flat = patchTheme({
      tokens: {
        light: {
          ...shadcn.spec.tokens.light,
          accent: "oklch(1 0 0)",
          background: "oklch(1 0 0)",
        },
      },
    });
    const hit = themeFills(flat, "light").find(
      (r) => r.fill === "accent" && r.ground === "background",
    );
    expect(hit).toBeDefined();
    expect(hit!.pass).toBe(false);
    expect(hit!.deltaL).toBe(0);
  });
});

describe("cssReadability", () => {
  test("every CSS material fill reads over black and white in every shipped theme", () => {
    for (const entry of ALL_THEMES) {
      for (const mode of ["light", "dark"] as const) {
        const rows = cssReadability(entry, mode);
        expect(rows.length).toBeGreaterThan(0);
        for (const row of rows) {
          expect(
            row.readable,
            `${entry.id} ${mode} ${row.material}@${row.intensity} ${row.layer}${row.linux ? " linux" : ""}`,
          ).toBe(true);
          expect(row.foreground).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  test("checks all three built-in materials at 0.5 on every layer", () => {
    for (const entry of ALL_THEMES) {
      for (const mode of ["light", "dark"] as const) {
        const rows = cssReadability(entry, mode).filter((row) => !row.linux);
        for (const name of Object.keys(materials)) {
          expect(rows.some((row) => row.material === name && row.intensity === 0.5)).toBe(true);
        }
      }
    }
  });

  test("checks a layer at its own declared material and intensity", () => {
    for (const mode of ["light", "dark"] as const) {
      const rows = cssReadability(apple, mode);
      const modal = rows.find(
        (row) =>
          !row.linux && row.layer === "modal" && row.material === "acrylic" && row.intensity === 1,
      );
      expect(modal).toBeDefined();
      expect(modal?.opacity).toBeCloseTo(mode === "light" ? 0.88 : 0.96, 3);

      const chrome = cssReadability(winui, mode).find(
        (row) =>
          !row.linux && row.layer === "chrome" && row.material === "acrylic" && row.intensity === 1,
      );
      expect(chrome?.opacity).toBeCloseTo(mode === "light" ? 0.88 : 0.912, 3);
    }
  });

  test("an unreadable CSS fill is flagged", () => {
    const unreadable = defineTheme({
      extends: nshGallery.spec,
      id: "test-unreadable-material",
      label: "Test Unreadable Material",
      surfaces: {
        chrome: {
          background: "#ffffff",
          foreground: "#ffffff",
          material: "glass-clear",
          intensity: 1,
        },
      },
    });
    const row = cssReadability(unreadable, "light").find(
      (m) => !m.linux && m.layer === "chrome" && m.material === "glass-clear" && m.intensity === 1,
    )!;
    expect(row.readable).toBe(false);
    expect(row.foreground).toBeLessThan(4.5);
  });
});

describe("shipped themes", () => {
  test("all non-waived pairs and all fill checks pass across every shipped theme", () => {
    const unwaivedFails = readResults().filter((r) => !r.pass && !exception(r));
    expect(unwaivedFails).toEqual([]);
    const fillFails = readFills().filter((r) => !r.pass);
    expect(fillFails).toEqual([]);
  });

  test("contrast waivers only cover documented Apple/shadcn/nsh-gallery/WinUI exceptions", () => {
    const waived = readResults().filter((r) => !r.pass && exception(r));
    expect(waived.length).toBeGreaterThan(0);
    for (const r of waived) {
      expect(exception(r, ALL_THEMES)).toBeTruthy();
    }
  });

  test("a waiver is scoped to the pool passed alongside it", () => {
    const waived = readResults().find((r) => !r.pass && exception(r));
    expect(waived).toBeDefined();
    expect(exception(waived!)).toBeTruthy();
    expect(
      exception(
        waived!,
        ALL_THEMES.filter((t) => t.id !== waived!.theme),
      ),
    ).toBeUndefined();
  });

  test("checkContrast filters results, fills and CSS material fills to the requested themes", () => {
    const { log, failures } = checkContrast(["apple"]);
    expect(failures).toEqual([]);
    const text = log.join("\n");
    expect(text).toContain("theme:contrast: apple:");
    expect(text).not.toMatch(/theme:contrast: (nsh-gallery|shadcn|material|winui)\b/);
    const cssFills = ["light", "dark"].flatMap((mode) =>
      cssReadability(apple, mode as "light" | "dark"),
    );
    expect(text).toContain(`theme:contrast: every CSS material fill reads (${cssFills.length})`);
  });
});
