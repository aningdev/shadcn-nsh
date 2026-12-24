import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("a theme change updates both metrics.height and a class reading --height-md", async () => {
  const app = await openGallery("./theme-metrics.fixture.tsx");

  expect(app.texts()).toContain("theme:build-time");
  expect(app.texts()).toContain("metric:28");
  expect(app.layout("id:button")?.height).toBe(28);
  expect(app.layout("id:class-height")?.height).toBe(28);

  await app.press("text:Override");

  expect(app.texts()).toContain("theme:host-metrics");
  expect(app.texts()).toContain("metric:60");
  expect(app.layout("id:button")?.height).toBe(60);
  expect(app.layout("id:class-height")?.height).toBe(60);

  await app.press("text:Build-time");

  expect(app.texts()).toContain("theme:build-time");
  expect(app.texts()).toContain("metric:28");
  expect(app.layout("id:button")?.height).toBe(28);
  expect(app.layout("id:class-height")?.height).toBe(28);
});
