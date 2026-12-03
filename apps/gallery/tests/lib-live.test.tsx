import { expect, open, test } from "nsh/test";

const read = (texts: string[], key: string) =>
  texts.find((t) => t.startsWith(`${key}:`))?.slice(key.length + 1);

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
