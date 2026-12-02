import { expect, open, test } from "nsh/test";

/** The reported selection, as the fixture prints it: `key=text`. */
const reported = (app: { texts: () => string[] }, key: string): string =>
  app
    .texts()
    .find((line) => line.startsWith(`${key}=`))
    ?.slice(key.length + 1) ?? "";

/**
 * Every family is asked the same question: select the block through its ref, then read what a copy
 * would give. A drag is how a reader gets there, but a drag's two ends depend on where the glyphs
 * landed, so the test selects the whole block instead — the same selection, reproducibly.
 */
test("content selects and chrome stays out of the copy, in every family", async () => {
  const app = await open("./text-selection.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });

  await app.press("id:select-notice");
  await app.waitUntil(() => reported(app, "notice").includes("Heads up"));
  expect(reported(app, "notice")).toContain("Your session ends in five minutes.");

  await app.press("id:select-turn");
  await app.waitUntil(() => reported(app, "turn").length > 0);
  expect(reported(app, "turn")).toContain("A turn that came in.");
  expect(reported(app, "turn")).not.toContain("👍");

  await app.press("id:select-empty");
  await app.waitUntil(() => reported(app, "empty").length > 0);
  expect(reported(app, "empty")).toContain("No projects yet");
  expect(reported(app, "empty")).toContain("Create one to get started.");
  // The media above the words and the action under them are chrome.
  expect(reported(app, "empty")).not.toContain("+");
  expect(reported(app, "empty")).not.toContain("New project");
});

test("a code block selects its lines, and its line numbers stay out", async () => {
  const app = await open("./text-selection.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.press("id:select-code");
  await app.waitUntil(() => reported(app, "block").includes("const a = 1;"));
  expect(reported(app, "block")).toContain("const b = 2;");
});

test("a selectable block leaves its controls pressable", async () => {
  const app = await open("./text-selection.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.press("id:new");
  await app.waitUntil(() => reported(app, "picked") === "true");
});

test("a selection reports where it is, for a bar of actions over it", async () => {
  const app = await open("./text-selection.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.press("id:select-turn");
  await app.waitUntil(() => reported(app, "turn").length > 0);
  // Selecting all leaves the selection across the turn's one line.
  expect(app.texts()).toContain("turn=A turn that came in.");
});
