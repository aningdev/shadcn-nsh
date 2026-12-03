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

// With a pointer a strip is as wide as its tabs; `fill` spans the row and shares it between them.
test("a filled list shares its row between its tabs", async () => {
  const app = await open("./tabs.fixture.tsx", { platform: "macos" });
  const a = app.layout("id:fill-a");
  const b = app.layout("id:fill-b");
  expect(a).not.toBeNull();
  expect(b).not.toBeNull();
  expect(Math.abs(a!.width - b!.width)).toBeLessThan(1);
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

  expect(app.layout("id:switched-rule")).toBeNull();
  await app.press("role:button[Toggle variant]");
  await app.waitUntil(() => app.texts().includes("variant:line"));
  expect(app.layout("id:switched-rule")).not.toBeNull();

  await app.press("role:button[Toggle variant]");
  await app.waitUntil(() => app.texts().includes("variant:default"));
  expect(app.layout("id:switched-rule")).toBeNull();
});

test("short labels in an inline pill TabsList stay at least as wide as their segment height", async () => {
  const app = await open("./tabs.fixture.tsx", { platform: "ios" });
  const a = app.layout("id:inline-10");
  const b = app.layout("id:inline-25");
  expect(a).not.toBeNull();
  expect(b).not.toBeNull();
  expect(a!.width).toBeGreaterThanOrEqual(a!.height);
  expect(b!.width).toBeGreaterThanOrEqual(b!.height);
});
