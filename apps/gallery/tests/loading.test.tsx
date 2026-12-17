import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("Loading shows the skeleton until the resource lands, then the content replaces it", async () => {
  const app = await openGallery("./loading.fixture.tsx", { clock: {} });
  expect(app.shows("id:fallback")).toBe(true);
  expect(app.texts()).not.toContain("loaded:2");

  await app.waitUntil(() => app.texts().includes("loaded:2"));
  expect(app.shows("id:fallback")).toBe(false);
  expect(app.texts().includes("One")).toBe(true);
  expect(app.texts().includes("Two")).toBe(true);
});
