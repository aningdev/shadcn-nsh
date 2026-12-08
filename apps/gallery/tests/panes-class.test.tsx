import { expect, open, test } from "nsh/test";

// The panes family's parts (a nav page's header, a toast's card, a collapsing header) wear their
// look as classes: the app's `class` comes after ours, so it restyles the part where it is used.
test("an app's class restyles a toast's and a collapsing header's fill", async () => {
  const app = await open("./panes-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.waitFor("id:toast-over");
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  const over = fill("fill-ref");
  expect(over).toBeTruthy();
  expect(fill("toast-over")).toBe(over);
  expect(fill("toast-plain")).not.toBe(over);
  expect(fill("header-over")).toBe(over);
  expect(fill("header")).not.toBe(over);
});

test("an app's ink class restyles a part's text", async () => {
  const app = await open("./panes-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.waitFor("text:Ink header");
  const ink = app.spanStyle("text:Ink reference").color;
  expect(app.spanStyle("text:Ink header").color).toBe(ink);
  expect(app.spanStyle("text:Plain header").color).not.toBe(ink);
  expect(app.spanStyle("text:Ink toast").color).toBe(ink);
  expect(app.spanStyle("text:Plain toast").color).not.toBe(ink);
});

test("a state class of the app's says nothing while the state does not hold", async () => {
  const app = await open("./panes-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.waitFor("id:toast-state");
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("toast-state")).toBe(fill("toast-plain"));
  expect(fill("toast-state")).not.toBe(fill("fill-ref"));
});

test("style still wins over an app's class", async () => {
  const app = await open("./panes-class.fixture.tsx", {
    platform: "macos",
    reducedMotion: true,
  });
  await app.waitFor("id:toast-styled");
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("toast-styled")).toBe(fill("toast-styled-ref"));
  expect(fill("toast-styled")).not.toBe(fill("fill-ref"));
});
