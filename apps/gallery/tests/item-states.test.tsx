import { expect, open, test } from "nsh/test";

import { fill } from "./kit";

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
  // nsh-gallery's persistent selection is the neutral grey; its popup option keeps the brand tint.
  expect(galleryRow).not.toBe(galleryOption);
  expect(fill(app, "id:list-plain")).toBe("");
  expect(fill(app, "id:item-plain")).toBe("");

  // Apple's persistent selection is the neutral foreground state layer; its popup option keeps
  // its `accent` wash, so the two are no longer the same fill.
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
