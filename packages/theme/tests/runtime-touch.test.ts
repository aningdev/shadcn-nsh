import { afterEach, describe, expect, test } from "bun:test";

import { SHARED_TYPE_SCALE } from "../schema";
import type { TypeRole } from "../spec";
import { ALL_THEMES, nshGallery } from "../themes";
import { installNshMock, themeWithVars } from "./nsh-mock";

await installNshMock({ desktop: false, idiom: "phone" });

const stateMod = await import("../runtime/state");
const metricsMod = await import("../runtime/metrics");
const feedbackMod = await import("../runtime/feedback");
const motionMod = await import("../runtime/motion");

const { selectTheme } = stateMod;
const { controlHeight, font, hitTarget, iconSize, metrics, snapStroke, stroke } = metricsMod;
const { feedback, RING_SEPARATOR } = feedbackMod;
const { exitRole, motion } = motionMod;

afterEach(() => selectTheme(null));

describe("theme.json metrics on the touch tier", () => {
  test("runtime values match every theme spec (touch tier)", () => {
    for (const theme of ALL_THEMES) {
      selectTheme(theme);
      const spec = theme.spec;
      expect(metrics.height, theme.id).toEqual(spec.metrics.height.touch);
      expect(metrics.icon, theme.id).toEqual(spec.metrics.icon.touch);
      expect(metrics.density, theme.id).toEqual(spec.metrics.density.touch);
      expect(metrics.control, theme.id).toEqual(spec.metrics.control.touch);
      expect(metrics.item, theme.id).toEqual(spec.metrics.item.touch);
      expect(metrics.hit, theme.id).toBe(spec.metrics.hit.touch);
      expect(hitTarget(), theme.id).toBe(spec.metrics.hit.touch);
      expect(controlHeight.md, theme.id).toBe(spec.metrics.height.touch.md);
      expect(iconSize.lg, theme.id).toBe(spec.metrics.icon.touch.lg);
      expect(stroke.hairline, theme.id).toBe(snapStroke(spec.metrics.stroke.hairline));
      for (const role of Object.keys(spec.metrics.typography) as TypeRole[]) {
        expect(font.size(role), `${theme.id} ${role}`).toBe(SHARED_TYPE_SCALE[role].fontSize.touch);
        expect(font.lineHeight(role), `${theme.id} ${role}`).toBe(
          SHARED_TYPE_SCALE[role].lineHeight.touch,
        );
        expect(font.weight(role), `${theme.id} ${role}`).toBe(
          spec.metrics.typography[role].fontWeight,
        );
        expect(font.letterSpacing(role), `${theme.id} ${role}`).toBe(
          spec.metrics.typography[role].letterSpacing,
        );
      }
      const ring = feedback.focusRing();
      expect(ring.outlineWidth, theme.id).toBe(spec.feedback.focus.width);
      expect(ring.outlineOffset, theme.id).toBe(
        spec.feedback.focus.offset + (spec.feedback.focus.style === "double" ? RING_SEPARATOR : 0),
      );
      for (const role of ["instant", "fast", "base", "slow", "slower"] as const) {
        expect(motion[role].duration, `${theme.id} ${role}`).toBe(spec.motion[role].duration);
      }
      expect(motion.exitSpec("popoverEnter").duration, theme.id).toBe(
        spec.motion[exitRole(spec.motion.presets.popoverEnter.timing)].duration,
      );
    }
  });

  test("reads the -touch token, ignoring the pointer token for tiered metrics", () => {
    selectTheme(
      themeWithVars(nshGallery, {
        "height-md": "40px",
        "height-md-touch": "56px",
        "text-body": "18px",
        "text-body-touch": "21px",
        "text-body-touch--line-height": "27px",
      }),
    );
    expect(controlHeight.md).toBe(56);
    expect(font.size("body")).toBe(21);
    expect(font.lineHeight("body")).toBe(27);
  });
});
