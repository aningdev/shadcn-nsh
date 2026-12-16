import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("a trigger lays out more than one child, and opens its panel", async () => {
  const app = await openGallery("./accordion.fixture.tsx");
  // An icon, the app's own label part, and the shell's chevron share the trigger's row.
  expect(app.shows("text:★")).toBe(true);
  expect(app.shows("text:Rich row")).toBe(true);
  expect(app.shows("text:Rich body")).toBe(false);
  await app.press("text:Rich row");
  await app.waitFor("text:Rich body");
  expect(app.texts()).toContain("last=triggerPress pointer");
});

test("a string child is the label, in the room the chevron leaves", async () => {
  const app = await openGallery("./accordion.fixture.tsx");
  await app.press("text:Plain row");
  await app.waitFor("text:Plain body");
});

test("a disabled item's trigger keeps its expanded state and takes no press", async () => {
  const app = await openGallery("./accordion.fixture.tsx", { clock: {} });
  expect(app.enabled("text:Broken row")).toBe(false);
  // The item's own button: a toggle that says it is closed, not a plain row of its own.
  const trigger = app.accessibility("id:broken-trigger");
  expect(trigger?.expanded).toBe(false);
  expect(trigger?.disabled).toBe(true);
  await app.press("text:Broken row").catch(() => {});
  await app.clock!.runFor(50);
  expect(app.shows("text:Broken body")).toBe(false);
});

test("a disabled item's trigger keeps the app's other props", async () => {
  const app = await openGallery("./accordion.fixture.tsx");
  expect(app.layout("id:broken-trigger")).not.toBeNull();
});

test("an uncontrolled accordion opens what defaultValue names, and its triggers move it", async () => {
  const app = await openGallery("./accordion.fixture.tsx");
  await app.waitFor("text:Default body");
  expect(app.shows("text:Closed body")).toBe(false);
  await app.press("text:Default row");
  await app.waitUntil(() => !app.shows("text:Default body"));
  await app.press("text:Default row");
  await app.waitFor("text:Default body");
  await app.press("text:Closed row");
  await app.waitFor("text:Closed body");
  // One at a time, as an accordion without `multiple` does.
  expect(app.shows("text:Default body")).toBe(false);
});

test("accordion trigger follows a string/element switch", async () => {
  const app = await openGallery("./accordion-kind.fixture.tsx");
  expect(app.shows("text:String row")).toBe(true);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Element row"));
  expect(app.shows("text:String row")).toBe(false);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:String row"));
  expect(app.shows("text:Element row")).toBe(false);
});
