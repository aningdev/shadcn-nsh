import { expect, open, test } from "nsh/test";

const read = (texts: string[], key: string) =>
  texts.find((t) => t.startsWith(`${key}:`))?.slice(key.length + 1);

test("a frame's class corner reaches the shader and its style still wins", async () => {
  const app = await open("./lib-live.fixture.tsx");
  await app.press("text:Apple");
  await app.waitUntil(() => read(app.texts(), "corners") !== "none");
  const corners = read(app.texts(), "corners");
  expect(corners).not.toBe("none");
  expect(corners).toBe(read(app.texts(), "expected"));
});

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

test("AsText does not rebuild an element child when only its text class changes", async () => {
  const app = await open("./lib-live.fixture.tsx");
  await app.press("text:astext:0");
  await app.waitUntil(() => app.texts().includes("astext:1"));
  expect(app.texts()).toContain("astext:1");
  await app.press("text:Flip class");
  await app.waitUntil(() => app.texts().includes("astext:1"));
  expect(app.texts()).toContain("astext:1");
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
  expect(read(app.texts(), "on")).toBe("false");
  expect(read(app.texts(), "owns")).toBe("false");
  await app.press("text:Apple");
  await app.waitUntil(() => read(app.texts(), "on") === "true");
  expect(read(app.texts(), "on")).toBe("true");
  expect(read(app.texts(), "owns")).toBe("true");
});

test("reduced motion gives the press back to the look", async () => {
  const app = await open("./lib-live.fixture.tsx", { reducedMotion: true });
  await app.press("text:Apple");
  await app.waitUntil(() => read(app.texts(), "on") === "false");
  expect(read(app.texts(), "on")).toBe("false");
  // The look keeps its own sink: the stretch owns nothing while motion is reduced.
  expect(read(app.texts(), "owns")).toBe("false");
});

test("a double focus ring states its focus offset once", async () => {
  const app = await open("./lib-live.fixture.tsx");
  const ring = read(app.texts(), "ring") ?? "";
  const offsets = ring.split(" ").filter((part) => part === "focus-visible:outline-offset-[2px]");
  expect(offsets.length).toBe(1);
});
