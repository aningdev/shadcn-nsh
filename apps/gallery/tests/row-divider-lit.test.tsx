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

test("a focused row hides the divider above it", async () => {
  const app = await open("./row-divider-lit.fixture.tsx", { platform: "macos" });
  expect(shown(app, "focus")).toBe(true);
  await app.press("id:focus-row");
  await app.waitUntil(() => !shown(app, "focus"));
  expect(shown(app, "two")).toBe(true);
  expect(shown(app, "three")).toBe(true);
});
