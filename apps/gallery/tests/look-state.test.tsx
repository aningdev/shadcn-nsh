import { expect, open, test } from "nsh/test";

// A look and the app both write a state variant of the same key: the app's, joined after the
// look's, wins in that state. A state variant beats a plain class of the same key in either
// order, because the resolver applies variant utilities after plain ones.
test("an app's state variant wins over the look's", async () => {
  const app = await open("./look-state.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("look-last")).toBe(fill("app-only"));
  expect(fill("look-last")).not.toBe(fill("plain-only"));
  expect(fill("off")).not.toBe(fill("app-only"));
});

test("a state variant beats a plain class of the same key in either order", async () => {
  const app = await open("./look-state.fixture.tsx", { platform: "macos", reducedMotion: true });
  const fill = (id: string) => app.viewStyle(`id:${id}`)?.backgroundColor;
  expect(fill("plain-first")).toBe(fill("app-only"));
  expect(fill("variant-first")).toBe(fill("app-only"));
  expect(fill("plain-only")).not.toBe(fill("app-only"));
});
