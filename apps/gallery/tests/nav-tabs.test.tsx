import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

/** A phone-sized browser: no system tab bar, so the tabs are drawn in the theme. */
const narrowWeb = { platform: "web", width: 390, height: 700 } as const;

test("each destination's content is made once and kept while another tab shows", async () => {
  const app = await openGallery("./nav-tabs.fixture.tsx", narrowWeb);
  await app.waitFor("text:Home body");
  expect(app.texts()).toContain("mounts: 3");
  expect(app.shows("text:Inbox body")).toBe(false);
  await app.press("id:tabs-inbox");
  await app.waitFor("text:last: inbox tabPress");
  await app.waitFor("text:Inbox body");
  await app.press("id:count-Inbox");
  await app.waitFor("text:Inbox presses: 1");
  await app.press("id:tabs-home");
  await app.waitFor("text:Home body");
  await app.press("id:tabs-inbox");
  // The inbox kept its state, and no content was made again.
  await app.waitFor("text:Inbox presses: 1");
  expect(app.texts()).toContain("mounts: 3");
});

test("pressing the tab shown reports a reselect, and a disabled tab is marked so", async () => {
  const app = await openGallery("./nav-tabs.fixture.tsx", narrowWeb);
  await app.press("id:tabs-home");
  await app.waitFor("text:last: home reselect");
  expect(app.accessibility("id:tabs-archive")?.disabled).toBe(true);
  expect(app.accessibility("id:tabs-inbox")?.name).toBe("Inbox, 3");
});

test("iOS and Android take the system tab bar, and the content still shows", async () => {
  for (const platform of ["ios", "android"] as const) {
    const app = await openGallery("./nav-tabs.fixture.tsx", { platform });
    await app.waitFor("text:Home body");
    expect(app.count("id:tabs-home")).toBe(0);
  }
});

test("only the shown tab's page is in the accessibility tree", async () => {
  const app = await openGallery("./nav-tabs.fixture.tsx", narrowWeb);
  await app.waitFor("text:Home body");
  expect(app.accessibility("id:count-Home")).not.toBeNull();
  expect(app.accessibility("id:count-Inbox")).toBeNull();
  await app.press("id:tabs-inbox");
  await app.waitFor("text:Inbox body");
  expect(app.accessibility("id:count-Inbox")).not.toBeNull();
  expect(app.accessibility("id:count-Home")).toBeNull();
});
