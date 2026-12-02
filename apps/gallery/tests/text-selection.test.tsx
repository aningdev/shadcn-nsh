import { expect, open, test } from "nsh/test";
import type { App } from "nsh/test";

/**
 * A window tall enough for the whole fixture: every block is laid out at once, so each can be
 * selected whole. At a phone's height the blocks below the fold are not laid out, and a press on
 * their select button does nothing.
 */
const openFixture = () =>
  open("./text-selection.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
    width: 720,
    height: 1600,
  });

/** The reported selection, as the fixture prints it: `key=text`. */
const reported = (app: App, key: string): string =>
  app
    .texts()
    .find((line) => line.startsWith(`${key}=`))
    ?.slice(key.length + 1) ?? "";

/**
 * Every family is asked the same question: select the block whole, then read what a copy would
 * give. A drag is how a reader gets there, but where a drag's two ends land depends on the glyphs,
 * so the test selects all of it instead — the same selection, reproducibly.
 */
test("content selects and chrome stays out of the copy, in every family", async () => {
  const app = await openFixture();

  await app.press("id:select-notice");
  await app.waitUntil(() => reported(app, "notice").includes("Heads up"));
  expect(reported(app, "notice")).toContain("Your session ends in five minutes.");

  await app.press("id:select-turn");
  await app.waitUntil(() => reported(app, "turn").includes("A turn that came in."));
  expect(reported(app, "turn")).not.toContain("👍");

  await app.press("id:select-empty");
  await app.waitUntil(() => reported(app, "empty").includes("No projects yet"));
  expect(reported(app, "empty")).toContain("Create one to get started.");
  // The media above the words and the action under them are chrome.
  expect(reported(app, "empty")).not.toContain("+");
  expect(reported(app, "empty")).not.toContain("New project");

  await app.press("id:select-card");
  await app.waitUntil(() => reported(app, "plan").includes("Team plan"));
  expect(reported(app, "plan")).toContain("Everything in Pro, for the whole team.");
  // The body and the footer are the app's content, outside the header's selection.
  expect(reported(app, "plan")).not.toContain("12 seats, unlimited projects.");
  expect(reported(app, "plan")).not.toContain("Change");
  expect(reported(app, "plan")).not.toContain("Renews May 12.");

  await app.press("id:select-code");
  await app.waitUntil(() => reported(app, "block").includes("const a = 1;"));
  expect(reported(app, "block")).toContain("const b = 2;");
});

test("a selectable block leaves its controls pressable", async () => {
  const app = await openFixture();
  await app.press("id:new");
  await app.waitUntil(() => reported(app, "picked") === "true");
});
