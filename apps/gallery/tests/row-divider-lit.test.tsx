import { expect, open, test } from "nsh/test";

const shown = (app: Awaited<ReturnType<typeof open>>, id: string) =>
  Boolean(app.layout(`id:divider-${id}`));

test("a row group hides the dividers around the lit row", async () => {
  const app = await open("./row-divider-lit.fixture.tsx", { platform: "macos" });
  expect(shown(app, "one")).toBe(false);
  expect(shown(app, "two")).toBe(true);
  expect(shown(app, "three")).toBe(true);

  await app.hover("id:row-two");
  await app.waitUntil(() => !shown(app, "two") && !shown(app, "three"));
  expect(shown(app, "one")).toBe(false);

  await app.hover("id:row-one");
  await app.waitUntil(() => !shown(app, "two") && shown(app, "three"));
  expect(shown(app, "one")).toBe(false);
});

test("an app-owned lit row hides the dividers around it", async () => {
  const app = await open("./row-divider-lit.fixture.tsx", { platform: "macos" });
  await app.press("id:lit-row");
  await app.waitUntil(() => !shown(app, "two") && !shown(app, "three"));
  expect(shown(app, "one")).toBe(false);

  await app.press("id:lit-row");
  await app.waitUntil(() => shown(app, "two") && shown(app, "three"));
});

test("a keyboard-focused row hides the divider above it", async () => {
  const app = await open("./row-divider-lit.fixture.tsx", { platform: "macos" });
  expect(shown(app, "focus")).toBe(true);
  for (let i = 0; i < 6 && shown(app, "focus"); i++) await app.keyboard.press("tab");
  await app.waitUntil(() => !shown(app, "focus"));
  expect(shown(app, "two")).toBe(true);
  expect(shown(app, "three")).toBe(true);
});

test("a pointer-focused row does not hide its divider", async () => {
  const app = await open("./row-divider-lit.fixture.tsx", { platform: "macos" });
  await app.press("id:focus-row");
  expect(shown(app, "focus")).toBe(true);
});

test("expanding an accordion item keeps the dividers around it", async () => {
  const app = await open("./row-divider-lit.fixture.tsx", { platform: "macos" });
  // The first trigger has no divider above it; the second and third do.
  expect(Boolean(app.layout("id:acc-b-divider"))).toBe(true);
  expect(Boolean(app.layout("id:acc-c-divider"))).toBe(true);
  await app.hover("id:acc-b");
  await app.waitUntil(() => !app.layout("id:acc-b-divider") && !app.layout("id:acc-c-divider"));
  await app.press("id:acc-b");
  // The expanded trigger is hovered: its own divider hides, but its panel sits above the next
  // divider, which still shows.
  await app.hover("id:acc-b");
  await app.waitUntil(
    () => !app.layout("id:acc-b-divider") && Boolean(app.layout("id:acc-c-divider")),
  );
  // The pointer leaves the accordion: the divider above the expanded trigger shows too.
  await app.hover("id:row-one");
  await app.waitUntil(
    () => Boolean(app.layout("id:acc-b-divider")) && Boolean(app.layout("id:acc-c-divider")),
  );
});

test("expanding a collapsible keeps the divider below its content", async () => {
  const app = await open("./row-divider-lit.fixture.tsx", { platform: "macos" });
  expect(Boolean(app.layout("id:col-a-divider"))).toBe(false);
  expect(Boolean(app.layout("id:divider-col-next"))).toBe(true);
  await app.hover("id:col-a");
  await app.waitUntil(() => !app.layout("id:divider-col-next"));
  await app.press("id:col-a");
  await app.hover("id:col-a");
  await app.waitUntil(() => Boolean(app.layout("id:divider-col-next")));
});
