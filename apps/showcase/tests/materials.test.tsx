// Materials: the theme's layers say what this platform draws, the dock layer shows its own
// intensities, and the two small windows open, answer and close.
import { expect, open, test } from "nsh/test";

const wide = { platform: "macos", width: 1024, height: 700, clock: {} } as const;
const phone = { platform: "ios", width: 390, height: 844, clock: {} } as const;

type App = Awaited<ReturnType<typeof open>>;

async function show(app: App) {
  await app.setColorScheme("light");
  await app.press("label:Materials");
  await app.waitFor("text:Small windows");
}

test("Materials: the theme's layers say what this platform draws", async () => {
  const app = await open("../App.tsx", wide);
  await show(app);
  for (const label of ["Dock", "Modal", "Popover", "Toast", "Tooltip"])
    expect(app.texts()).toContain(label);
  expect(app.texts()).toContain("material: glass-regular");
  expect(app.texts()).toContain("draws: system glass regular");
  expect(app.texts()).toContain("draws: opaque fill");
  for (const intensity of ["0", "0.25", "0.5", "0.75", "1"])
    expect(app.texts()).toContain(`Dock · intensity ${intensity}`);
  expect(app.texts()).toContain("Material intensity 0.50");
});

test("Materials: the focus timer runs, pauses and resets in its own window", async () => {
  const app = await open("../App.tsx", wide);
  await show(app);
  await app.press("text:Open focus timer");
  await app.waitUntil(() => app.window("focus-timer").state() !== null);
  await app.waitFor("text:25:00");
  // The window draws its own bar over the material, so its title shows in the content.
  expect(app.texts()).toContain("Focus");
  await app.press("label:Start the timer");
  await app.clock!.runFor(3000);
  await app.waitFor("text:24:57");
  await app.press("label:Pause the timer");
  await app.press("label:Reset the timer");
  await app.waitFor("text:25:00");
  await app.window("focus-timer").pressClose();
  await app.waitFor("text:Open focus timer");
});

test("Materials: a saved note closes its window and shows on the page", async () => {
  const app = await open("../App.tsx", wide);
  await show(app);
  await app.press("text:Open quick note");
  await app.waitUntil(() => app.window("quick-note").state() !== null);
  await app.type("label:Note", "Ship it");
  await app.press("text:Save note");
  await app.waitUntil(() => app.window("quick-note").state() === null);
  await app.waitFor("text:Saved: Ship it");
});

test("Materials: a phone draws the materials and says where the windows run", async () => {
  const app = await open("../App.tsx", phone);
  await show(app);
  expect(app.texts()).toContain("material: glass-regular");
  expect(app.count("text:Open focus timer")).toBe(0);
});
