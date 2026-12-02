import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((line) => line.startsWith(prefix))?.slice(prefix.length);

test("a theme chosen after mount redraws sizes and faces read where they are drawn", async () => {
  const app = await open("./theme-live.fixture.tsx", { platform: "macos" });
  // The build-time theme: one step under a 32-point pointer row.
  expect(find(app.texts(), "row=")).toBe("28");
  expect(app.layout("id:tree-row")?.height).toBe(28);
  expect(app.viewStyle("id:step-mark")?.backgroundColor).toBeDefined();

  await app.press("text:Apply Material");
  // Material draws the step as its bare well.
  await app.waitFor("text:row=28");
  await app.waitUntil(() => app.viewStyle("id:step-mark")?.backgroundColor === undefined);

  await app.press("text:Apply NSH Gallery");
  await app.waitUntil(() => app.viewStyle("id:step-mark")?.backgroundColor !== undefined);
});

test("a touch tree row takes a theme chosen after mount", async () => {
  const app = await open("./theme-live.fixture.tsx", { platform: "ios" });
  expect(find(app.texts(), "row=")).toBe("48");
  await app.press("text:Apply Material");
  await app.waitFor("text:row=56");
  expect(app.layout("id:tree-row")?.height).toBe(56);
});

test("a slider readout and a number input's steps follow props set after mount", async () => {
  const app = await open("./theme-live.fixture.tsx", { platform: "macos" });
  expect(app.texts()).not.toContain("37");
  await app.press("text:Show the value");
  await app.waitFor("text:37");

  const pair = app.layout("role:spinbutton[Count]");
  await app.press("text:Flip the steps");
  // `split` puts the decrement before the field, so the field takes the width left after it.
  await app.waitUntil(
    () => (app.layout("role:spinbutton[Count]")?.width ?? Infinity) < (pair?.width ?? 0),
  );
});
