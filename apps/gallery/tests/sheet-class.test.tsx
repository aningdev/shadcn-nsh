import { expect, open, test } from "nsh/test";

// A sheet's panel takes an app's class: a text class on `SheetContent`'s `class` is the panel's ink
// and reaches the text the body holds.
const openApp = () => open("./sheet-class.fixture.tsx", { platform: "macos", reducedMotion: true });

test("a text class on SheetContent is the panel's ink and reaches the body's text", async () => {
  const app = await openApp();
  const ink = (text: string) => app.spanStyle(`text:${text}`).color;
  expect(ink("Panel class text")).toBe(ink("Reference ink"));
  expect(ink("Plain text")).not.toBe(ink("Reference ink"));
});
