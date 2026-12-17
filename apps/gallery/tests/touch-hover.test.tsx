import { colors } from "@shadcn-nsh/theme";
import { expect, open, test } from "nsh/test";

test("with a pointer rows, choices and fields light under hover", async () => {
  const app = await open("./touch-hover.fixture.tsx", { platform: "macos" });
  const rowRest = app.viewStyle("id:touch-row")?.backgroundColor;
  await app.hover("id:touch-row");
  expect(app.viewStyle("id:touch-row")?.backgroundColor).not.toBe(rowRest);

  const tileRest = app.viewStyle("id:touch-tile")?.borderColors?.[0];
  await app.hover("id:touch-tile");
  expect(app.viewStyle("id:touch-tile")?.borderColors?.[0]).not.toBe(tileRest);

  const fieldRest = app.viewStyle("id:touch-field")?.borderColors?.[0];
  await app.hover("id:touch-field");
  const hovered = app.viewStyle("id:touch-field")?.borderColors?.[0];
  expect(hovered).not.toBe(fieldRest);
  expect(hovered).not.toBe(colors.primaryInk);
});

test("on a touch screen tapping rows, choices and fields leaves no hover look", async () => {
  const app = await open("./touch-hover.fixture.tsx", { platform: "ios" });
  const has = (fragment: string) => app.texts().some((text) => text.includes(fragment));

  const rowRest = app.viewStyle("id:touch-row")?.backgroundColor;
  await app.press("id:touch-row");
  await app.waitUntil(() => has("open=true"));
  expect(app.viewStyle("id:touch-row")?.backgroundColor).toBe(rowRest);
  await app.press("id:touch-row");
  await app.waitUntil(() => has("open=false"));
  expect(app.viewStyle("id:touch-row")?.backgroundColor).toBe(rowRest);

  const tileRest = app.viewStyle("id:touch-tile")?.borderColors?.[0];
  expect(tileRest).toBeTruthy();
  await app.press("id:touch-tile");
  await app.waitUntil(() => has("tile=true"));
  const tileChecked = app.viewStyle("id:touch-tile")?.borderColors?.[0];
  expect(tileChecked).not.toBe(tileRest);
  await app.press("id:touch-tile");
  await app.waitUntil(() => has("tile=false"));
  expect(app.viewStyle("id:touch-tile")?.borderColors?.[0]).toBe(tileRest);

  const fieldRest = app.viewStyle("id:touch-field")?.borderColors?.[0];
  expect(fieldRest).toBeTruthy();
  await app.type("id:touch-field", "!");
  await app.waitUntil(() => app.value("id:touch-field") === "Ada!");
  expect(app.value("id:touch-field")).toBe("Ada!");
  expect(app.viewStyle("id:touch-field")?.borderColors?.[0]).toBe(colors.primaryInk);
});
