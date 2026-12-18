import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const wide = { width: 1024, height: 700 } as const;
const narrow = { width: 390, height: 844 } as const;

test("a regular window shows the sidebar, a compact one the drawer", async () => {
  for (const platform of ["macos", "web", "android"] as const) {
    const wideApp = await openGallery("./adaptive-nav.fixture.tsx", { ...wide, platform });
    await wideApp.waitFor("text:frame: columns");
    await wideApp.press("id:nav-inbox");
    await wideApp.waitFor("text:Inbox list");
    const narrowApp = await openGallery("./adaptive-nav.fixture.tsx", { ...narrow, platform });
    await narrowApp.waitFor("text:frame: drawer");
    expect(narrowApp.count("id:nav-inbox")).toBe(0);
  }
});

test("the drawer's menu button stands on a stack's first page and opens the destinations", async () => {
  // iOS draws the button as a UIKit bar button, which headless runs do not draw.
  for (const platform of ["android", "macos", "web"] as const) {
    const app = await openGallery("./adaptive-nav.fixture.tsx", { ...narrow, platform });
    await app.waitFor("text:Home list");
    await app.press("id:nav-menu");
    await app.press("id:nav-inbox");
    await app.waitFor("text:Inbox list");
    await app.waitFor("text:last: inbox rowPress");
    // Above the first page the back button takes the menu button's place.
    await app.press("id:open-inbox");
    await app.waitFor("text:Inbox item");
    await app.waitUntil(() => app.count("id:nav-menu") === 0);
  }
});

test("choosing the destination shown again takes its stack back to its first page", async () => {
  const app = await openGallery("./adaptive-nav.fixture.tsx", { ...wide, platform: "macos" });
  await app.press("id:nav-inbox");
  await app.press("id:open-inbox");
  await app.waitFor("text:Inbox item");
  await app.press("id:nav-inbox");
  await app.waitFor("text:last: inbox reselect");
  await app.waitFor("text:Inbox list");
});
