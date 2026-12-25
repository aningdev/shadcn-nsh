// What a part owns so the app writes no style for it: a control that sizes to its content is lined up
// by its row, an accordion's title makes room for its chevron, a popover's title and description carry their ink, and a table's rules never double
// its frame.
import { expect, open, test } from "nsh/test";

const app = () => open("./row-align.fixture.tsx", { platform: "macos", width: 640, height: 720 });

for (const id of ["group", "segmented", "rating"])
  test(`a centred row centres the ${id}`, async () => {
    const page = await app();
    const row = page.layout("id:row")!;
    const box = page.layout(`id:${id}`)!;
    expect(box.height).toBeLessThan(row.height);
    expect(Math.abs(box.y + box.height / 2 - (row.y + row.height / 2))).toBeLessThanOrEqual(1);
  });

test("a button group in a column is as wide as its buttons", async () => {
  const page = await app();
  expect(page.layout("id:column-group")!.width).toBeLessThan(page.layout("id:column")!.width / 2);
});

test("a long accordion title wraps before the chevron", async () => {
  const page = await app();
  const trigger = page.layout("id:trigger")!;
  const title = page.layout("text:When do refunds appear on the statement?")!;
  expect(title.x + title.width).toBeLessThan(trigger.x + trigger.width - 16);
  expect(title.y + title.height).toBeLessThanOrEqual(trigger.y + trigger.height);
});

test("a popover's title and description draw in the popup's inks, in the dark too", async () => {
  const page = await app();
  await page.setColorScheme("light");
  const inks = () =>
    ["Order shipped", "Arriving Friday."].map((t) => page.spanStyle(`text:${t}`).color);
  const light = inks();
  expect(light[0]).not.toBe(light[1]);
  await page.setColorScheme("dark");
  const dark = inks();
  expect(dark[0]).not.toBe(light[0]);
  expect(dark[1]).not.toBe(light[1]);
});

test("a table rules each row above, but not the header's", async () => {
  const page = await app();
  const top = (id: string) => page.viewStyle(`id:${id}`)?.borderWidths?.[0] ?? 0;
  expect(top("head-row")).toBe(0);
  expect(top("body-row")).toBeGreaterThan(0);
  expect(top("foot-row")).toBeGreaterThan(0);
});
