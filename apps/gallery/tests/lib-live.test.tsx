import { expect, open, test } from "nsh/test";

import { read } from "./kit";

test("an icon and a check mark follow a size that changes after mount", async () => {
  const app = await open("./lib-live.fixture.tsx");
  expect(app.layout("id:icon-box")?.height).toBe(16);
  expect(app.layout("id:mark-box")?.height).toBe(16);
  await app.press("text:Flip size");
  await app.waitUntil(() => app.layout("id:icon-box")?.height === 32);
  expect(app.layout("id:icon-box")?.height).toBe(32);
  expect(app.layout("id:mark-box")?.height).toBe(32);
});

test("a progressive blur band follows an edge that changes after mount", async () => {
  const app = await open("./lib-live.fixture.tsx");
  const before = app.layout("id:blur")?.y;
  await app.press("text:Flip edge");
  await app.waitUntil(() => (app.layout("id:blur")?.y ?? 0) - (before ?? 0) === 136);
  const after = app.layout("id:blur")?.y;
  expect(before).toBeDefined();
  // The band is 64 high in a 200-high box: pinned to the bottom it moves down by 136.
  expect((after ?? 0) - (before ?? 0)).toBe(136);
});

test("a themed surface keeps its child across a theme switch without a shader", async () => {
  const app = await open("./lib-live.fixture.tsx");
  await app.press("text:surface:0");
  await app.waitUntil(() => app.texts().includes("surface:1"));
  expect(app.texts()).toContain("surface:1");
  await app.press("text:Shadcn");
  await app.waitUntil(() => app.texts().includes("surface:1"));
  expect(app.texts()).toContain("surface:1");
  await app.press("text:Gallery");
  await app.waitUntil(() => app.texts().includes("surface:1"));
  expect(app.texts()).toContain("surface:1");
});

test("a list's separator takes the line colour of a theme chosen after mount", async () => {
  const app = await open("./lib-live.fixture.tsx");
  const fill = () => app.viewStyle("id:separator")?.backgroundColor;
  const before = fill();
  await app.press("text:Shadcn");
  await app.waitUntil(() => fill() !== before);
  expect(fill()).not.toBe(before);
});

test("a menu's separator takes the line colour of a theme chosen after mount", async () => {
  const app = await open("./lib-live.fixture.tsx");
  await app.press("text:Live menu");
  await app.waitFor("id:live-menu-separator");
  const fill = () => app.viewStyle("id:live-menu-separator")?.backgroundColor;
  const before = fill();
  await app.press("text:Menu Shadcn");
  await app.waitUntil(() => fill() !== before);
  expect(fill()).not.toBe(before);
});

test("a menubar's title takes the ink of a theme chosen after mount", async () => {
  const app = await open("./lib-live.fixture.tsx", { platform: "windows" });
  const ink = () => app.spanStyle("text:Bar")?.color;
  const before = ink();
  await app.press("text:Shadcn");
  await app.waitUntil(() => ink() !== before);
  expect(ink()).not.toBe(before);
});

test("a progress label takes the ink of a theme chosen after mount", async () => {
  const app = await open("./lib-live.fixture.tsx");
  const ink = () => app.spanStyle("text:Live label")?.color;
  const before = ink();
  await app.press("text:Shadcn");
  await app.waitUntil(() => ink() !== before);
  expect(ink()).not.toBe(before);
});

test("a progress value takes the ink of a theme chosen after mount", async () => {
  const app = await open("./lib-live.fixture.tsx");
  const ink = () => app.spanStyle("text:—")?.color;
  const before = ink();
  await app.press("text:Shadcn");
  await app.waitUntil(() => ink() !== before);
  expect(ink()).not.toBe(before);
});

test("a toast's close button takes the corner of a theme chosen after mount", async () => {
  const app = await open("./lib-live.fixture.tsx");
  const corner = () => app.viewStyle("id:live-toast-close")?.cornerRadii?.[0];
  const before = corner();
  await app.press("text:WinUI");
  await app.waitUntil(() => corner() !== before);
  expect(corner()).not.toBe(before);
});

test("a theme with no stretch asks for none, and one with stretch asks for both", async () => {
  const app = await open("./lib-live.fixture.tsx");
  expect(read(app.texts(), "stretch")).toBe("0|0");
  expect(read(app.texts(), "owns")).toBe("false");
  await app.press("text:Apple");
  await app.waitUntil(() => read(app.texts(), "stretch") === "0.12|6");
  expect(read(app.texts(), "stretch")).toBe("0.12|6");
  expect(read(app.texts(), "owns")).toBe("true");
});

test("reduced motion gives the press back to the look", async () => {
  const app = await open("./lib-live.fixture.tsx", { reducedMotion: true });
  await app.press("text:Apple");
  await app.waitUntil(() => read(app.texts(), "stretch") === "0.12|6");
  // The theme still asks for the stretch; reduced motion hands the press back to the look.
  expect(read(app.texts(), "owns")).toBe("false");
});
