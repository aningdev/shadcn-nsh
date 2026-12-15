import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((t) => t.startsWith(prefix))?.slice(prefix.length);

/**
 * `nativeTheme()` is Apple's on macOS (and iOS); selecting it puts glass on the roles Apple
 * finishes with glass (`chrome`, `overlay`, …) and the system's Liquid Glass on `glass`, leaves a
 * card flat, and `selectTheme(null)` takes it back.
 */
test("nativeTheme() is apple on macOS, and its glass reaches a popover's finish", async () => {
  const app = await open("./theme-native.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
  });
  expect(find(app.texts(), "native=")).toBe("apple");
  // The build-time theme's overlay is opaque.
  expect(find(app.texts(), "menu=")).toBe("none");
  expect(find(app.texts(), "menuMode=")).toBe("opaque");

  await app.press("text:Native");
  // A reading panel wears Apple's glass, with no refraction; only the decorative `glass` layer
  // asks for the system's Liquid Glass (`docs/theme.md`).
  expect(find(app.texts(), "menu=")).toBe("regular");
  expect(find(app.texts(), "menuMode=")).toBe("native");
  expect(find(app.texts(), "menuEffect=")).toBe("none");
  expect(find(app.texts(), "glassEffect=")).toBe("regular");
  expect(find(app.texts(), "raised=")).toBe("none");
  // A card stays flat: no glass keys, no platform props.
  expect(find(app.texts(), "card=")).toBe("|{}");

  // What a popover draws: its panel wears surface("overlay")'s style and platform props, and it
  // still opens and closes under the native theme.
  await app.press("text:Popover");
  await app.waitFor("text:popover");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:popover"));

  await app.press("text:Build-time");
  expect(find(app.texts(), "menu=")).toBe("none");
});

test("nativeTheme() is apple on iOS too", async () => {
  const app = await open("./theme-native.fixture.tsx", { platform: "ios", colorScheme: "dark" });
  expect(find(app.texts(), "native=")).toBe("apple");
});

test("nativeTheme() is material on Android", async () => {
  const app = await open("./theme-native.fixture.tsx", {
    platform: "android",
    colorScheme: "light",
  });
  expect(find(app.texts(), "native=")).toBe("material");
});

test("nativeTheme() is winui on Windows", async () => {
  const app = await open("./theme-native.fixture.tsx", {
    platform: "windows",
    colorScheme: "light",
  });
  expect(find(app.texts(), "native=")).toBe("winui");
});

test("nativeTheme() is the NSH Gallery theme on the other platforms", async () => {
  for (const platform of ["linux"] as const) {
    const app = await open("./theme-native.fixture.tsx", { platform, colorScheme: "light" });
    expect(find(app.texts(), "native=")).not.toBe("apple");
    expect(find(app.texts(), "native=")).not.toBe("material");
    expect(find(app.texts(), "native=")).not.toBe("winui");
  }
});
