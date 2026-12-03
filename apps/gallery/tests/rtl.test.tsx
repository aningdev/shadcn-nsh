/**
 * Right to left, at runtime: the panels of `rtl.fixture.tsx` read from the left in one and from the
 * right in the other, and the same parts swap sides — the row's `paddingStart` inset, the icon
 * before a button's label, the first breadcrumb. The app says which direction a panel reads in
 * (`direction: "rtl"`); the locale is data, and a headless app keeps it out of the layout.
 */
import { expect, open, test } from "nsh/test";

/** The gap between the start of the row's content box and its first child: `paddingStart` + `marginStart`. */
const START_INSET = 26;

/** The side panel a test reads: `ltr` or `rtl` as `rtl.fixture.tsx` names its two. */
type Side = "ltr" | "rtl";

/** Opens the fixture, and reads one view's box by the id its side gives it. */
async function openPanel(locale: string) {
  const app = await open("./rtl.fixture.tsx", {
    platform: "macos",
    width: 700,
    height: 900,
    locale,
  });
  const box = (side: Side, part: string) => {
    const view = app.layout(`id:${side}-${part}`);
    expect(view).not.toBeNull();
    return view!;
  };
  return { app, box };
}

/** How far `inner` sits from the start edge of `outer`: left in one direction, right in the other. */
function startInset(
  outer: { x: number; width: number },
  inner: { x: number; width: number },
  side: Side,
) {
  return side === "ltr" ? inner.x - outer.x : outer.x + outer.width - (inner.x + inner.width);
}

test("RTL: a row's logical insets move the first child to the start edge", async () => {
  const { box } = await openPanel("en-US");

  // Left to right: the row's content starts `START_INSET` from its left edge, the lead child first.
  const ltrRow = box("ltr", "row");
  const ltrLead = box("ltr", "lead");
  const ltrTrail = box("ltr", "trail");
  expect(startInset(ltrRow, ltrLead, "ltr")).toBe(START_INSET);
  expect(ltrLead.x).toBeLessThan(ltrTrail.x);

  // Right to left: the same inset, measured from the right edge, and the lead child first there too.
  const rtlRow = box("rtl", "row");
  const rtlLead = box("rtl", "lead");
  const rtlTrail = box("rtl", "trail");
  expect(startInset(rtlRow, rtlLead, "rtl")).toBe(START_INSET);
  expect(rtlLead.x).toBeGreaterThan(rtlTrail.x);

  // The mirror is horizontal only: both rows keep their box and their height.
  expect(rtlRow.width).toBe(ltrRow.width);
  expect(rtlRow.y).toBeGreaterThan(ltrRow.y);
  expect(rtlLead.y).toBe(rtlRow.y);
});

test("RTL: a button's icon leads its label, so the label mirrors with it", async () => {
  const { app, box } = await openPanel("en-US");

  const ltrButton = box("ltr", "button");
  const ltrLabel = app.layout("text:ltr-search")!;
  const rtlButton = box("rtl", "button");
  const rtlLabel = app.layout("text:rtl-search")!;

  // The panel's padding is on its start edge too: each button hugs that edge, mirroring with it.
  expect(startInset(box("ltr", "panel"), ltrButton, "ltr")).toBe(10);
  expect(startInset(box("rtl", "panel"), rtlButton, "rtl")).toBe(10);
  expect(rtlButton.width).toBe(ltrButton.width);

  // The label is a fixed distance from the button's start edge in either direction: the icon, the gap
  // and the padding before it mirror as one.
  const ltrOffset = ltrLabel.x - ltrButton.x;
  const rtlOffset = startInset(rtlButton, rtlLabel, "rtl");
  expect(rtlOffset).toBe(ltrOffset);
  expect(ltrOffset).toBeGreaterThan(0);
});

test("RTL: the breadcrumbs read from the start edge", async () => {
  const { app, box } = await openPanel("en-US");

  const ltrHome = app.layout("text:ltr-home")!;
  const ltrFiles = app.layout("text:ltr-files")!;
  const rtlHome = app.layout("text:rtl-home")!;
  const rtlFiles = app.layout("text:rtl-files")!;

  // Written home then files, read home then files: home is the one at the start edge.
  expect(ltrHome.x).toBeLessThan(ltrFiles.x);
  expect(rtlHome.x).toBeGreaterThan(rtlFiles.x);

  // Both lists start at their panel's start edge, and the whole chain mirrors.
  expect(startInset(box("ltr", "crumbs"), ltrHome, "ltr")).toBeLessThan(4);
  expect(startInset(box("rtl", "crumbs"), rtlHome, "rtl")).toBeLessThan(4);
  expect(box("rtl", "crumbs").width).toBe(box("ltr", "crumbs").width);
});

test("RTL: the app's direction lays the panel out, not the locale", async () => {
  const english = await openPanel("en-US");
  const arabic = await openPanel("ar-SA");

  // The locale names the language, the direction is the app's: a headless app reads both panels the
  // same way under either locale, so what mirrors below is `direction`, not the locale.
  for (const side of ["ltr", "rtl"] as const) {
    expect(arabic.box(side, "row").x).toBe(english.box(side, "row").x);
    expect(arabic.box(side, "lead").x).toBe(english.box(side, "lead").x);
    expect(arabic.box(side, "button").x).toBe(english.box(side, "button").x);
  }

  // A right-to-left panel mirrors under the Arabic locale too.
  expect(arabic.box("rtl", "lead").x).toBeGreaterThan(arabic.box("rtl", "trail").x);
});

test("RTL: the accessible names stay the same as the views mirror", async () => {
  const { app } = await openPanel("ar-SA");

  const ltr = app.accessibility("id:ltr-button");
  const rtl = app.accessibility("id:rtl-button");
  expect(ltr?.role).toBe("button");
  expect(rtl?.role).toBe("button");
  // The name is the label's text, which the direction lays out and does not translate.
  expect(ltr?.name).toBe("ltr-search");
  expect(rtl?.name).toBe("rtl-search");
});

test("RTL: an input group's addons follow the direction around its control", async () => {
  const { app, box } = await openPanel("en-US");

  const ltrLead = app.layout("text:ltr-lead-addon")!;
  const ltrTail = app.layout("text:ltr-tail-addon")!;
  const rtlLead = app.layout("text:rtl-lead-addon")!;
  const rtlTail = app.layout("text:rtl-tail-addon")!;

  // The leading addon is written first and drawn at the start: the left in one direction, the right
  // in the other, with the trailing one on the opposite side.
  expect(ltrLead.x).toBeLessThan(ltrTail.x);
  expect(rtlLead.x).toBeGreaterThan(rtlTail.x);

  // Each addon hugs its panel's start or end edge whichever way it reads.
  expect(startInset(box("ltr", "group"), ltrLead, "ltr")).toBeLessThan(12);
  expect(startInset(box("rtl", "group"), rtlLead, "rtl")).toBeLessThan(12);

  // The control between them stays where it is: the group's parts mirror around it.
  expect(box("rtl", "input").x).toBe(box("ltr", "input").x);
  expect(box("rtl", "group").width).toBe(box("ltr", "group").width);
});
