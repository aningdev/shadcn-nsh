import { expect, open, test } from "nsh/test";

test("a RichEditor merges the app's node classes into the look's, name by name", async () => {
  const app = await open("./rich-editor.fixture.tsx", { platform: "macos", reducedMotion: true });
  expect(app.shows("label:Document")).toBe(true);
  // `text-xl` (20): the app's paragraph class, applied after the look's `leading-relaxed`.
  expect(app.spanStyle("text:A plain paragraph.").fontSize).toBe(20);
  // The look's other nodes survive the app naming one: `text-2xl font-semibold` on a level-2 heading.
  const heading = app.spanStyle("text:A heading");
  expect(heading.fontSize).toBe(24);
  expect(heading.fontWeight).toBe(600);
});

const find = (texts: string[], prefix: string) =>
  texts.find((line) => line.startsWith(prefix))?.slice(prefix.length) ?? "";

test("typing in a RichEditor writes the session's document", async () => {
  const app = await open("./rich-editor-edit.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  expect(find(app.texts(), "md=")).toContain("Plain");
  await app.type("label:Document", "Z");
  await app.waitUntil(() => find(app.texts(), "md=").includes("Z"));
  expect(find(app.texts(), "md=")).toContain("Z");
});

test("a toggle runs a command on the session, and reads the caret's block back", async () => {
  const app = await open("./rich-editor-edit.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.type("label:Document", "Z");
  expect(app.texts()).toContain("h2=false");
  await app.press("text:Heading");
  await app.waitUntil(() => app.texts().includes("h2=true"));
  expect(find(app.texts(), "md=")).toContain("## ");
  await app.press("text:Heading");
  await app.waitUntil(() => app.texts().includes("h2=false"));
  expect(find(app.texts(), "md=")).not.toContain("## ");
});

test("a command over the whole selection marks the document", async () => {
  const app = await open("./rich-editor-edit.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.press("text:Bold all");
  await app.waitUntil(() => find(app.texts(), "md=").includes("**"));
  expect(find(app.texts(), "md=")).toContain("**Plain**");
});

test("a read-only RichEditor shows the document and takes no edit", async () => {
  const app = await open("./rich-editor-readonly.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  expect(app.shows("label:Locked document")).toBe(true);
  expect(find(app.texts(), "md=")).toContain("Plain");
  // The document is base's `editable: false`, which `enabled` reads: since 0.9 `type` refuses an
  // input with nothing to edit instead of typing into it and dropping the keys.
  expect(app.enabled("label:Locked document")).toBe(false);
  expect(find(app.texts(), "md=")).toContain("Plain");
});
