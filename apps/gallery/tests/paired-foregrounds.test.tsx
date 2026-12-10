import { expect, open, test } from "nsh/test";

const PLACES = ["Card ink", "Alert ink", "Cell ink", "Attachment ink"] as const;

const ink = (app: { spanStyle: (target: string) => { color: string } }, what: string) =>
  app.spanStyle(`text:${what}`).color;

test("a card's, an alert's, a cell's and an attachment's content take the card's ink", async () => {
  const app = await open("./paired-foregrounds.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  // A theme switch outlives the app it was made in, so every test starts from the build-time theme.
  await app.press("text:Build-time");
  // The build-time theme pairs every face with the text colour, so nothing stands out yet.
  for (const place of PLACES) expect(ink(app, place)).toBe(ink(app, "Plain ink"));
  await app.press("text:Pairs");
  await app.waitUntil(() => ink(app, "Card ink") === ink(app, "Card pair"));
  for (const place of PLACES) {
    expect(ink(app, place)).toBe(ink(app, "Card pair"));
    expect(ink(app, place)).not.toBe(ink(app, "Plain ink"));
  }
});

test("a popup's rows take the popover's ink", async () => {
  const app = await open("./paired-foregrounds.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  // A theme switch outlives the app it was made in, so every test starts from the build-time theme.
  await app.press("text:Build-time");
  await app.press("text:Pairs");
  await app.waitUntil(() => ink(app, "Card ink") === ink(app, "Card pair"));
  const pair = ink(app, "Popover pair");
  const plain = ink(app, "Plain ink");
  await app.press("text:Open");
  await app.waitFor("text:Menu rest ink");
  // The row the keys land on when a menu opens takes its highlight's ink (the accent, on the
  // gallery); a row no key is on — the second — rests on the popup's.
  await app.waitUntil(() => ink(app, "Menu rest ink") === pair);
  expect(ink(app, "Menu rest ink")).not.toBe(plain);
});

test("a popup row takes the accent's ink only where the pointer's fill is the accent", async () => {
  const app = await open("./paired-foregrounds.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  // A theme switch outlives the app it was made in, so every test starts from the build-time theme.
  await app.press("text:Build-time");
  // `Pairs` washes the pointer with the accent itself, so that row's ink is the accent's own pair.
  await app.press("text:Pairs");
  await app.waitUntil(() => ink(app, "Card ink") === ink(app, "Card pair"));
  const accent = ink(app, "Accent pair");
  const popover = ink(app, "Popover pair");
  await app.press("text:Open");
  await app.waitFor("text:Menu rest ink");
  await app.hover("text:Menu rest ink");
  await app.waitUntil(() => ink(app, "Menu rest ink") === accent);
  await app.keyboard.press("escape");
  // `Wash` puts a primary tint under the pointer, not the accent, so the row keeps the popup's ink.
  await app.press("text:Wash");
  await app.press("text:Open");
  await app.waitFor("text:Menu rest ink");
  await app.hover("text:Menu rest ink");
  await app.waitUntil(() => ink(app, "Menu rest ink") !== accent);
  expect(ink(app, "Menu rest ink")).toBe(popover);
});

test("a destructive button and badge keep the danger ink on their tint, not the solid pair", async () => {
  const app = await open("./paired-foregrounds.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  // Every theme draws a status face as a tint of the tone with the tone's own ink, so the pair a
  // solid fill is picked against (`destructive-foreground`) must not reach it.
  for (const theme of ["Build-time", "Apple"] as const) {
    await app.press(`text:${theme}`);
    await app.waitUntil(() => ink(app, "Card ink") === ink(app, "Card pair"));
    for (const scheme of ["light", "dark"] as const) {
      await app.setColorScheme(scheme);
      await app.waitUntil(() => ink(app, "Destructive ink") === ink(app, "Destructive tone"));
      expect(ink(app, "Badge ink")).toBe(ink(app, "Destructive tone"));
      expect(ink(app, "Destructive ink")).not.toBe(ink(app, "Destructive pair"));
    }
  }
});

test("a page number follows the accent fill the pointer puts under it", async () => {
  const app = await open("./paired-foregrounds.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.press("text:Build-time");
  await app.press("text:Pairs");
  await app.waitUntil(() => ink(app, "Card ink") === ink(app, "Card pair"));
  expect(ink(app, "2")).toBe(ink(app, "Plain ink"));
  await app.hover("text:2");
  await app.waitUntil(() => ink(app, "2") === ink(app, "Accent pair"));
});
