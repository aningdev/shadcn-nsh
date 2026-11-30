import { expect, open, test } from "nsh/test";

/** A stub records the platform's selection call so the test can count user changes. */
function device(calls: number[]) {
  return {
    modules: {
      "nsh/mobile": {
        isAvailable: true,
        "Haptics.selection": () => {
          calls.push(1);
        },
      },
    },
  };
}

test("drawn controls tick on user changes, never on values the app sets", async () => {
  const calls: number[] = [];
  const app = await open("./haptics.fixture.tsx", device(calls));
  expect(calls.length).toBe(0);

  await app.press("id:check");
  await app.press("id:switch");
  await app.press("id:toggle");
  await app.press("id:radio-b");
  await app.press("id:tab-b");
  expect(calls.length).toBe(5);

  await app.press("id:set-values");
  expect(calls.length).toBe(5);

  // A one-step drag crosses one step: one tick. A free slider has no steps: one at the end of
  // its change, whatever the drag did on the way.
  await app.drag("label:Steps", { x: 20 });
  expect(calls.length).toBe(6);
  const afterSteps = calls.length;
  await app.drag("label:Free", { x: 30 });
  expect(calls.length).toBe(afterSteps + 1);
  // Ticks never swallow the change: both sliders still report theirs to the app.
  const values = app
    .texts()
    .find((text) => text.startsWith("values="))!
    .split(",");
  expect(values[5]).not.toBe("8");
  expect(values[6]).not.toBe("8");
});

test("no haptic API off-device: a user change stays silent and does not throw", async () => {
  const app = await open("./haptics.fixture.tsx", {
    platform: "web",
    modules: {
      "nsh/mobile": {
        isAvailable: false,
        "Haptics.selection": () => {
          throw new Error("haptic called off-device");
        },
      },
    },
  });
  await app.press("id:check");
  await app.press("id:toggle");
  expect(app.texts()).toContain("values=true,false,true,a,a,0,0");
});
