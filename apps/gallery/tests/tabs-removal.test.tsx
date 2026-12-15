import { expect, open, test } from "nsh/test";

test("removing the selected tab moves to the next enabled tab", async () => {
  const app = await open("./tabs-removal.fixture.tsx");
  expect(app.accessibility("id:first-a")?.selected).toBe(true);
  await app.press("text:Remove first A");
  await app.waitUntil(() => app.texts().includes("first=c:itemRemoved"));
  expect(app.accessibility("id:first-c")?.selected).toBe(true);
  expect(app.shows("text:First C panel")).toBe(true);
  expect(app.shows("text:First A panel")).toBe(false);
});

test("removing the selected last tab moves to the previous enabled tab", async () => {
  const app = await open("./tabs-removal.fixture.tsx");
  expect(app.accessibility("id:second-c")?.selected).toBe(true);
  await app.press("text:Remove last C");
  await app.waitUntil(() => app.texts().includes("second=a:itemRemoved"));
  expect(app.accessibility("id:second-a")?.selected).toBe(true);
});

test("removing the selected tab of a controlled Tabs reports only the proposed value", async () => {
  const app = await open("./tabs-removal.fixture.tsx");
  await app.press("text:Remove controlled A");
  await app.waitUntil(() => app.texts().includes("controlled=a proposed=b:itemRemoved"));
  expect(app.texts()).toContain("controlled=a proposed=b:itemRemoved");
});
