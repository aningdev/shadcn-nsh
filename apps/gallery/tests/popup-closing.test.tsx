import { expect, open, test } from "nsh/test";

const start = async (kind: string, steps: string) => {
  const app = await open("./popup-closing.fixture.tsx", {
    platform: "macos",
    width: 900,
    height: 800,
    clock: {},
  });
  await app.press(`text:${kind}`);
  await app.press(`text:${steps}`);
  await app.clock!.runFor(600);
  expect(app.texts()).toContain("user Ann");
  return app;
};

/** The popups, and whether a headless run draws them on their way out. */
const popups = [
  ["popover", true],
  ["hover-card", true],
  ["dialog", true],
  ["two in a dialog", true],
  ["menu", false],
  ["context-menu", false],
  ["sheet", false],
  ["two in a sheet", false],
  ["parts in a dialog", true],
  ["parts in a sheet", false],
] as const;

for (const [kind, leaves] of popups) {
  test(`${kind}: a child follows its signal, and stays as it was while the popup closes`, async () => {
    const app = await start(kind, "Ann, Bob, none");
    await app.clock!.runFor(600);
    expect(app.texts()).toContain("user Bob");
    expect(app.texts()).toContain("made 2 gone 1");

    // On its way out, with no user to show.
    await app.clock!.runFor(820);
    expect(app.texts().includes("user Bob")).toBe(leaves);
    if (kind === "parts in a dialog") {
      expect(app.texts()).toContain("Head");
      expect(app.texts()).toContain("Foot");
    }
    await app.clock!.runFor(1000);
    expect(app.texts()).not.toContain("user Bob");
    expect(app.texts()).toContain("made 2 gone 2");

    // And opened again.
    await app.press("text:Ann");
    await app.clock!.runFor(600);
    expect(app.texts()).toContain("user Ann");
    if (kind.startsWith("parts")) {
      expect(app.texts().filter((text) => text === "Head" || text === "Foot").length).toBe(2);
    }
  });

  test(`${kind}: opened again on its way out, it shows what there is now`, async () => {
    const app = await start(kind, "Ann, none, Cid");
    await app.clock!.runFor(1200);
    expect(app.texts()).toContain("user Cid");
    expect(app.texts()).not.toContain("user Ann");
  });

  // Escape does not close a hover card.
  if (kind !== "hover-card")
    test(`${kind}: the app clears what a child reads as the user closes it`, async () => {
      const app = await start(kind, "Ann");
      await app.keyboard.press("escape");
      await app.clock!.runFor(1000);
      expect(app.texts()).not.toContain("user Ann");
      expect(app.texts()).toContain("made 1 gone 1");
    });
}
