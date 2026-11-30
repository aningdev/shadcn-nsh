import { expect, open, test } from "nsh/test";

// The gallery's platform has no system controls, so this covers the drawn path: a press still
// reports the chosen value once, and a trigger that `If` brings back is still registered.
test("a drawn tab reports its value, change and press", async () => {
  const app = await open("./tabs.fixture.tsx");
  await app.press("role:tab[Week]");
  await app.wait(100);
  expect(app.texts()).toContain("value:week");
  expect(app.texts()).toContain("change:week");
  expect(app.texts()).toContain("press:week");
});

test("a tab added by If can be chosen through the same list", async () => {
  const app = await open("./tabs.fixture.tsx");
  await app.press("role:button[Toggle month]");
  await app.press("role:tab[Month]");
  await app.wait(100);
  expect(app.texts()).toContain("value:month");
  expect(app.texts()).toContain("press:month");
});

test("the drawn tab ticks only on a user change, not on a value the app sets", async () => {
  const calls: number[] = [];
  const app = await open("./haptics.fixture.tsx", {
    modules: {
      "nsh/mobile": {
        isAvailable: true,
        "Haptics.selection": () => calls.push(1),
      },
    },
  });
  const before = calls.length;
  await app.press("id:tab-b");
  expect(calls.length).toBe(before + 1);
  await app.press("id:tab-b");
  expect(calls.length).toBe(before + 1);
  await app.press("id:set-values");
  expect(calls.length).toBe(before + 1);
});
