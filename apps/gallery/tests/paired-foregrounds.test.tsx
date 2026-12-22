import { expect, test } from "nsh/test";

import { ink, openGallery } from "./kit";

const PLACES = ["Card ink", "Alert ink", "Cell ink", "Attachment ink"] as const;

test("a card's, an alert's, a cell's and an attachment's content take the card's ink", async () => {
  const app = await openGallery("./paired-foregrounds.fixture.tsx");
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
  const app = await openGallery("./paired-foregrounds.fixture.tsx");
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

test("a popup row keeps the popover ink under the neutral list hover", async () => {
  const app = await openGallery("./paired-foregrounds.fixture.tsx");
  // A theme switch outlives the app it was made in, so every test starts from the build-time theme.
  await app.press("text:Build-time");
  await app.press("text:Pairs");
  await app.waitUntil(() => ink(app, "Card ink") === ink(app, "Card pair"));
  const accent = ink(app, "Accent pair");
  const popover = ink(app, "Popover pair");
  const rowFill = () => app.viewStyle("role:menuitem[Menu rest ink]")?.backgroundColor ?? "";
  await app.press("text:Open");
  await app.waitFor("text:Menu rest ink");
  const pairsRest = rowFill();
  await app.hover("text:Menu rest ink");
  await app.waitUntil(() => rowFill() !== pairsRest);
  expect(ink(app, "Menu rest ink")).toBe(popover);
  expect(ink(app, "Menu rest ink")).not.toBe(accent);
  await app.keyboard.press("escape");
  // `Wash` puts a primary tint under the pointer; the row still keeps the popover ink.
  await app.press("text:Wash");
  await app.press("text:Open");
  await app.waitFor("text:Menu rest ink");
  const washRest = rowFill();
  await app.hover("text:Menu rest ink");
  await app.waitUntil(() => rowFill() !== washRest);
  expect(ink(app, "Menu rest ink")).toBe(popover);
  expect(ink(app, "Menu rest ink")).not.toBe(accent);
});

test("a destructive button and badge keep the danger ink on their tint", async () => {
  const app = await openGallery("./paired-foregrounds.fixture.tsx");
  // Every theme draws a status face as a tint of the tone with the tone's own ink.
  for (const theme of ["Build-time", "Apple"] as const) {
    await app.press(`text:${theme}`);
    await app.waitUntil(() => ink(app, "Card ink") === ink(app, "Card pair"));
    for (const scheme of ["light", "dark"] as const) {
      await app.setColorScheme(scheme);
      await app.waitUntil(() => ink(app, "Destructive ink") === ink(app, "Destructive tone"));
      expect(ink(app, "Badge ink")).toBe(ink(app, "Destructive tone"));
    }
  }
});

test("a page number keeps the foreground ink under the neutral list hover", async () => {
  const app = await openGallery("./paired-foregrounds.fixture.tsx");
  await app.press("text:Build-time");
  await app.press("text:Pairs");
  await app.waitUntil(() => ink(app, "Card ink") === ink(app, "Card pair"));
  const plain = ink(app, "Plain ink");
  expect(ink(app, "2")).toBe(plain);
  await app.hover("text:2");
  await app.waitUntil(() => ink(app, "2") === plain);
  expect(ink(app, "2")).not.toBe(ink(app, "Accent pair"));
});
