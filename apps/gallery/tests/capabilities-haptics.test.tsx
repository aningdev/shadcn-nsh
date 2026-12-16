import { expect, open, test } from "nsh/test";

function device(data: { selections: number[]; impacts: string[]; notifications: string[] }) {
  return {
    modules: {
      "nsh/mobile": {
        isAvailable: true,
        "Haptics.selection": () => data.selections.push(1),
        "Haptics.impact": (style: string) => data.impacts.push(style),
        "Haptics.notification": (kind: string) => data.notifications.push(kind),
      },
    },
  };
}

test("slider endpoints, swipe threshold and success/error toasts tick their own haptics", async () => {
  const data = {
    selections: [] as number[],
    impacts: [] as string[],
    notifications: [] as string[],
  };
  const app = await open("./capabilities-haptics.fixture.tsx", device(data));
  expect(data.impacts).toEqual([]);
  expect(data.notifications).toEqual([]);

  await app.drag("label:Level", { x: 200 });
  expect(data.impacts.length).toBeGreaterThanOrEqual(1);
  expect(data.impacts.every((style) => style === "light")).toBe(true);
  const afterSlider = data.impacts.length;

  await app.drag("id:swipe-row", { x: -180 });
  expect(data.impacts.length).toBe(afterSlider + 1);

  await app.press("id:toast-success");
  await app.press("id:toast-error");
  expect(data.notifications).toEqual(["success", "error"]);
  expect(app.shows("text:Saved")).toBe(true);
  expect(app.shows("text:Failed")).toBe(true);
});

test("no haptic API off-device: new haptics stay silent and do not throw", async () => {
  const app = await open("./capabilities-haptics.fixture.tsx", {
    platform: "web",
    modules: {
      "nsh/mobile": {
        isAvailable: false,
        "Haptics.selection": () => {
          throw new Error("haptic called off-device");
        },
        "Haptics.impact": () => {
          throw new Error("haptic called off-device");
        },
        "Haptics.notification": () => {
          throw new Error("haptic called off-device");
        },
      },
    },
  });
  await app.drag("label:Level", { x: 200 });
  await app.drag("id:swipe-row", { x: -180 });
  await app.press("id:toast-success");
  await app.press("id:toast-error");
  expect(app.shows("text:Saved")).toBe(true);
  expect(app.shows("text:Failed")).toBe(true);
});
