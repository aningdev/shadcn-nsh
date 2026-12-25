import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

type Vars = Record<string, string>;
type Theme = { cssVars: { theme: Vars; light: Vars; dark: Vars } };

const read = (file: string) =>
  JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8")) as Theme;

/** The shared contract: 7 `cssVars.theme` keys (`docs/theme.md`). */
const REQUIRED_THEME = [
  "font-sans",
  "font-mono",
  "radius",
  "radius-md",
  "radius-lg",
  "radius-xl",
  "scrim",
] as const;

/** The 29 per-appearance keys: 19 core, `primary-line`, 4 paired inks, 5 chart series. */
const REQUIRED_MODE = [
  "background",
  "card",
  "popover",
  "muted",
  "foreground",
  "muted-foreground",
  "primary",
  "primary-foreground",
  "primary-ink",
  "primary-line",
  "secondary",
  "accent",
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
  "primary-tint",
  "brand",
] as const;

const ours = read("../theme.json");

describe("theme.json", () => {
  test("declares all 7 shared theme keys and 29 light/dark appearance keys", () => {
    for (const key of REQUIRED_THEME) {
      expect(key in ours.cssVars.theme, `theme.${key}`).toBe(true);
    }
    expect(ours.cssVars.theme["font-sans"]).toBe("system-ui");
    expect(ours.cssVars.theme["font-mono"]).toBe("monospace");
    expect(ours.cssVars.theme.radius).toBe(ours.cssVars.theme["radius-md"]);
    expect(Object.keys(ours.cssVars.light).toSorted()).toEqual(REQUIRED_MODE.toSorted());
    expect(Object.keys(ours.cssVars.dark).toSorted()).toEqual(REQUIRED_MODE.toSorted());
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
