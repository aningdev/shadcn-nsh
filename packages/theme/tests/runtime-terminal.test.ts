import { afterEach, describe, expect, test } from "bun:test";

import { ALL_THEMES, nshGallery } from "../themes";
import { installNshMock, themeWithVars } from "./runtime-json-harness";

await installNshMock({ desktop: true, idiom: "terminal" });

const stateMod = await import("../runtime/state");
const metricsMod = await import("../runtime/metrics");

const { selectTheme } = stateMod;
const { controlHeight, metrics } = metricsMod;

afterEach(() => selectTheme(null));

describe("theme.json metrics in the terminal", () => {
  test("height and control keep one character row/column even with token overrides", () => {
    for (const theme of ALL_THEMES) {
      selectTheme(theme);
      expect(metrics.height, theme.id).toEqual({ sm: 16, md: 16, lg: 16 });
      expect(controlHeight.md, theme.id).toBe(16);
      expect(metrics.control, theme.id).toEqual({ padding: 8, gap: 8 });
      expect(metrics.height).toBe(metrics.height);
      expect(Object.isFrozen(metrics.height)).toBe(true);
      expect(metrics.icon, theme.id).toEqual(theme.spec.metrics.icon.pointer);
    }
    selectTheme(
      themeWithVars(nshGallery, {
        "height-md": "40px",
        "control-padding": "20px",
        "icon-md": "24px",
      }),
    );
    expect(metrics.height).toEqual({ sm: 16, md: 16, lg: 16 });
    expect(metrics.control).toEqual({ padding: 8, gap: 8 });
    expect(metrics.icon.md).toBe(24);
  });
});
