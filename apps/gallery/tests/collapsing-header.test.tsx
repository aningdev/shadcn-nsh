import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const OPEN = 168;
const BAR = 44;
const RANGE = OPEN - BAR;

// The collapse is animated styles off `scrollValue`: a headless run draws them but reports the
// values the app set (`viewStyle`), not the interpolated ones. So these cover what it can see —
// the parts mount inside the header, and the page scrolls under a header that stays put.

const offset = (texts: string[]) =>
  Number(texts.find((line) => line.startsWith("offset="))?.slice("offset=".length));

const heights = (texts: string[]) => texts.find((line) => line.startsWith("open="));

test("the header reports the heights it draws", async () => {
  const app = await openGallery("./collapsing-header.fixture.tsx", { platform: "ios" });
  expect(heights(app.texts())).toBe(`open=${OPEN} bar=${BAR} range=${RANGE}`);
  // The bar it reports is the bar it paints.
  expect(app.layout("id:bar")?.height).toBe(BAR);
});

test("a header draws its parts, and the page scrolls under it", async () => {
  const app = await openGallery("./collapsing-header.fixture.tsx", { platform: "ios" });
  expect(app.count("id:header")).toBe(1);
  expect(app.count("id:backdrop")).toBe(1);
  expect(app.count("id:bar")).toBe(1);
  expect(app.texts()).toContain("Recent");
  expect(app.texts()).toContain("18 entries");

  await app.scroll("label:Page", RANGE * 2);
  await app.waitUntil(() => offset(app.texts()) >= RANGE);
  expect(offset(app.texts())).toBeGreaterThanOrEqual(RANGE);
  expect(app.count("id:header")).toBe(1);
  expect(app.count("id:title")).toBe(1);
  expect(app.texts()).toContain("Recent");
});

test("scrolling back leaves the header whole", async () => {
  const app = await openGallery("./collapsing-header.fixture.tsx", { platform: "ios" });
  await app.scroll("label:Page", RANGE);
  await app.waitUntil(() => offset(app.texts()) >= RANGE);
  await app.scroll("label:Page", -RANGE);
  await app.waitUntil(() => offset(app.texts()) === 0);
  expect(offset(app.texts())).toBe(0);
  expect(app.count("id:bar")).toBe(1);
  expect(app.texts()).toContain("18 entries");
});
