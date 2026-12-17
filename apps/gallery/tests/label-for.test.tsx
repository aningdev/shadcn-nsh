import { expect, open, test } from "nsh/test";

import { find } from "./kit";

const desktop = { platform: "macos" as const, height: 1600 };

test("a Label's press toggles the control it names through its own change event", async () => {
  const app = await open("./label-for.fixture.tsx", { ...desktop, clock: {} });
  await app.press("id:terms-label");
  await app.waitFor("text:terms=true");
  // A disabled label, and a disabled field, both leave their control alone.
  await app.press("id:terms-disabled").catch(() => {});
  await app.press("id:field-terms-label").catch(() => {});
  await app.press("id:own-disabled-label").catch(() => {});
  await app.clock!.runFor(50);
  expect(find(app.texts(), "terms=")).toBe("true");
  // The label is the part's own press (`itemPress`); the row itself is a change `nsh/base` reports.
  await app.waitUntil(() => app.texts().includes("terms-reason:itemPress"));
  expect(find(app.texts(), "fieldTerms=")).toBe("false");
  expect(find(app.texts(), "ownDisabled=")).toBe("false");
});

test("a FieldLabel in FieldContent targets its field's one control, which needs no id, but not a field with two", async () => {
  const app = await open("./label-for.fixture.tsx", desktop);
  await app.press("id:single-label");
  await app.waitFor("text:single=true");
  await app.press("id:two-label");
  await app.keyboard.press("z");
  await app.waitUntil(() => find(app.texts(), "first=") === "");
  expect(find(app.texts(), "first=")).toBe("");
  expect(find(app.texts(), "second=")).toBe("");
});

test("a Label focuses the text, number and code fields it names", async () => {
  const app = await open("./label-for.fixture.tsx", desktop);
  await app.press("id:name-label");
  await app.keyboard.press("h");
  await app.waitFor("text:name=h");
  await app.press("id:qty-label");
  await app.keyboard.press("7");
  await app.waitUntil(() => find(app.texts(), "qty=") === "17");
  expect(find(app.texts(), "qty=")).toBe("17");
  await app.press("id:code-label");
  await app.keyboard.press("1");
  await app.waitUntil(() => find(app.texts(), "code=") === "1");
  expect(find(app.texts(), "code=")).toBe("1");
});

test("a Label toggles a switch and selects a radio through their change events", async () => {
  const app = await open("./label-for.fixture.tsx", desktop);
  await app.press("id:wifi-label");
  await app.waitFor("text:wifi=true");
  await app.press("id:plan-label");
  await app.waitFor("text:plan=pro");
  expect(app.texts()).toContain("wifiWhy:itemPress pointer");
  expect(app.texts()).toContain("planWhy:itemPress pointer");
});

test("a Label focuses a select's trigger without changing a slider's value", async () => {
  const app = await open("./label-for.fixture.tsx", desktop);
  await app.press("id:fruit-label");
  await app.keyboard.press("down");
  await app.waitFor("text:Apple");
  await app.press("text:Pear");
  await app.waitFor("text:fruit=pear");
  await app.press("id:level-label");
  await app.waitUntil(() => find(app.texts(), "level=") === "20");
  expect(find(app.texts(), "level=")).toBe("20");
});

test("label follows a string/element switch", async () => {
  const app = await open("./label-kind.fixture.tsx", { platform: "macos" });
  expect(app.shows("text:String label")).toBe(true);
  expect(app.accessibility("id:kind-label")?.name).toBe("String label");
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Element label"));
  expect(app.shows("text:String label")).toBe(false);
  expect(app.accessibility("id:kind-label")?.name).toBe("Element label");
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:String label"));
  expect(app.shows("text:Element label")).toBe(false);
  expect(app.accessibility("id:kind-label")?.name).toBe("String label");
});
