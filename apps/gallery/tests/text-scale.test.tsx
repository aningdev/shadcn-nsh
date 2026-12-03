import { expect, open, test } from "nsh/test";

import { nshGallery } from "../../../packages/theme/themes/nsh-gallery/index";
import {
  BAR_TEXT_CAP,
  CAPSULE_TEXT_CAP,
  capsuleHeight,
  textScaleCap,
} from "../../../packages/ui/lib/sizes";

const heights = nshGallery.spec.metrics.height;

function size(app: Awaited<ReturnType<typeof open>>, id: string): number {
  const box = app.layout(`id:${id}`);
  expect(box).toBeDefined();
  return box?.height ?? -1;
}

test("a control's rest height is its scale's with a pointer", async () => {
  const app = await open("./text-scale.fixture.tsx", { platform: "macos", reducedMotion: true });
  const steps = heights.pointer;
  expect(size(app, "button-sm")).toBe(steps.sm);
  expect(size(app, "button-default")).toBe(steps.md);
  expect(size(app, "button-lg")).toBe(steps.lg);
  // A word inside a group stands as tall as the buttons beside it.
  expect(size(app, "group-text")).toBe(steps.md);
  // A capsule's rest height is its own, unchanged by the system text size at 1.
  expect(size(app, "badge-sm")).toBe(18);
  expect(size(app, "badge-default")).toBe(20);
  expect(size(app, "kbd")).toBe(20);
  expect(size(app, "chip")).toBe(20);
});

test("a control's rest height is its scale's on a touch screen", async () => {
  const app = await open("./text-scale.fixture.tsx", { platform: "ios", reducedMotion: true });
  const steps = heights.touch;
  expect(size(app, "button-sm")).toBe(steps.sm);
  expect(size(app, "button-default")).toBe(steps.md);
  expect(size(app, "button-lg")).toBe(steps.lg);
  expect(size(app, "group-text")).toBe(steps.md);
  expect(size(app, "chip")).toBe(28);
});

test("a label draws in its size's type at rest", async () => {
  const app = await open("./text-scale.fixture.tsx", { platform: "macos", reducedMotion: true });
  const label = (id: string) => app.spanStyle(`id:${id} >> text:Save`).fontSize;
  expect(label("button-sm")).toBe(12);
  expect(label("button-default")).toBe(13);
  expect(label("button-lg")).toBe(14);
});

test("the text scale's helpers leave a rest box where it was", () => {
  // At the system's default size nothing grows: a capsule keeps its rest height.
  expect(textScaleCap()).toBe(1);
  expect(capsuleHeight(20)).toBe(20);
  expect(capsuleHeight(20, CAPSULE_TEXT_CAP)).toBe(20);
  // A capsule under 12 points stops sooner than a bar.
  expect(CAPSULE_TEXT_CAP).toBeLessThan(BAR_TEXT_CAP);
  expect(BAR_TEXT_CAP).toBe(1.35);
});
