import { expect, open, test } from "nsh/test";

type App = Awaited<ReturnType<typeof open>>;

/** A row's fill as a color, or the empty string when it has none. */
const fill = (app: App, selector: string) => app.viewStyle(selector)?.backgroundColor ?? "";

test("a chosen listbox row takes a highlighted combobox option's fill in each palette", async () => {
  const app = await open("./item-states.fixture.tsx", { platform: "macos" });
  await app.setColorScheme("light");
  await app.waitFor("text:React");

  const row = () => fill(app, "id:list-selected");
  const option = () => fill(app, "role:option[Combo React]");

  expect(app.accessibility("id:list-selected")?.selected).toBe(true);
  expect(app.accessibility("id:list-plain")?.selected).toBe(false);
  expect(app.accessibility("id:item-plain")?.selected).not.toBe(true);

  await app.press("text:Gallery palette");
  await app.press("id:combo");
  await app.waitFor("role:option[Combo React]");
  const gallery = option();
  expect(gallery).not.toBe("");
  expect(row()).toBe(gallery);
  expect(fill(app, "id:list-plain")).toBe("");
  expect(fill(app, "id:item-plain")).toBe("");

  // Apple's highlight is its own tint: both the option and the row follow the switch.
  await app.press("text:Apple palette");
  await app.press("id:combo");
  await app.waitFor("role:option[Combo React]");
  const apple = option();
  expect(apple).not.toBe(gallery);
  expect(row()).toBe(apple);

  await app.press("text:Gallery palette");
  await app.press("id:combo");
  await app.waitFor("role:option[Combo React]");
  expect(option()).toBe(gallery);
  expect(row()).toBe(gallery);
});
