import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const phone = { width: 390, height: 844 } as const;

test("a row in the drawer chooses its destination and closes the panel", async () => {
  for (const platform of ["ios", "android", "macos", "web"] as const) {
    const app = await openGallery("./nav-drawer.fixture.tsx", { ...phone, platform });
    await app.waitFor("text:page: home");
    expect(app.count("id:drawer-panel")).toBe(0);
    await app.press("id:menu");
    await app.waitFor("id:drawer-inbox");
    expect(app.shows("text:Account")).toBe(true);
    expect(app.texts()).toContain("3");
    await app.press("id:drawer-inbox");
    await app.waitFor("text:last: inbox rowPress");
    await app.waitFor("text:page: inbox");
    await app.waitFor("text:open: closed rowPress");
    await app.waitUntil(() => app.count("id:drawer-panel") === 0);
  }
});

test("the row already shown reports a reselect", async () => {
  const app = await openGallery("./nav-drawer.fixture.tsx", phone);
  await app.press("id:menu");
  await app.press("id:drawer-home");
  await app.waitFor("text:last: home reselect");
  await app.waitFor("text:open: closed rowPress");
});

test("Escape closes the drawer, as a dialog", async () => {
  const app = await openGallery("./nav-drawer.fixture.tsx", phone);
  await app.press("id:menu");
  await app.waitFor("id:drawer-inbox");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.count("id:drawer-panel") === 0);
  expect(app.shows("text:page: home")).toBe(true);
});
