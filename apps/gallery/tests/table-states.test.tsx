import { expect, open, test } from "nsh/test";

type App = Awaited<ReturnType<typeof open>>;

/** A row's or an option's fill as a color, or the empty string when it has none. */
const fill = (app: App, selector: string) => app.viewStyle(selector)?.backgroundColor ?? "";

test("a table row takes no chosen fill in each palette", async () => {
  const app = await open("./table-states.fixture.tsx", { platform: "macos" });
  await app.setColorScheme("light");
  await app.waitFor("text:Plain");

  const row = () => fill(app, "id:row-plain");
  const option = () => fill(app, "role:option[React]");

  await app.press("text:Gallery palette");
  await app.press("id:combo");
  await app.waitFor("role:option[React]");
  const gallery = option();
  expect(gallery).not.toBe("");
  expect(row()).toBe("");

  // The option's highlight belongs to the palette; the row never takes it.
  await app.press("text:Apple palette");
  await app.press("id:combo");
  await app.waitFor("role:option[React]");
  expect(option()).not.toBe(gallery);
  expect(row()).toBe("");
});
