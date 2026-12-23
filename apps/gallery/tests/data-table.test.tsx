import { expect, open, test } from "nsh/test";

test("a DataTable selects a row, moves with the keyboard, and sorts", async () => {
  const app = await open("./data-table.fixture.tsx");
  expect(app.texts()).toContain("sel=none");
  await app.press("text:Linus");
  await app.waitUntil(() => app.texts().includes("sel=1"));
  expect(app.texts()).toContain("sel=1");
  await app.keyboard.press("down");
  await app.waitUntil(() => app.texts().includes("sel=2"));
  expect(app.texts()).toContain("sel=2");
  await app.press("id:sort:score");
  await app.waitUntil(() => app.texts().includes("sort=score:ascending"));
  expect(app.texts()).toContain("sort=score:ascending");
});

test("a DataTable ignores row presses once row selection is off", async () => {
  const app = await open("./data-table.fixture.tsx");
  await app.press("text:Linus");
  await app.waitUntil(() => app.texts().includes("sel=1"));
  expect(app.texts()).toContain("sel=1");
  await app.press("text:Lock");
  await app.press("text:Ada");
  await app.waitUntil(() => app.texts().includes("sel=1"));
  expect(app.texts()).toContain("sel=1");
});

test("a DataTable selects a cell", async () => {
  const app = await open("./data-table.fixture.tsx");
  expect(app.texts()).toContain("cell=none");
  await app.press("text:Oslo >> nth=1");
  await app.waitUntil(() => app.texts().includes("cell=0,1"));
  expect(app.texts()).toContain("cell=0,1");
});

test("a DataTable draws one column's cells itself, leaves others native, and draws an end column", async () => {
  const app = await open("./data-table.fixture.tsx");
  await app.waitFor("text:custom:Rome");
  expect(app.shows("text:Mia")).toBe(true);
  expect(app.shows("text:custom:Rome")).toBe(true);
  expect(app.shows("text:end:7")).toBe(true);
  expect(app.shows("text:Rome")).toBe(false);
});
