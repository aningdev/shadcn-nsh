import { expect, open, test } from "nsh/test";

// The gallery's platform has no system controls, so this covers the drawn path: a press still
// reports the chosen value once, and an item that `If` brings back is still registered.
test("a drawn segment reports its value, change and press", async () => {
  const app = await open("./segmented.fixture.tsx");
  await app.press("role:tab[Week]");
  await app.wait(100);
  expect(app.texts()).toContain("value:week");
  expect(app.texts()).toContain("change:week");
  expect(app.texts()).toContain("press:week");
});

test("a segment added by If can be chosen through the same list", async () => {
  const app = await open("./segmented.fixture.tsx");
  await app.press("role:button[Toggle month]");
  await app.press("role:tab[Month]");
  await app.wait(100);
  expect(app.texts()).toContain("value:month");
  expect(app.texts()).toContain("press:month");
});
