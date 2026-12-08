import { expect, open, test } from "nsh/test";

// A sheet's body takes an app's class: `bodyClass` restyles the body's text, and a text class on
// `popupClass` is the panel's ink and reaches the text the body holds.
const openApp = () => open("./sheet-class.fixture.tsx", { platform: "macos", reducedMotion: true });
const ink = (app: Awaited<ReturnType<typeof openApp>>, text: string) =>
  app.spanStyle(`text:${text}`).color;

test("an app's bodyClass restyles a sheet's body text", async () => {
  const app = await openApp();
  expect(ink(app, "Body class text")).toBe(ink(app, "Reference ink"));
  expect(ink(app, "Plain text")).not.toBe(ink(app, "Reference ink"));
});

test("a text class on popupClass is the panel's ink", async () => {
  const app = await openApp();
  expect(ink(app, "Popup class text")).toBe(ink(app, "Reference ink"));
});
