import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const wide = { width: 1024, height: 700 } as const;

test("a sidebar row shows its destination's stack, which keeps its pages", async () => {
  // A headless iPad lays the detail over the sidebar's rows (main's template does the same), so iOS
  // is checked for its rows below, not pressed.
  for (const platform of ["macos", "web", "android"] as const) {
    const app = await openGallery("./nav-columns.fixture.tsx", { ...wide, platform });
    await app.waitFor("text:Home list");
    // iOS and Android title the sidebar in the system header, which headless runs do not draw.
    if (platform === "macos" || platform === "web") expect(app.shows("text:Mail")).toBe(true);
    await app.press("id:columns-inbox");
    await app.waitFor("text:last: inbox rowPress");
    await app.waitFor("text:Inbox list");
    await app.press("id:open-inbox");
    await app.waitFor("text:Inbox item");
    await app.press("id:columns-home");
    await app.waitFor("text:Home list");
    expect(app.shows("text:Inbox item")).toBe(false);
    // The inbox's stack state outlived its column: choosing it again shows the page it was on.
    await app.press("id:columns-inbox");
    await app.waitFor("text:Inbox item");
  }
});

test("the sidebar rows carry the destinations' badges on every platform", async () => {
  for (const platform of ["macos", "web", "ios", "android"] as const) {
    const app = await openGallery("./nav-columns.fixture.tsx", { ...wide, platform });
    await app.waitFor("text:Home list");
    expect(app.shows("id:columns-inbox")).toBe(true);
    expect(app.texts()).toContain("3");
  }
});
