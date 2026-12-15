import { expect, open, test } from "nsh/test";

test("a collapsible line opens onto its content and closes again", async () => {
  const app = await open("./trace.fixture.tsx", { platform: "macos", reducedMotion: true });
  expect(app.shows("text:The tide is low at noon.")).toBe(false);
  await app.press("text:Thought for");
  await app.waitFor("text:The tide is low at noon.");
  expect(app.texts()).toContain("why=true triggerPress pointer");
  await app.press("text:Thought for");
  await app.waitUntil(() => !app.shows("text:The tide is low at noon."));
  expect(app.shows("text:The tide is low at noon.")).toBe(false);
});

test("a running line shows a spinner in its icon slot, and its icon once it is done", async () => {
  const app = await open("./trace.fixture.tsx", { platform: "macos", reducedMotion: true });
  expect(app.shows("text:★")).toBe(false);
  expect(app.shows("text:◆")).toBe(true);
  await app.press("text:Finish");
  await app.waitFor("text:★");
});

test("a line that is a button is pressable", async () => {
  const app = await open("./trace.fixture.tsx", { platform: "macos", reducedMotion: true });
  expect(app.shows("text:pressed 0")).toBe(true);
  expect(app.accessibility("label:Queued call")?.role).toBe("button");
  await app.press("text:Queued call");
  await app.waitFor("text:pressed 1");
});

test("a collapsible chevron rotates on open with motion enabled", async () => {
  const app = await open("./trace.fixture.tsx", { platform: "macos", reducedMotion: false });
  expect(app.accessibility("label:Thought trigger")?.expanded).toBe(false);
  await app.press("label:Thought trigger");
  await app.waitFor("text:The tide is low at noon.");
  expect(app.accessibility("label:Thought trigger")?.expanded).toBe(true);
  await app.press("label:Thought trigger");
  await app.waitUntil(() => app.accessibility("label:Thought trigger")?.expanded === false);
  expect(app.accessibility("label:Thought trigger")?.expanded).toBe(false);
});

test("a disabled TraceCollapsibleTrigger blocks presses, applies disabledStyle, and follows dynamic disabled", async () => {
  const app = await open("./trace.fixture.tsx", { platform: "macos", reducedMotion: true });
  expect(app.enabled("label:Locked trigger")).toBe(false);
  expect(app.accessibility("label:Locked trigger")?.disabled).toBe(true);
  expect(app.viewStyle("label:Locked trigger")?.effectiveOpacity).toBe(0.5);
  await expect(app.press("label:Locked trigger")).rejects.toMatchObject({
    code: "ERR_NSH_TEST_DISABLED",
  });
  expect(app.shows("text:Unlocked details.")).toBe(false);

  await app.press("text:Toggle lock");
  await app.waitUntil(() => app.enabled("label:Locked trigger") === true);
  expect(app.enabled("label:Locked trigger")).toBe(true);
  expect(app.accessibility("label:Locked trigger")?.disabled).toBe(false);
  expect(app.viewStyle("label:Locked trigger")?.effectiveOpacity).toBe(1);
  await app.press("label:Locked trigger");
  await app.waitFor("text:Unlocked details.");
});
