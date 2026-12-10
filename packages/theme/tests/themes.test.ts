/**
 * Structural invariants across all themes (`docs/theme.md`).
 */
import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

import { isLens, resolveMaterial } from "../materials";
import type { SurfaceRole, TypeRole } from "../schema";
import { ALL_THEMES, BUILD_ROOT_THEME, nshGallery } from "../themes";

const root = path.join(import.meta.dir, "../../..");
const readJson = (rel: string) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));

const SURFACE_ROLES: readonly SurfaceRole[] = [
  "card",
  "chrome",
  "raised",
  "inset",
  "overlay",
  "modal",
  "hint",
  "glass",
  "primary",
];

const TYPE_ROLES: readonly TypeRole[] = [
  "caption",
  "detail",
  "body",
  "label",
  "title",
  "headline",
  "display",
];

/** The 33 per-appearance keys every theme emits (`docs/theme.md`). */
const APPEARANCE_KEY_COUNT = 33;

const REMOVED_COLOR_PREFIXES = ["sidebar-"];

/** The surface role a face names (`{ surface: "glass" }`) in one appearance, or `null`. */
function faceRole(face: unknown, mode: "light" | "dark"): SurfaceRole | null {
  const flat =
    typeof face === "object" && face !== null && "light" in face
      ? (face as Record<string, unknown>)[mode]
      : face;
  if (typeof flat !== "object" || flat === null) return null;
  const role = (flat as { readonly surface?: unknown }).surface;
  return typeof role === "string" ? (role as SurfaceRole) : null;
}

describe("theme definitions & exported theme.json", () => {
  test("ships 6 themes with nsh-gallery as build root", () => {
    expect(ALL_THEMES.map((t) => t.id)).toEqual([
      "nsh-gallery",
      "shadcn",
      "solid-glass",
      "apple",
      "material",
      "winui",
    ]);
    expect(BUILD_ROOT_THEME).toBe("nsh-gallery");
    expect(readJson("packages/theme/theme.json")).toEqual(nshGallery.theme);
  });

  const expectedLightKeys = Object.keys(nshGallery.theme.cssVars.light).sort();
  const expectedDarkKeys = Object.keys(nshGallery.theme.cssVars.dark).sort();

  for (const entry of ALL_THEMES) {
    test(`${entry.id}: has identical ${APPEARANCE_KEY_COUNT} light/dark keys, no removed keys, and all ${SURFACE_ROLES.length} surfaces`, () => {
      const lightKeys = Object.keys(entry.theme.cssVars.light).sort();
      const darkKeys = Object.keys(entry.theme.cssVars.dark).sort();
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
      expect(entry.spec.motion.state.duration).toBeGreaterThanOrEqual(0);
    });
  }

  test("only `glass` wears a lens; a reading panel blurs and tints", () => {
    for (const entry of ALL_THEMES) {
      const surfaces = entry.spec.surfaces;
      for (const mode of ["light", "dark"] as const) {
        for (const role of SURFACE_ROLES) {
          const layer = surfaces[role];
          const merged = { ...layer, ...layer[mode] };
          const lens = merged.material != null && isLens(resolveMaterial(merged.material, mode));
          // `glass` may refract or not; every other role blurs and tints only.
          if (role !== "glass") {
            expect({ theme: entry.id, role, mode, lens }).toEqual({
              theme: entry.id,
              role,
              mode,
              lens: false,
            });
          }
        }
        for (const face of [
          entry.spec.controls.button.secondary.face,
          entry.spec.controls.button.outline.face,
        ]) {
          const role = faceRole(face, mode);
          if (!role) continue;
          const layer = surfaces[role];
          const merged = { ...layer, ...layer[mode] };
          expect(Boolean(merged.material && isLens(resolveMaterial(merged.material, mode)))).toBe(
            false,
          );
        }
        const indicator = entry.spec.controls.tabs.indicator;
        const selected = { ...indicator, ...indicator[mode] };
        expect(selected.material != null && isLens(resolveMaterial(selected.material, mode))).toBe(
          false,
        );
      }
    }
  });

  test("preserves documented sparse overrides across platform themes", () => {
    const byId = Object.fromEntries(ALL_THEMES.map((t) => [t.id, t]));
    // Material grows switch thumb on checked; others degenerate to "same"
    expect(byId.material!.spec.controls.switch.thumb.on).not.toBe("same");
    expect(byId.shadcn!.spec.controls.switch.thumb.on).toBe("same");
    // WinUI's slider thumb is a disc around the shared indicator dot; others keep one disc
    expect(byId.winui!.spec.controls.dot).toMatchObject({
      inset: { pointer: 4, touch: 5 },
      hover: { pointer: 3, touch: 4 },
      pressed: { pointer: 5, touch: 6 },
      color: "primary",
    });
    expect(byId.shadcn!.spec.controls.dot.color).toBeUndefined();
    // Double focus style uses innerColor only on WinUI
    expect(byId.winui!.spec.feedback.focus.style).toBe("double");
  });
});
