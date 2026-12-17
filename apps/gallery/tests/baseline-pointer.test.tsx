import { expect, open, test } from "nsh/test";
import type { App } from "nsh/test";

import { find } from "./kit";

/** Press 2 points past the visible bottom edge: only a control's hit target is out there. */
async function touchBelow(app: App, selector: string, by = 1.5) {
  const frame = app.layout(selector);
  if (!frame) throw new Error(`no layout for ${selector}`);
  // An iOS press is a tap, and a tap lands by hit test, so 1.5 points past the visual edge is
  // still inside the 44-point hit target.
  await app.press(selector, {
    position: { x: frame.width / 2, y: frame.height + by },
  });
}

test("a touch below the visible control still lands on its 44-point target", async () => {
  const app = await open("./baseline-pointer.fixture.tsx", {
    platform: "ios",
    width: 360,
    height: 1100,
  });

  await touchBelow(app, "id:icon", 1);
  await app.waitUntil(() => find(app.texts(), "icon=") === "1");
  expect(find(app.texts(), "icon=")).toBe("1");

  await touchBelow(app, "id:check");
  await app.waitUntil(() => find(app.texts(), "check=") === "true");
  expect(find(app.texts(), "check=")).toBe("true");

  await touchBelow(app, "id:switch");
  await app.waitUntil(() => find(app.texts(), "switch=") === "true");
  expect(find(app.texts(), "switch=")).toBe("true");

  await touchBelow(app, "id:radio-b", 3);
  await app.waitUntil(() => find(app.texts(), "radio=") === "b");
  expect(find(app.texts(), "radio=")).toBe("b");
  await touchBelow(app, "id:tab-b", 3);
  await app.waitUntil(() => find(app.texts(), "tab=") === "b");
  expect(find(app.texts(), "tab=")).toBe("b");
});

test("a wheel inside a popover scrolls its list and leaves the page where it was", async () => {
  const app = await open("./baseline-pointer.fixture.tsx", {
    platform: "macos",
    width: 360,
    height: 500,
  });
  await app.press("id:open-popover");
  await app.waitFor("text:Row 1");
  await app.wheel("id:popover-list", { y: 120 });
  await app.waitUntil(() => Number(find(app.texts(), "list=")) > 0);
  expect(Number(find(app.texts(), "list="))).toBeGreaterThan(0);
  expect(find(app.texts(), "page=")).toBe("0");

  // The page itself still scrolls when the wheel is over it.
  await app.keyboard.press("escape");
  await app.wheel("id:page", { y: 120 });
  await app.waitUntil(() => Number(find(app.texts(), "page=")) > 0);
  expect(Number(find(app.texts(), "page="))).toBeGreaterThan(0);
});

test("a pointer moves an enabled slider and leaves a disabled one alone", async () => {
  // The cursor shape itself is not in the headless test API's view style; the styles live in
  // packages/ui/slider.tsx (cursor-pointer and disabled:cursor-not-allowed).
  const app = await open("./baseline-pointer.fixture.tsx", {
    platform: "macos",
    width: 360,
    height: 1100,
  });
  await app.drag("label:Opacity", { x: 120 });
  await app.waitUntil(() => Number(find(app.texts(), "slider=")) !== 40);
  expect(Number(find(app.texts(), "slider="))).toBeGreaterThan(60);

  await app.drag("label:Locked opacity", { x: -120 });
  expect(find(app.texts(), "disabled-slider=")).toBe("40");
});
