import { open, test } from "nsh/test";

/** A desktop: a tooltip shows after the pointer rests on the button, and never takes the pointer. */
const desktop = { platform: "macos" as const, clock: {} };

test("an IconButton reads its own name under the pointer", async () => {
  const app = await open("./icon-button-tooltip.fixture.tsx", desktop);
  await app.hover("role:button[Close]");
  await app.waitFor("text:Close");
});

test("a tooltip the app gives replaces the name", async () => {
  const app = await open("./icon-button-tooltip.fixture.tsx", desktop);
  await app.hover("role:button[Add a file]");
  await app.waitFor("text:Add a file to this folder");
});

test("a RoundButton reads its name too", async () => {
  const app = await open("./icon-button-tooltip.fixture.tsx", desktop);
  await app.hover("role:button[Play]");
  await app.waitFor("text:Play");
});

test("an app's Tooltip around the button wins over its name", async () => {
  const app = await open("./icon-button-tooltip.fixture.tsx", desktop);
  await app.hover("role:button[Share]");
  await app.waitFor("text:Share with your team");
  const texts = await app.texts();
  if (texts.includes("Share")) throw new Error(`the button's own name showed too: ${texts.join(", ")}`);
});
