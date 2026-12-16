import { expect, open, test } from "nsh/test";

import { openGallery } from "./kit";

test("string trigger opens the sheet and reports one change", async () => {
  const app = await open("./sheet.fixture.tsx");
  await app.press("text:Open A");
  await app.waitFor("text:Body A");
  expect(app.texts()).toContain("changes 1");
  expect(app.texts()).toContain("last=true triggerPress pointer");
});

test("close dismisses the sheet", async () => {
  const app = await open("./sheet.fixture.tsx");
  await app.press("text:Open A");
  await app.waitFor("text:Body A");
  await app.press("text:Close A");
  await app.waitUntil(() => !app.shows("Body A"));
  expect(app.shows("Body A")).toBe(false);
});

test("a right-edge sheet opens from a custom trigger", async () => {
  const app = await open("./sheet.fixture.tsx");
  expect(app.count("role:button[Open B]")).toBeGreaterThan(0);
  await app.press("text:Open B");
  await app.waitFor("text:Body B");
});

test("a disabled trigger does not open, and follows a later change", async () => {
  const app = await open("./sheet.fixture.tsx", { clock: {} });
  await app.press("text:Flip");
  await app.waitUntil(() => !app.enabled("text:Open C"));
  expect(app.enabled("text:Open C")).toBe(false);
  await app.press("text:Open C").catch(() => {});
  await app.clock!.runFor(50);
  expect(app.shows("Body C")).toBe(false);
});

test("a bottom sheet's grabber is the one that drags, and it is labelled", async () => {
  const app = await openGallery("./sheet.fixture.tsx", { platform: "ios" });
  await app.press("text:Open Grabber");
  await app.waitFor("text:detent unset");
  // One handle, not two: the shell styles `nsh/base`'s own adjustable grabber instead of drawing a
  // second, decorative one above it. A press moves it to the next larger detent.
  expect(app.count("label:Resize")).toBe(1);
  await app.press("label:Resize");
  await app.waitUntil(() => app.texts().includes("detent large"));
  expect(app.texts()).toContain("detent large");
});

test("a sheet's title and description swap between elements and strings while open", async () => {
  const app = await open("./sheet.fixture.tsx");
  await app.press("text:Open Reactive");
  await app.waitFor("text:Title element");
  expect(app.shows("Description element")).toBe(true);
  await app.press("text:Swap Sheet Text");
  await app.waitUntil(() => app.shows("Title string"));
  expect(app.shows("Description string")).toBe(true);
  expect(app.shows("Title element")).toBe(false);
  await app.press("text:Swap Sheet Text");
  await app.waitUntil(() => app.shows("Title element"));
  expect(app.shows("Description element")).toBe(true);
  expect(app.shows("Title string")).toBe(false);
});

test("a sheet's title is a heading, at level 2", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./sheet.fixture.tsx", { platform });
    await app.press("text:Open A");
    await app.waitFor("text:Sharing");
    const title = app.accessibility("role:header[Sharing]");
    expect(title?.role).toBe("header");
    expect(title?.level).toBe(2);
  }
});

test("an app sets a sheet title's level", async () => {
  const app = await open("./sheet.fixture.tsx", { platform: "macos" });
  await app.press("text:Open B");
  await app.waitFor("text:Filters");
  expect(app.accessibility("role:header[Filters]")?.level).toBe(3);
});

test("only the side sheet beside a hidden title bar's controls starts below it", async () => {
  for (const [platform, area, leftTop, rightTop] of [
    ["macos", { height: 44, left: 72, right: 0, top: 44, bottom: 0 }, 44, 0],
    ["windows", { height: 44, left: 0, right: 120, top: 44, bottom: 0 }, 0, 44],
  ] as const) {
    const app = await openGallery("./sheet.fixture.tsx", {
      platform,
      // A value stands in for the export synchronously: `titleBar()` reads it at once.
      modules: { "nsh/desktop": { titleBar: area } },
    });
    for (const [trigger, body, top] of [
      ["Open Left", "Body left", leftTop],
      ["Open B", "Body B", rightTop],
    ] as const) {
      await app.press(`text:${trigger}`);
      await app.waitFor(`text:${body}`);
      // The panel pads 0 at the top in this fixture, so its first child stands on the frame.
      expect(app.layout("id:panel-top")?.y).toBe(top);
      await app.keyboard.press("escape");
      await app.waitUntil(() => !app.shows(`text:${body}`));
    }
  }
});

test("a footer part is drawn at the visible panel's bottom, under the body", async () => {
  const app = await open("./sheet.fixture.tsx");
  await app.press("text:Open Footer");
  await app.waitFor("text:Comments body");
  const body = app.layout("text:Comments body");
  const footer = app.layout("text:Send");
  // `SheetFooter` is a child, and it registers with `SheetContent`, which draws it under the body.
  expect(footer!.y).toBeGreaterThan(body!.y);
  await app.press("text:Send");
  await app.waitUntil(() => !app.shows("text:Comments body"));
});
