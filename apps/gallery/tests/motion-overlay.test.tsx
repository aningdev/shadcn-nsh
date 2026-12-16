import { expect, open, test } from "nsh/test";

// The exit is one timing role faster than the enter (`exitSpec`), so a closing surface stays
// mounted through that shorter duration and is gone right after it.
type ThemeCase = {
  theme: string | null;
  dialogEnter: number;
  dialogExit: number;
  popoverEnter: number;
  popoverExit: number;
};

const themes: ThemeCase[] = [
  // The default (nsh-gallery) theme: CSS transitions at base/fast, no spring.
  { theme: null, dialogEnter: 240, dialogExit: 180, popoverEnter: 180, popoverExit: 120 },
  { theme: "Apple", dialogEnter: 240, dialogExit: 180, popoverEnter: 180, popoverExit: 120 },
  { theme: "Material", dialogEnter: 400, dialogExit: 250, popoverEnter: 150, popoverExit: 100 },
  { theme: "WinUI", dialogEnter: 250, dialogExit: 167, popoverEnter: 167, popoverExit: 83 },
];

const opacity = (app: Awaited<ReturnType<typeof open>>, id: string) =>
  app.viewStyle(`id:${id}`)?.effectiveOpacity;

for (const theme of themes) {
  test(`${theme.theme ?? "default"}: Dialog and Popover start at 0, settle at 1, and leave on the shorter exit timing`, async () => {
    const app = await open("./motion-overlay.fixture.tsx", {
      clock: {},
      platform: "macos",
    });
    if (theme.theme) await app.press(`text:${theme.theme}`);
    app.clock!.pause();

    // Dialog: the starting frame is the preset's opacity 0; after a frame the open target is 1.
    await app.press("text:Open Dialog");
    expect(app.shows("id:motion-dialog-inner")).toBe(true);
    expect(opacity(app, "motion-dialog-inner")).toBe(0);
    await app.clock!.runFor(32);
    expect(opacity(app, "motion-dialog-inner")).toBe(1);
    // Closing holds the card mounted with the ending look, then unmounts on the exit duration.
    await app.press("text:Close Dialog");
    expect(opacity(app, "motion-dialog-inner")).toBe(0);
    await app.clock!.runFor(theme.dialogExit - 1);
    expect(app.shows("id:motion-dialog-inner")).toBe(true);
    await app.clock!.runFor(2);
    expect(app.shows("id:motion-dialog-inner")).toBe(false);

    // Popover: the same entrance/exit contract on the popover preset (fast / instant on exit).
    await app.press("text:Open Popover");
    expect(app.shows("id:motion-popover-inner")).toBe(true);
    expect(opacity(app, "motion-popover-inner")).toBe(0);
    await app.clock!.runFor(32);
    expect(opacity(app, "motion-popover-inner")).toBe(1);
    await app.press("text:Open Popover");
    expect(opacity(app, "motion-popover-inner")).toBe(0);
    await app.clock!.runFor(theme.popoverExit - 1);
    expect(app.shows("id:motion-popover-inner")).toBe(true);
    await app.clock!.runFor(2);
    expect(app.shows("id:motion-popover-inner")).toBe(false);
  });
}

test("closing mid-entrance keeps the card mounted and reverses through its exit instead of snapping", async () => {
  const app = await open("./motion-overlay.fixture.tsx", {
    clock: {},
    platform: "macos",
  });
  app.clock!.pause();
  await app.press("text:Open Dialog");
  // Start the entrance: the first frame is at the starting look.
  expect(opacity(app, "motion-dialog-inner")).toBe(0);
  await app.clock!.runFor(17);
  // Interrupt it: the card stays mounted on the ending look (opacity 0) for the whole exit, then goes.
  await app.press("text:Close Dialog");
  expect(app.shows("id:motion-dialog-inner")).toBe(true);
  expect(opacity(app, "motion-dialog-inner")).toBe(0);
  await app.clock!.runFor(179);
  expect(app.shows("id:motion-dialog-inner")).toBe(true);
  await app.clock!.runFor(2);
  expect(app.shows("id:motion-dialog-inner")).toBe(false);

  // Popover entered and closed mid-way likewise stays through its exit.
  await app.press("text:Open Popover");
  expect(opacity(app, "motion-popover-inner")).toBe(0);
  await app.clock!.runFor(17);
  await app.press("text:Open Popover");
  expect(app.shows("id:motion-popover-inner")).toBe(true);
  await app.clock!.runFor(119);
  expect(app.shows("id:motion-popover-inner")).toBe(true);
  await app.clock!.runFor(2);
  expect(app.shows("id:motion-popover-inner")).toBe(false);
});

test("reduced motion opens and closes both surfaces at once, with no starting or ending look", async () => {
  const app = await open("./motion-overlay.fixture.tsx", {
    clock: {},
    platform: "macos",
    reducedMotion: true,
  });
  app.clock!.pause();
  await app.press("text:Open Dialog");
  expect(app.shows("id:motion-dialog-inner")).toBe(true);
  expect(opacity(app, "motion-dialog-inner")).toBe(1);
  await app.press("text:Close Dialog");
  expect(app.shows("id:motion-dialog-inner")).toBe(false);

  await app.press("text:Open Popover");
  expect(app.shows("id:motion-popover-inner")).toBe(true);
  expect(opacity(app, "motion-popover-inner")).toBe(1);
  await app.press("text:Open Popover");
  expect(app.shows("id:motion-popover-inner")).toBe(false);
});
