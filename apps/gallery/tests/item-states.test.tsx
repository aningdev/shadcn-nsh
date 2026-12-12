import { expect, open, test } from "nsh/test";

type App = Awaited<ReturnType<typeof open>>;

/** A row's fill as a color, or the empty string when it has none. */
const fill = (app: App, selector: string) => app.viewStyle(selector)?.backgroundColor ?? "";

test("a selected item takes a highlighted list option's fill in each palette", async () => {
  const app = await open("./item-states.fixture.tsx", { platform: "macos" });
  await app.setColorScheme("light");
  await app.waitFor("text:Selected");

  const row = () => fill(app, "id:item-selected");
  const option = () => fill(app, "role:option[React]");

  expect(app.accessibility("id:item-selected")?.selected).toBe(true);
  expect(app.accessibility("id:item-plain")?.selected).toBe(false);

  await app.press("text:Gallery palette");
  await app.press("id:combo");
  await app.waitFor("role:option[React]");
  const gallery = option();
  expect(gallery).not.toBe("");
  expect(row()).toBe(gallery);
  expect(fill(app, "id:item-plain")).toBe("");

  // Apple's highlight is its own tint: both the option and the row follow the switch.
  await app.press("text:Apple palette");
  await app.press("id:combo");
  await app.waitFor("role:option[React]");
  const apple = option();
  expect(apple).not.toBe(gallery);
  expect(row()).toBe(apple);

  await app.press("text:Gallery palette");
  await app.press("id:combo");
  await app.waitFor("role:option[React]");
  expect(option()).toBe(gallery);
  expect(row()).toBe(gallery);
});
