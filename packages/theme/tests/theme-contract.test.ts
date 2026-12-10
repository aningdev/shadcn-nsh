import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

type Vars = Record<string, string>;
type Theme = { cssVars: { theme: Vars; light: Vars; dark: Vars } };

const read = (file: string) =>
  JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8")) as Theme;

/** The shared contract: 9 `cssVars.theme` keys (`docs/theme.md`). */
const REQUIRED_THEME = [
  "font-sans",
  "font-mono",
  "radius",
  "radius-md",
  "radius-lg",
  "radius-xl",
  "scrim",
  "media",
  "on-media",
] as const;

/** The 34 per-appearance keys: 21 core, 4 paired inks, 4 status inks, 5 chart series. */
const REQUIRED_MODE = [
  "background",
  "card",
  "popover",
  "muted",
  "surface",
  "foreground",
  "muted-foreground",
  "faint",
  "primary",
  "primary-foreground",
  "secondary",
  "accent",
  "brand",
  "border",
  "line",
  "input",
  "ring",
  "info",
  "success",
  "warning",
  "destructive",
  "card-foreground",
  "popover-foreground",
  "secondary-foreground",
  "accent-foreground",
  "destructive-foreground",
  "info-foreground",
  "success-foreground",
  "warning-foreground",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
] as const;

const REMOVED = [
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
  "up",
  "warn",
  "brand-tint",
] as const;

const ours = read("../theme.json");

describe("theme.json (Theme v5)", () => {
  test("declares all 9 shared theme keys and 34 light/dark core keys", () => {
    for (const key of REQUIRED_THEME) {
      expect(key in ours.cssVars.theme, `theme.${key}`).toBe(true);
    }
    expect(ours.cssVars.theme["font-sans"]).toBe("system-ui");
    expect(ours.cssVars.theme["font-mono"]).toBe("monospace");
    expect(ours.cssVars.theme.radius).toBe(ours.cssVars.theme["radius-md"]);
    expect(Object.keys(ours.cssVars.light).sort()).toEqual([...REQUIRED_MODE].sort());
    expect(Object.keys(ours.cssVars.dark).sort()).toEqual([...REQUIRED_MODE].sort());
  });

  test("pairs every surface fill with its ink and emits the chart ramp", () => {
    for (const mode of ["light", "dark"] as const) {
      const vars = ours.cssVars[mode];
      for (const surface of ["card", "popover"]) {
        expect(vars[`${surface}-foreground`], `${mode} ${surface}-foreground`).toBe(
          "var(--foreground)",
        );
      }
      expect(vars["secondary-foreground"]).toBe("var(--foreground)");
      expect(vars["accent-foreground"]).toBe("var(--foreground)");
      for (const status of ["destructive", "info", "success", "warning"]) {
        expect(vars[`${status}-foreground`]?.trim()).toBeTruthy();
      }
      for (const series of [1, 2, 3, 4, 5]) {
        expect(vars[`chart-${series}`]?.trim()).toBeTruthy();
      }
    }
  });

  test("omits removed legacy keys (sidebar-*, *-tint, up/warn)", () => {
    for (const key of REMOVED) {
      expect(key in ours.cssVars.light, `light has removed ${key}`).toBe(false);
      expect(key in ours.cssVars.dark, `dark has removed ${key}`).toBe(false);
    }
  });
});
