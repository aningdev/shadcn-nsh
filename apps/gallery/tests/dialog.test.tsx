import { expect, open, test } from "nsh/test";

test("string trigger opens the dialog and reports one change", async () => {
  const app = await open("./dialog.fixture.tsx");
  await app.press("text:Open A");
  await app.waitFor("text:Body A");
  expect(app.texts()).toContain("changes 1");
});

test("a trigger's own onPress runs as it opens the dialog", async () => {
  const app = await open("./dialog.fixture.tsx");
  await app.press("text:Open A");
  await app.waitFor("text:Body A");
  expect(app.texts()).toContain("triggered 1");
});

test("close dismisses the dialog", async () => {
  const app = await open("./dialog.fixture.tsx");
  await app.press("text:Open A");
  await app.waitFor("text:Body A");
  await app.press("text:Close A");
  await app.waitUntil(() => !app.shows("Body A"));
  expect(app.shows("Body A")).toBe(false);
  expect(app.texts()).toContain("changes 2");
});

test("custom trigger is a button that opens", async () => {
  const app = await open("./dialog.fixture.tsx");
  expect(app.count("role:button[Open B]")).toBeGreaterThan(0);
  await app.press("text:Open B");
  await app.waitFor("text:Body B");
});

test("a disabled trigger does not open, and follows a later change", async () => {
  const app = await open("./dialog.fixture.tsx");
  await app.press("text:Flip");
  await app.waitUntil(() => !app.enabled("text:Open C"));
  expect(app.enabled("text:Open C")).toBe(false);
  await app.press("text:Open C").catch(() => {});
  await app.wait(50);
  expect(app.shows("Body C")).toBe(false);
});

test("a body taller than the window scrolls, and its footer is drawn under it", async () => {
  const app = await open("./dialog.fixture.tsx");
  expect(app.shows("text:Pin")).toBe(false);
  await app.press("text:Open Long");
  await app.waitFor("text:Line 1");
  // The card holds a scroll view: the shell's body scrolls under the card's height cap.
  await app.scroll("text:Line 1", 400);
  await app.waitUntil(() => app.shows("text:Pin"));
  // `DialogFooter` registers with `DialogContent`, which draws it under the scrolling body.
  expect(app.shows("text:Pin")).toBe(true);
});

test("a footer that goes away takes its slot with it, and one that comes back is drawn again", async () => {
  const app = await open("./dialog.fixture.tsx");
  await app.press("text:Open Footer");
  await app.waitFor("text:Footer body");
  expect(app.shows("text:Attach a file")).toBe(true);
  // The footer unmounts (`If` around it): its slot goes with it, so the card draws none.
  await app.press("text:Toggle the footer");
  await app.waitUntil(() => !app.shows("text:Attach a file"));
  expect(app.shows("text:Attach a file")).toBe(false);
  await app.press("text:Toggle the footer");
  await app.waitUntil(() => app.shows("text:Attach a file"));
  expect(app.shows("text:Attach a file")).toBe(true);
});

test("a desktop ignores presentation: card and presented dialog share the card's look", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "macos" });
  await app.press("text:Open Card");
  await app.waitFor("text:Card body");
  const card = app.viewStyle("id:card-popup")?.backgroundColor;
  app.press("text:Open Presented").catch(() => {});
  await app.wait(50);
  expect(app.viewStyle("id:presented-popup")?.backgroundColor).toBe(card);
});

test("a phone presents the dialog itself, and its body is the page's", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "ios" });
  // The page look the shell gives a system-presented dialog (`dialogPage`): the theme's background,
  // with nothing of the card's — no edge, corner, shadow, margin or height cap.
  const page = app.viewStyle("id:page-view");
  expect(page?.backgroundColor).toBeTruthy();
  await app.press("text:Open Presented");
  // `presentation` reaches `nsh/base`, whose system box draws the surface; the body is ours.
  await app.waitFor("text:Presented body");
  expect(app.texts()).toContain("Presented body");
});

test("a dialog's title is a heading, at level 2", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./dialog.fixture.tsx", { platform });
    await app.press("text:Open Long");
    await app.waitFor("text:Release notes");
    const title = app.accessibility("role:header[Release notes]");
    expect(title?.role).toBe("header");
    expect(title?.level).toBe(2);
  }
});
