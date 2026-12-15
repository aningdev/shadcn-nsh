import { expect, open, test } from "nsh/test";

test("a group's parent is mixed until every value is chosen, then chooses all or none", async () => {
  const app = await open("./checkbox-group.fixture.tsx");
  expect(app.accessibility("id:parent")?.checked).toBe("mixed");
  await app.press("id:parent");
  await app.waitUntil(() => app.accessibility("id:parent")?.checked === "true");
  expect(app.texts()).toContain("kinds=Photos|Videos|Screenshots");
  await app.press("id:parent");
  await app.waitUntil(() => app.accessibility("id:parent")?.checked === "false");
  expect(app.texts().some((line) => line === "kinds=")).toBe(true);
});

test("a box in a group adds its value to the group's and takes it out again", async () => {
  const app = await open("./checkbox-group.fixture.tsx");
  await app.press("id:kind-Videos");
  await app.waitUntil(() => app.texts().includes("kinds=Photos|Videos"));
  expect(app.accessibility("id:kind-Videos")?.checked).toBe("true");
  expect(app.accessibility("id:parent")?.checked).toBe("mixed");
  await app.press("id:kind-Videos");
  await app.waitUntil(() => app.texts().includes("kinds=Photos"));
  expect(app.accessibility("id:kind-Videos")?.checked).toBe("false");
});

test("a group keeps its own value from defaultValue, and a disabled box takes no press", async () => {
  const app = await open("./checkbox-group.fixture.tsx");
  expect(app.accessibility("id:extra-Location")?.checked).toBe("true");
  expect(app.accessibility("id:extras-disabled")?.disabled).toBe(true);
  const before = app.texts();
  await expect(app.press("id:extras-disabled")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.texts()).toEqual(before);
  await app.press("id:extra-Camera");
  await app.waitUntil(() => app.texts().includes("extras=Location|Camera"));
  await app.press("id:extra-Camera");
  await app.waitUntil(() => app.texts().some((line) => line === "extras=Location"));
});

// A change the app refuses is reported all the same, and the group keeps the values it had. A
// box's own press is a change `nsh/base` reported, so the reason is `"none"`.
test("a cancelled group change is reported and not applied", async () => {
  const app = await open("./checkbox-group.fixture.tsx");
  await app.press("id:refused-B");
  await app.waitUntil(() => app.texts().includes("refused:A|B:none"));
  expect(app.accessibility("id:refused-A")?.checked).toBe("true");
  expect(app.accessibility("id:refused-B")?.checked).toBe("false");
});

test("a parent box leaves disabled children out of its count and its press", async () => {
  const app = await open("./checkbox-group.fixture.tsx");
  expect(app.accessibility("id:extras-parent")?.checked).toBe("mixed");
  await app.press("id:extras-parent");
  await app.waitUntil(() => app.texts().includes("extras=Location|Camera"));
  expect(app.texts()).toContain("extras=Location|Camera");
  expect(app.accessibility("id:extras-parent")?.checked).toBe("true");
  expect(app.accessibility("id:extras-disabled")?.checked).toBe("false");
  await app.press("id:extras-parent");
  await app.waitUntil(() => app.texts().some((line) => line === "extras="));
  expect(app.accessibility("id:extras-parent")?.checked).toBe("false");
  expect(app.accessibility("id:extras-disabled")?.checked).toBe("false");
});

test("a disabled child keeps its checked state when the parent chooses all or none", async () => {
  const app = await open("./checkbox-group.fixture.tsx");
  expect(app.accessibility("id:pinned-disabled")?.checked).toBe("true");
  expect(app.accessibility("id:pinned-parent")?.checked).toBe("mixed");
  await app.press("id:pinned-parent");
  await app.waitUntil(() => app.texts().includes("pinned=Unavailable|Location|Camera"));
  expect(app.accessibility("id:pinned-disabled")?.checked).toBe("true");
  expect(app.accessibility("id:pinned-parent")?.checked).toBe("true");
  await app.press("id:pinned-parent");
  await app.waitUntil(() => app.texts().includes("pinned=Unavailable"));
  expect(app.accessibility("id:pinned-disabled")?.checked).toBe("true");
  expect(app.accessibility("id:pinned-parent")?.checked).toBe("false");
});
