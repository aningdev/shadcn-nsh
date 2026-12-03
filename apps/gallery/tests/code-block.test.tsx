import { expect, open, test } from "nsh/test";

test("copy writes the value to the clipboard, flips to Copied, and flips back after two seconds", async () => {
  const app = await open("./code-block.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    clock: {},
  });
  expect(app.count("label:Copy")).toBe(1);
  expect(app.shows("label:Copied")).toBe(false);
  await app.press("label:Copy");
  await app.waitFor("label:Copied");
  expect(app.clipboardItem()?.text).toBe("const a = 1;\nconst b = 2;");
  expect(app.shows("label:Copy")).toBe(false);
  await app.waitUntil(() => app.shows("label:Copy"));
  expect(app.shows("label:Copy")).toBe(true);
  expect(app.shows("label:Copied")).toBe(false);
});

test("lines are numbered from startLine, and lines of your own count in the order they are drawn", async () => {
  const app = await open("./code-block.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    clock: {},
  });
  expect(app.shows("text:8")).toBe(true);
  expect(app.shows("text:9")).toBe(true);
  // One trailing newline does not make a third line.
  expect(app.shows("text:10")).toBe(false);
  expect(app.shows("text:1")).toBe(true);
  expect(app.shows("text:2")).toBe(true);
  expect(app.shows("text:second")).toBe(true);
});

test("a language draws read-only highlighted code that grows and numbers from 1", async () => {
  const app = await open("./code-block.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    clock: {},
  });
  const tallEditor = "id:highlighted-tall >> label:Code";
  expect(app.count("label:Code")).toBe(2);
  // A read-only Editor stays selectable, but typing into it changes nothing.
  await app.type(tallEditor, "NO").catch(() => {});
  expect(app.texts()).not.toContain("NO");
  // The Editor has no startLine: the highlighted path numbers from 1, and no trailing line.
  expect(app.shows("text:3")).toBe(true);
  expect(app.shows("text:4")).toBe(false);
  const tall = app.layout("id:highlighted-tall");
  const short = app.layout("id:highlighted-short");
  expect(tall).not.toBeNull();
  expect(short).not.toBeNull();
  if (!tall || !short) return;
  expect(tall.height).toBeGreaterThan(short.height);
});

test("a highlighted block follows a new string child", async () => {
  const app = await open("./code-block.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    clock: {},
  });
  const before = app.layout("id:highlighted-short")?.height ?? 0;
  await app.press("id:grow");
  await app.waitFor("id:highlighted-short");
  expect(app.layout("id:highlighted-short")?.height ?? 0).toBeGreaterThan(before);
});

test("Select All takes the whole block through the content's ref", async () => {
  const app = await open("./code-block.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    clock: {},
  });
  await app.press("id:select-all");
  await app.waitUntil(() =>
    (app.texts().find((line) => line.startsWith("selected=")) ?? "").includes("const a = 1;"),
  );
  const selected = app
    .texts()
    .find((line) => line.startsWith("selected="))
    ?.slice("selected=".length);
  expect(selected).toContain("const a = 1;");
  expect(selected).toContain("const b = 2;");
});
