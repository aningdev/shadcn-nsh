import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const };

test("a searchable select reports its query and filters by it", async () => {
  const app = await open("./select-query.fixture.tsx", desktop);
  await app.press("label:Fruit");
  await app.waitFor("text:Banana");
  await app.type("label:Search fruit", "ap");
  await app.waitUntil(() => app.texts().includes("query=ap"));
  expect(app.texts()).toContain("query=ap");
  expect(app.shows("text:Banana")).toBe(false);
  expect(app.shows("text:Apple")).toBe(true);
});

test("a query the app owns outlives an opening", async () => {
  const app = await open("./select-query.fixture.tsx", desktop);
  await app.press("label:Fruit");
  await app.type("label:Search fruit", "ap");
  await app.press("text:Apple");
  await app.waitUntil(() => app.texts().includes("value=apple"));
  expect(app.texts()).toContain("value=apple");
  await app.press("label:Fruit");
  await app.waitFor("label:Search fruit");
  expect(app.value("label:Search fruit")).toBe("ap");
  expect(app.shows("text:Banana")).toBe(false);
});

test("a searchable select matches an item's keywords", async () => {
  const app = await open("./select-query.fixture.tsx", desktop);
  await app.press("label:Fruit");
  await app.waitFor("label:Search fruit");
  await app.type("label:Search fruit", "dried");
  await app.waitUntil(() => app.shows("text:Apricot"));
  expect(app.shows("text:Banana")).toBe(false);
  expect(app.shows("text:Apple")).toBe(false);
});
