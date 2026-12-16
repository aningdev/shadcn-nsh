import { open, test } from "nsh/test";

async function tabTo(app: Awaited<ReturnType<typeof open>>, times: number) {
  for (let i = 0; i < times; i++) await app.keyboard.press("tab");
}

test("a controlled DialogTrigger gets focus back on Escape and reopens with Enter", async () => {
  const app = await open("./dialog-focus-return.fixture.tsx", { platform: "macos" });
  await tabTo(app, 1);
  await app.keyboard.press("enter");
  await app.waitFor("text:Controlled body");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Controlled body"));
  await app.keyboard.press("enter");
  await app.waitFor("text:Controlled body");
});

test("an uncontrolled DialogTrigger gets focus back on Escape and reopens with Enter", async () => {
  const app = await open("./dialog-focus-return.fixture.tsx", { platform: "macos" });
  await tabTo(app, 2);
  await app.keyboard.press("enter");
  await app.waitFor("text:Uncontrolled body");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Uncontrolled body"));
  await app.keyboard.press("enter");
  await app.waitFor("text:Uncontrolled body");
});

test("an icon DialogTrigger gets focus back on Escape and reopens with Enter", async () => {
  const app = await open("./dialog-focus-return.fixture.tsx", { platform: "macos" });
  await tabTo(app, 3);
  await app.keyboard.press("enter");
  await app.waitFor("text:Icon body");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Icon body"));
  await app.keyboard.press("enter");
  await app.waitFor("text:Icon body");
});

test("an element-child DialogTrigger gets focus back on Escape and reopens with Enter", async () => {
  const app = await open("./dialog-focus-return.fixture.tsx", { platform: "macos" });
  await tabTo(app, 4);
  await app.keyboard.press("enter");
  await app.waitFor("text:Element body");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Element body"));
  await app.keyboard.press("enter");
  await app.waitFor("text:Element body");
});

test("a SheetTrigger gets focus back on Escape and reopens with Enter", async () => {
  const app = await open("./dialog-focus-return.fixture.tsx", { platform: "macos" });
  await tabTo(app, 5);
  await app.keyboard.press("enter");
  await app.waitFor("text:Sheet body");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Sheet body"));
  await app.keyboard.press("enter");
  await app.waitFor("text:Sheet body");
});

test("a PopoverTrigger gets focus back on Escape and reopens with Enter", async () => {
  const app = await open("./dialog-focus-return.fixture.tsx", { platform: "macos" });
  await tabTo(app, 6);
  await app.keyboard.press("enter");
  await app.waitFor("text:Popover body");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:Popover body"));
  await app.keyboard.press("enter");
  await app.waitFor("text:Popover body");
});
