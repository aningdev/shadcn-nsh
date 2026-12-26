import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const open = () => openGallery("./toolbar-menus.fixture.tsx", { width: 600 });

test("a toolbar's open menu hands over to the one the pointer moves to", async () => {
  const app = await open();
  await app.press("id:File");
  await app.waitFor("text:File row");
  await app.hover("id:Admin");
  await app.waitFor("text:Admin row");
  expect(app.shows("text:File row")).toBe(false);
});

test("a toolbar's open menu stays as the pointer moves to one in a disabled group", async () => {
  const app = await open();
  await app.press("text:Disable");
  await app.press("id:File");
  await app.waitFor("text:File row");
  await app.hover("id:Admin");
  await app.wait(50);
  expect(app.shows("text:File row")).toBe(true);
  expect(app.shows("text:Admin row")).toBe(false);
});
