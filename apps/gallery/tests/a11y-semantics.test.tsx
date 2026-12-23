import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("a11y semantics: popup triggers expose expanded before and after opening", async () => {
  const app = await openGallery("./a11y-semantics.fixture.tsx");
  expect(app.accessibility("role:combobox[Sel]")?.expanded).toBe(false);
  await app.press("role:combobox[Sel]");
  await app.waitUntil(() => app.accessibility("role:combobox[Sel]")?.expanded === true);
  await app.keyboard.press("escape");

  expect(app.accessibility("role:button[Menu trig]")?.expanded).toBe(false);
  await app.press("role:button[Menu trig]");
  await app.waitUntil(() => app.accessibility("role:button[Menu trig]")?.expanded === true);
  await app.keyboard.press("escape");

  expect(app.accessibility("role:button[Pop trig]")?.expanded).toBe(false);
  await app.press("role:button[Pop trig]");
  await app.waitUntil(() => app.accessibility("role:button[Pop trig]")?.expanded === true);
  await app.keyboard.press("escape");

  expect(app.accessibility("role:combobox[Date trig]")?.expanded).toBe(false);
  await app.press("role:combobox[Date trig]");
  await app.waitUntil(() => app.accessibility("role:combobox[Date trig]")?.expanded === true);
  await app.keyboard.press("escape");

  expect(app.accessibility("role:button[Hover trig]")?.expanded).toBe(false);
  await app.hover("role:button[Hover trig]");
  await app.waitUntil(() => app.accessibility("role:button[Hover trig]")?.expanded === true);

  expect(app.accessibility("role:button[Acc trig]")?.expanded).toBe(false);
  await app.press("role:button[Acc trig]");
  await app.waitUntil(() => app.accessibility("role:button[Acc trig]")?.expanded === true);

  expect(app.accessibility("role:button[Col trig]")?.expanded).toBe(false);
  expect(app.accessibility("role:button[Ctx trig]")?.role).toBe("button");
});

test("a11y semantics: tabs expose tabpanel and selection, editors expose textbox", async () => {
  const app = await openGallery("./a11y-semantics.fixture.tsx");
  expect(app.shows("text:Panel A")).toBe(true);
  expect(app.shows("text:Panel B")).toBe(false);
  expect(app.accessibility("role:tab[Tab A]")?.selected).toBe(true);
  expect(app.accessibility("role:tabpanel")?.role).toBe("tabpanel");
  await app.press("role:tab[Tab B]");
  await app.waitUntil(() => app.accessibility("role:tab[Tab B]")?.selected === true);
  expect(app.shows("text:Panel B")).toBe(true);
  expect(app.accessibility("role:textbox[1]")?.role).toBe("textbox");
});

test("a11y semantics: loading and skeleton states are busy and status regions exist", async () => {
  const app = await openGallery("./a11y-semantics.fixture.tsx");
  expect(app.accessibility("id:spin")?.busy).toBe(true);
  expect(app.accessibility("id:bone")?.busy).toBe(true);
  expect(app.accessibility("id:field-error")?.role).toBe("alert");
  expect(app.accessibility("id:toast")?.role).toBe("alert");
  await app.press("role:combobox[Comb]");
  await app.waitUntil(() => app.accessibility("role:status")?.busy === true);
});
