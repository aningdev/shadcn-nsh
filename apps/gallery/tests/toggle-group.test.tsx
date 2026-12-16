import { expect, open, test } from "nsh/test";

test("one press replaces the group's value, and a deselectable group can be left empty", async () => {
  const app = await open("./toggle-group.fixture.tsx", { clock: {} });
  expect(app.texts()).toContain("one=a");
  await app.press("label:One B");
  await app.waitFor("one=b");
  expect(app.texts()).toContain("sticky=a");
  await app.press("label:Sticky A");
  await app.clock!.runFor(50);
  expect(app.texts()).toContain("sticky=a");
  await app.press("label:Sticky B");
  await app.waitFor("sticky=b");
});

test("a multiple group keeps every value pressed, and an uncontrolled one starts from its default", async () => {
  const app = await open("./toggle-group.fixture.tsx");
  expect(app.texts()).toContain("many=b");
  await app.press("label:Many A");
  await app.waitFor("many=a,b");
  await app.press("label:Many C");
  await app.waitFor("many=a,b,c");
  expect(app.texts()).toContain("uncontrolled=none");
  // `defaultValue` holds `a`, so offering `c` reports both.
  await app.press("label:Default C");
  await app.waitFor("uncontrolled=a,c");
});

test("a group reports before it writes, so a callback can refuse the choice", async () => {
  const app = await open("./toggle-group.fixture.tsx");
  expect(app.texts()).toContain("asked=none");
  await app.press("label:Keep B");
  // The callback saw the requested value and cancelled: the group still holds `a`, so pressing it
  // is a deselectable group's one press that leaves it empty. Had the cancelled `b` been written,
  // this press would report `a` instead.
  await app.waitFor("asked=b");
  await app.press("label:Keep A");
  await app.waitFor("asked=none");
});

test("a vertical group stacks its toggles, and its press still replaces the choice", async () => {
  const app = await open("./toggle-group.fixture.tsx");
  const a = app.layout("label:Vertical A");
  const b = app.layout("label:Vertical B");
  expect(a).not.toBeNull();
  expect(b).not.toBeNull();
  // The base's axis reaches it: `b` sits under `a`, at the same x, rather than beside it.
  expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1);
  expect(Math.abs(a!.x - b!.x)).toBeLessThan(1);
  expect(app.texts()).toContain("vertical=a");
  await app.press("label:Vertical B");
  await app.waitFor("vertical=b");
});
