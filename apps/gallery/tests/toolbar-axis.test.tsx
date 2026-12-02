import { open, test } from "nsh/test";

test("a bar the app turns is a new bar: its arrows follow the axis it takes", async () => {
  const app = await open("./toolbar-axis.fixture.tsx", { platform: "macos" });
  await app.keyboard.press("tab");
  await app.keyboard.press("right");
  await app.keyboard.press("space");
  await app.waitFor("first 0 second 1");
  // nsh/base fixes the axis when it makes the bar, so the turn takes a bar built for the column.
  await app.keyboard.press("mod+t");
  await app.waitFor("axis vertical");
  await app.keyboard.press("tab");
  await app.keyboard.press("down");
  await app.keyboard.press("space");
  await app.waitFor("first 0 second 2");
  // Up and Down are the arrows of a column; Right does nothing in it.
  await app.keyboard.press("up");
  await app.keyboard.press("right");
  await app.keyboard.press("space");
  await app.waitFor("first 1 second 2");
});
