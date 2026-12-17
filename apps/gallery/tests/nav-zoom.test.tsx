import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("a shared element follows a pushed page: the detail page shows its keyed hero", async () => {
  const app = await openGallery("./nav-zoom.fixture.tsx", { clock: {} });
  expect(app.shows("id:hero-card")).toBe(true);
  expect(app.shows("id:page-detail")).toBe(false);

  await app.press("label:Open hero");
  await app.waitUntil(() => app.shows("id:page-detail"));
  expect(app.shows("id:page-detail >> id:hero-detail")).toBe(true);
  expect(app.texts()).toContain("Hero");
});
