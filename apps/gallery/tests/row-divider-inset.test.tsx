import { expect, open, test } from "nsh/test";

function near(actual: number | undefined, expected: number | undefined): void {
  expect(Math.abs((actual ?? 0) - (expected ?? 0))).toBeLessThanOrEqual(1.5);
}

test("row dividers and separators start at their text and keep the trailing bleed", async () => {
  const app = await open("./row-divider-inset.fixture.tsx", { platform: "macos", height: 900 });

  near(app.layout("text:Checkbox row")?.x, app.layout("id:checkbox-divider")?.x);
  near(app.layout("text:Start row")?.x, app.layout("id:start-divider")?.x);
  near(app.layout("text:Leading row")?.x, app.layout("id:leading-divider")?.x);
  expect(
    (app.layout("id:leading-divider")?.x ?? 0) > (app.layout("id:leading-block")?.x ?? 0),
  ).toBe(true);

  near(app.layout("text:Listbox plain")?.x, app.layout("id:listbox-plain-separator")?.x);
  near(app.layout("text:Listbox checked")?.x, app.layout("id:listbox-checked-separator")?.x);
  expect(
    (app.layout("id:listbox-checked-separator")?.x ?? 0) >
      (app.layout("id:listbox-plain-separator")?.x ?? 0),
  ).toBe(true);

  near(app.layout("text:Item plain")?.x, app.layout("id:item-plain-separator")?.x);
  near(app.layout("text:Item media")?.x, app.layout("id:item-media-separator")?.x);
  expect(
    (app.layout("id:item-media-separator")?.x ?? 0) >
      (app.layout("id:item-plain-separator")?.x ?? 0),
  ).toBe(true);

  const divider = app.layout("id:checkbox-divider");
  const row = app.layout("id:checkbox-row");
  if (divider && row) near(divider.x + divider.width, row.x + row.width - 8);
});

test("a dynamically inserted item with media updates its separator", async () => {
  const app = await open("./row-divider-inset.fixture.tsx", { platform: "macos", height: 1000 });
  await app.press("id:insert-item");
  await app.waitUntil(() => app.shows("text:Dynamic item"));
  near(app.layout("text:Dynamic item")?.x, app.layout("id:dynamic-item-separator")?.x);
  expect(app.layout("id:dynamic-item-separator")?.x ?? 0).toBeGreaterThan(0);
});

test("a dynamically inserted listbox row with an indicator updates its separator", async () => {
  const app = await open("./row-divider-inset.fixture.tsx", { platform: "macos", height: 1000 });
  await app.press("id:insert-row");
  await app.waitUntil(() => app.shows("text:Dynamic row"));
  near(app.layout("text:Dynamic row")?.x, app.layout("id:dynamic-listbox-separator")?.x);
  expect(app.layout("id:dynamic-listbox-separator")?.x ?? 0).toBeGreaterThan(0);
});
