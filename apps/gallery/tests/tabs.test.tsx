import { expect, open, test } from "nsh/test";

// The gallery's platform is iOS, where only the Apple theme hands a list to the system; this
// fixture keeps the build-time theme, so its strip is drawn. A press reports the chosen value
// once, and a trigger that `If` brings back is still registered.
test("a drawn tab reports its value, change and press", async () => {
  const app = await open("./tabs.fixture.tsx");
  await app.press("role:tab[Week]");
  await app.waitUntil(() => app.texts().includes("value:week"));
  expect(app.texts()).toContain("value:week");
  expect(app.texts()).toContain("change:week");
  expect(app.texts()).toContain("press:week");
});

test("a tab added by If can be chosen through the same list", async () => {
  const app = await open("./tabs.fixture.tsx");
  await app.press("role:button[Toggle month]");
  await app.press("role:tab[Month]");
  await app.waitUntil(() => app.texts().includes("value:month"));
  expect(app.texts()).toContain("value:month");
  expect(app.texts()).toContain("press:month");
});

// A list keeps one variant for its life only if the variant cannot change; `variant` is a getter,
// so the rule above the strip has to follow it.
test("a list that switches to line after mount gets its rule, and loses it again", async () => {
  const app = await open("./tabs.fixture.tsx");

  expect(app.layout("id:tabs-rule")).toBeNull();
  await app.press("role:button[Toggle variant]");
  await app.waitUntil(() => app.texts().includes("variant:line"));
  expect(app.layout("id:tabs-rule")).not.toBeNull();

  await app.press("role:button[Toggle variant]");
  await app.waitUntil(() => app.texts().includes("variant:default"));
  expect(app.layout("id:tabs-rule")).toBeNull();
});
