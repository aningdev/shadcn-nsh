import { expect, open, test } from "nsh/test";

test("a link's ink follows a theme switch, and comes back", async () => {
  const app = await open("./link-theme.fixture.tsx");
  const before = app.spanStyle("text:Ink").color;
  const dimmed = app.spanStyle("text:Dimmed").color;
  await app.press("text:Shadcn");
  const switched = app.spanStyle("text:Ink").color;
  expect(switched).not.toBe(before);
  // The disabled link is muted, and keeps the library's disabled fade (a quiet link, muted at
  // full opacity, is not a disabled one).
  expect(app.spanStyle("text:Dimmed").color).not.toBe(dimmed);
  expect(app.viewStyle("id:dimmed")?.effectiveOpacity).toBeLessThan(1);
  await app.press("text:Build-time");
  await app.waitUntil(() => app.spanStyle("text:Ink").color === before);
  expect(app.spanStyle("text:Ink").color).toBe(before);
  expect(app.spanStyle("text:Dimmed").color).toBe(dimmed);
});
