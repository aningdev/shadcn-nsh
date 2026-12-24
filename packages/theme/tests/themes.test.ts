/**
 * Structural invariants across all themes (`docs/theme.md`).
 */
import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

import type { SurfaceRole, TypeRole } from "../schema";
import { ALL_THEMES, BUILD_ROOT_THEME, CORE_THEMES, nshGallery, STYLE_PRESETS } from "../themes";

const root = path.join(import.meta.dir, "../../..");
const readJson = (rel: string) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));

const SURFACE_ROLES: readonly SurfaceRole[] = [
  "card",
  "chrome",
  "inset",
  "overlay",
  "modal",
  "hint",
  "glass",
];

const TYPE_ROLES: readonly TypeRole[] = [
  "micro",
  "caption",
  "detail",
  "body",
  "label",
  "title",
  "headline",
  "display",
];

/** The 28 per-appearance keys every theme emits (`docs/theme.md`). */
const APPEARANCE_KEY_COUNT = 28;

const REMOVED_COLOR_PREFIXES = ["sidebar-"];

describe("theme definitions & exported theme.json", () => {
  test("ships the five core themes, then the style presets, with nsh-gallery as build root", () => {
    expect(CORE_THEMES.map((t) => t.id)).toEqual([
      "nsh-gallery",
      "shadcn",
      "apple",
      "material",
      "winui",
    ]);
    expect(ALL_THEMES).toEqual([...CORE_THEMES, ...STYLE_PRESETS]);
    expect(BUILD_ROOT_THEME).toBe("nsh-gallery");
    expect(readJson("packages/theme/theme.json")).toEqual(nshGallery.theme);
  });

  const expectedLightKeys = Object.keys(nshGallery.theme.cssVars.light).toSorted();
  const expectedDarkKeys = Object.keys(nshGallery.theme.cssVars.dark).toSorted();

  for (const entry of ALL_THEMES) {
    test(`${entry.id}: has identical ${APPEARANCE_KEY_COUNT} light/dark keys, no removed keys, and all ${SURFACE_ROLES.length} surfaces`, () => {
      const lightKeys = Object.keys(entry.theme.cssVars.light).toSorted();
      const darkKeys = Object.keys(entry.theme.cssVars.dark).toSorted();
      expect(lightKeys).toEqual(expectedLightKeys);
      expect(darkKeys).toEqual(expectedDarkKeys);
      expect(lightKeys).toHaveLength(APPEARANCE_KEY_COUNT);

      for (const k of [...lightKeys, ...Object.keys(entry.theme.cssVars.theme)]) {
        for (const banned of REMOVED_COLOR_PREFIXES) {
          expect(k.startsWith(banned)).toBe(false);
        }
        expect(k.endsWith("-tint")).toBe(false);
        expect(k === "up" || k === "warn").toBe(false);
      }

      for (const role of SURFACE_ROLES) {
        expect(entry.spec.surfaces[role]).toBeDefined();
      }
      for (const typeRole of TYPE_ROLES) {
        expect(entry.spec.metrics.typography[typeRole]).toBeDefined();
      }

      expect(entry.spec.metrics.stroke.hairline).toBeGreaterThan(0);
      expect(entry.spec.feedback.press.scale).toBeGreaterThan(0);
      expect(entry.spec.motion.instant.duration).toBeGreaterThanOrEqual(0);
    });
  }

  test("only Apple and WinUI ask for a window material", () => {
    const byId = Object.fromEntries(ALL_THEMES.map((t) => [t.id, t]));
    expect(byId.apple!.spec.window).toEqual({ backdrop: "sidebar", parts: "system" });
    expect(byId.winui!.spec.window).toEqual({
      backdrop: "window",
      content: {
        face: { light: "oklch(1 0 0 / 0.502)", dark: "oklch(0.348 0 0 / 0.298)" },
        corner: 8,
        edge: { light: "oklch(0 0 0 / 0.059)", dark: "oklch(1 0 0 / 0.051)" },
      },
    });
    for (const id of ["nsh-gallery", "shadcn", "material"]) {
      expect(byId[id]!.spec.window).toBeUndefined();
    }
  });

  test("nsh-gallery presses at the NSH guide values over soft-settle", () => {
    const spec = nshGallery.spec;
    expect(spec.feedback.press.scale).toBe(0.97);
    expect(spec.feedback.press.compactScale).toBe(0.95);
    expect(spec.motion.presets.press).toEqual({
      timing: { duration: 180, easing: "soft-settle" },
    });
    expect(spec.motion.instant).toEqual({ duration: 120, easing: "out-cubic" });
    expect(spec.motion.fast).toEqual({ duration: 180, easing: "out-cubic" });
  });

  test("preserves documented sparse overrides across platform themes", () => {
    const byId = Object.fromEntries(ALL_THEMES.map((t) => [t.id, t]));
    // Material grows switch thumb on checked; others degenerate to "same"
    expect(byId.material!.spec.controls.switch.thumb.on).not.toBe("same");
    for (const id of ["nsh-gallery", "shadcn", "apple", "winui"]) {
      expect(byId[id]!.spec.controls.switch.thumb.on, id).toBe("same");
    }
    // WinUI's slider thumb is a disc around the shared indicator dot; others keep one disc
    expect(byId.winui!.spec.controls.dot).toMatchObject({
      inset: { pointer: 4, touch: 5 },
      hover: { pointer: 3, touch: 4 },
      pressed: { pointer: 5, touch: 6 },
      color: "primary",
    });
    expect(byId.shadcn!.spec.controls.dot.color).toBeUndefined();
    // Double focus style uses innerColor only on WinUI
    const winuiFocus = byId.winui!.spec.feedback.focus;
    expect(winuiFocus.style).toBe("double");
    expect(winuiFocus.innerColor).toEqual({ light: "oklch(1 0 0)", dark: "oklch(0.14479 0 0)" });
  });
});
