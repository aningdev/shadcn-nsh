import { expect, open, test } from "nsh/test";

type App = Awaited<ReturnType<typeof open>>;

/** A row's fill as a color, or the empty string when it has none. */
const fill = (app: App, selector: string) => app.viewStyle(selector)?.backgroundColor ?? "";

test("a chosen listbox row keeps its selected fill while a combobox option highlights", async () => {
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
  const galleryRow = row();
  const galleryOption = option();
  expect(galleryRow).not.toBe("");
  expect(galleryOption).not.toBe("");
  // nsh-gallery's persistent selected tint and its popup brand tint are both `tint: primary`.
  expect(galleryRow).toBe(galleryOption);
  expect(fill(app, "id:list-plain")).toBe("");
  expect(fill(app, "id:item-plain")).toBe("");

  // Apple keeps its own selected tint apart from its neutral popup option wash.
  await app.press("text:Apple palette");
  await app.press("id:combo");
  await app.waitFor("role:option[Combo React]");
  const appleRow = row();
  const appleOption = option();
  expect(appleRow).not.toBe(galleryRow);
  expect(appleOption).not.toBe(galleryOption);
  expect(appleRow).not.toBe(appleOption);

  await app.press("text:Gallery palette");
  await app.press("id:combo");
  await app.waitFor("role:option[Combo React]");
  expect(row()).toBe(galleryRow);
  expect(option()).toBe(galleryOption);
});
