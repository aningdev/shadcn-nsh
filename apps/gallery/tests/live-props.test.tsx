import { expect, open, test } from "nsh/test";

const tall = { platform: "macos", viewport: { width: 480, height: 1000 } } as const;

test("a control's own disabled, set after mount, reaches the control and its look", async () => {
  const app = await open("./live-props.fixture.tsx", tall);
  for (const id of ["input", "check", "switch"]) expect(app.enabled(`id:${id}`)).toBe(true);
  expect(app.viewStyle("id:label")?.effectiveOpacity).toBe(1);
  await app.press("text:Toggle off");
  for (const id of ["input", "check", "switch"]) expect(app.enabled(`id:${id}`)).toBe(false);
  expect(app.viewStyle("id:label")?.effectiveOpacity).toBe(0.5);
  await app.press("text:Toggle off");
  for (const id of ["input", "check", "switch"]) expect(app.enabled(`id:${id}`)).toBe(true);
});

test("an Alert's variant, changed after mount, reaches its title", async () => {
  const app = await open("./live-props.fixture.tsx", tall);
  const before = app.spanStyle("text:Alert title").color;
  await app.press("text:Toggle bad");
  await app.waitUntil(() => app.spanStyle("text:Alert title").color !== before);
  expect(app.spanStyle("text:Alert title").color).not.toBe(before);
});

test("a ButtonGroup's orientation, changed after mount, turns its separator", async () => {
  const app = await open("./live-props.fixture.tsx", tall);
  const row = app.layout("id:separator");
  expect(row?.height ?? 0).toBeGreaterThan(row?.width ?? 0);
  await app.press("text:Toggle column");
  const column = app.layout("id:separator");
  expect(column?.width ?? 0).toBeGreaterThan(column?.height ?? 0);
});

test("disclosure triggers follow a disabled set and cleared after mount", async () => {
  const app = await open("./live-props.fixture.tsx", { ...tall, clock: {} });
  await app.press("text:Toggle off");
  await app.press("text:Accordion row").catch(() => {});
  await app.press("text:Collapsible row").catch(() => {});
  await app.clock!.runFor(50);
  expect(app.texts()).toContain("open=");
  expect(app.texts()).toContain("shown=false");
  await app.press("text:Toggle off");
  await app.press("text:Accordion row");
  await app.press("text:Collapsible row");
  await app.waitUntil(() => app.texts().includes("open=row"));
  expect(app.texts()).toContain("open=row");
  expect(app.texts()).toContain("shown=true");
});
