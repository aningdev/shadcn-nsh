import { colors } from "@shadcn-nsh/theme";
import { expect, open, test } from "nsh/test";

test("string trigger opens the dialog and reports one change", async () => {
  const app = await open("./dialog.fixture.tsx");
  await app.press("text:Open A");
  await app.waitFor("text:Body A");
  expect(app.texts()).toContain("changes 1");
  expect(app.texts()).toContain("last=true triggerPress pointer");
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
  const app = await open("./dialog.fixture.tsx", { clock: {} });
  await app.press("text:Flip");
  await app.waitUntil(() => !app.enabled("text:Open C"));
  expect(app.enabled("text:Open C")).toBe(false);
  await app.press("text:Open C").catch(() => {});
  await app.clock!.runFor(50);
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

test("a desktop ignores systemPresentation: card and system dialog share the card's look", async () => {
  const app = await open("./dialog.fixture.tsx", { clock: {}, platform: "macos" });
  await app.press("text:Open Card");
  await app.waitFor("text:Card body");
  const card = app.viewStyle("id:card-popup")?.backgroundColor;
  app.press("text:Open Presented").catch(() => {});
  await app.clock!.runFor(50);
  expect(app.viewStyle("id:presented-popup")?.backgroundColor).toBe(card);
});

test("a phone presents the dialog itself, and its body is the page's", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "ios" });
  await app.press("text:Open Presented");
  // `systemPresentation` reaches `nsh/base`, whose system box draws the surface; the body is ours.
  await app.waitFor("text:Presented body");
  expect(app.texts()).toContain("Presented body");
  // The page look the shell gives a system-presented dialog spans the window: no card's width or
  // height cap.
  const popup = app.layout("id:presented-popup");
  expect(popup?.width).toBe(390);
  expect(popup?.height).toBe(844);
  // And it is the shell's, not the app's to pass: the page wears the page's fill and none of the
  // card's corners, though the app passed neither.
  expect(app.viewStyle("id:presented-popup-page")?.backgroundColor).toBe(colors.background);
});

test("a scroll={false} body in a fixed-height dialog shrinks and scrolls inside the card", async () => {
  const app = await open("./dialog.fixture.tsx");
  await app.press("text:Open Fixed");
  await app.waitFor("text:Line 1");
  // The card is 320 tall: its 20-point padding and 1-point edge on each side leave 278 for the
  // body. The body wrapper gets `minHeight: 0`, so the inner Scroll takes that room and scrolls
  // instead of stretching the card past its fixed height.
  expect(app.layout("id:fixed-scroll")!.height).toBe(278);
  const line = app.layout("text:Line 1")!;
  await app.scroll("text:Line 1", 300);
  await app.waitUntil(() => (app.layout("text:Line 1")?.y ?? 0) !== line.y);
  expect(app.layout("id:fixed-scroll")!.height).toBe(278);
});

test("a boxStyle height taller than the window is clamped to the window", async () => {
  const app = await open("./dialog.fixture.tsx", { platform: "macos", width: 480, height: 400 });
  await app.press("text:Open Tall");
  await app.waitFor("text:Tall body");
  // A 400-point window inside the safe areas, 24 points clear of either edge: the card is 352
  // tall, minus its 20-point padding and 1-point edge on each side, leaving 310 for the body.
  expect(app.layout("id:tall-fill")!.height).toBe(310);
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

test("a header is drawn above the scrolling body, at the card's top, with its action at the end", async () => {
  const app = await open("./dialog.fixture.tsx");
  await app.press("text:Open Header");
  await app.waitFor("text:Line 1");
  const title = app.layout("text:Filters");
  const body = app.layout("text:Line 1");
  const card = app.layout("id:header-card");
  // `DialogHeader` registers with `DialogContent`, which draws it above the body, inside the card.
  expect(title!.y).toBeGreaterThan(card!.y);
  expect(title!.y).toBeLessThan(body!.y);
  // Its action sits at the heading's trailing edge, on the heading's row rather than under the body.
  const action = app.layout("text:Dismiss");
  expect(action!.x).toBeGreaterThan(title!.x + title!.width);
  expect(action!.y).toBeLessThan(body!.y);
});

test("the header stays put while the body scrolls under it", async () => {
  const app = await open("./dialog.fixture.tsx");
  await app.press("text:Open Header");
  await app.waitFor("text:Line 1");
  const header = app.layout("text:Filters");
  const line = app.layout("text:Line 1");
  await app.scroll("text:Line 1", 400);
  await app.waitUntil(() => (app.layout("text:Line 1")?.y ?? 0) !== line!.y);
  // The header is the card's own row, so it does not move with the body.
  expect(app.layout("text:Filters")!.y).toBe(header!.y);
});

test("role alertdialog is read as one, not as a plain dialog", async () => {
  const app = await open("./dialog.fixture.tsx");
  await app.press("text:Open Alert");
  await app.waitFor("text:Alert body");
  // The root takes `nsh/base`'s `role`, so a confirmation the app draws in the card reads as one.
  expect(app.count("role:alertdialog")).toBeGreaterThan(0);
});

test("dialog trigger, title and description follow a string/element switch", async () => {
  const app = await open("./dialog-kind.fixture.tsx", { platform: "macos" });
  expect(app.shows("text:Open string")).toBe(true);
  await app.press("text:Open string");
  await app.waitUntil(() => app.shows("text:Title string"));
  expect(app.shows("text:Description string")).toBe(true);
  expect(app.accessibility("role:dialog")?.name).toBe("Title string");
  expect(app.accessibility("role:dialog")?.description).toBe("Description string");
  await app.press("text:Swap inside");
  await app.waitUntil(() => app.shows("text:Title element"));
  expect(app.shows("text:Description element")).toBe(true);
  expect(app.shows("text:Open element")).toBe(true);
  expect(app.accessibility("role:dialog")?.name).toContain("Title element");
  expect(app.accessibility("role:dialog")?.name).toContain("Description element");
  expect(app.accessibility("role:dialog")?.name).not.toContain("Title string");
  await app.press("text:Swap inside");
  await app.waitUntil(() => app.shows("text:Title string"));
  expect(app.shows("text:Description string")).toBe(true);
  expect(app.shows("text:Open string")).toBe(true);
  expect(app.accessibility("role:dialog")?.name).toBe("Title string");
  expect(app.accessibility("role:dialog")?.description).toBe("Description string");
  await app.press("text:Close");
  await app.waitUntil(() => !app.shows("text:Title string"));
  await app.press("text:Swap outside");
  await app.waitUntil(() => app.shows("text:Open element"));
  await app.press("text:Open element");
  await app.waitUntil(() => app.shows("text:Title element"));
  expect(app.shows("text:Description element")).toBe(true);
});
