import type { open } from "nsh/test";
import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

type App = Awaited<ReturnType<typeof open>>;

/** The view's fill, or "" when it paints none. The selector must match one view. */
function background(app: App, sel: string): string {
  expect(app.count(sel)).toBe(1);
  return app.viewStyle(sel)?.backgroundColor ?? "";
}

/** Open one popup, read it, close it. Stacked popups hide the row under the pointer. */
async function popupFace(app: App): Promise<{ pop: string; menu: string }> {
  await app.press("text:Open popover");
  await app.waitFor("text:Popover body");
  const pop = background(app, "id:pop");
  expect(background(app, "id:pop-inner")).toBe("");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("Popover body"));
  expect(app.shows("Popover body")).toBe(false);

  await app.press("text:Open menu");
  await app.waitFor("text:Menu row");
  const menu = background(app, "role:menu");
  await app.hover("text:Menu row");
  await app.waitUntil(() => background(app, "role:menuitem[Menu row]") !== "");
  return { pop, menu };
}

async function closeMenu(app: App): Promise<string> {
  const row = background(app, "role:menuitem[Menu row]");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("Menu row"));
  expect(app.shows("Menu row")).toBe(false);
  return row;
}

test("WinUI popups share one Acrylic face and one current-row fill", async () => {
  const app = await openGallery("./winui-flyout.fixture.tsx", {
    platform: "windows",
    width: 880,
    height: 860,
  });
  for (const scheme of ["light", "dark"] as const) {
    await app.setColorScheme(scheme);

    // Inline palettes draw the overlay role through the CSS rung; a Windows popup takes native
    // Acrylic and shares the same raised fill. The menu and popover reference that popup face.
    const face = background(app, "id:overlay-face");
    const nativeFace = background(app, "id:overlay-popup-face");
    const commandRow = background(app, "role:option[Alpha command]");
    expect(nativeFace.endsWith("ff")).toBe(false);
    expect(background(app, "id:cmd")).toBe(nativeFace);
    expect(background(app, "id:cmd")).not.toBe(face);
    expect(background(app, "role:listbox[Commands]")).toBe("");
    const search = background(app, "label:Search commands");
    expect(search === "" || search === face).toBe(true);

    const { pop, menu } = await popupFace(app);
    const menuRow = await closeMenu(app);
    expect(pop).toBe(nativeFace);
    expect(menu).toBe(nativeFace);

    await app.press("text:Pick");
    await app.waitFor("text:Alpha select");
    expect(background(app, "role:listbox[Alpha select]")).toBe("");
    await app.hover("text:Alpha select");
    await app.waitUntil(() => background(app, "role:option[Alpha select]") !== "");
    const selectRow = background(app, "role:option[Alpha select]");
    await app.keyboard.press("escape");
    await app.waitUntil(() => !app.shows("Alpha select"));

    const accent = background(app, "id:accent-swatch");
    expect(commandRow).not.toBe("");
    expect(commandRow.endsWith("ff")).toBe(false);
    expect(commandRow).not.toBe(accent);
    // Command, list-popup and menu rows take one transient neutral state layer.
    expect(selectRow).toBe(commandRow);
    expect(menuRow).toBe(commandRow);
  }
});

test("other themes draw the command palette on the overlay face, with the brand tint on every popup row", async () => {
  const app = await openGallery("./winui-flyout.fixture.tsx", {
    platform: "windows",
    width: 880,
    height: 860,
  });
  await app.setColorScheme("light");
  await app.press("text:Gallery palette");

  const face = background(app, "id:overlay-face");
  const cmd = background(app, "id:cmd");
  // The palette's frame is the overlay surface, as a popup's is, in every theme.
  expect(cmd).toBe(face);
  expect(cmd.endsWith("ff")).toBe(true);

  await app.press("text:Open menu");
  await app.waitFor("text:Menu row");
  await app.hover("text:Menu row");
  await app.waitUntil(
    () => background(app, "role:menuitem[Menu row]") === background(app, "id:brand-tint-swatch"),
  );
  expect(background(app, "role:menuitem[Menu row]")).toBe(background(app, "id:brand-tint-swatch"));
  expect(background(app, "role:menuitem[Menu row]")).not.toBe(background(app, "id:accent-swatch"));

  const commandRow = background(app, "role:option[Alpha command]");
  expect(commandRow).not.toBe("");
  // nsh-gallery paints popup options with its brand tint, as it does menu rows.
  expect(commandRow).toBe(background(app, "id:brand-tint-swatch"));
  expect(commandRow).not.toBe(background(app, "id:accent-swatch"));
});
