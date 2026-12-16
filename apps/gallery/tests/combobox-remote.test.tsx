import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("a Combobox answers its own query, focuses its input and shows loading", async () => {
  const app = await openGallery("./combobox-remote.fixture.tsx", { width: 420, height: 520 });
  // autoFocus puts the keys in the field's input without pressing it first.
  await app.keyboard.press("z");
  await app.waitUntil(() => app.texts().includes("query=z"));
  expect(app.shows("text:Searching…")).toBe(true);
  expect(app.shows("text:No results")).toBe(false);
  await app.waitUntil(() => !app.shows("text:Searching…"));
  await app.waitFor("text:Zurich");
  expect(app.shows("text:Apple")).toBe(false);

  await app.keyboard.press("z");
  await app.waitUntil(() => app.texts().includes("query=zz"));
  expect(app.shows("text:Searching…")).toBe(true);
  await app.waitFor("text:No results");
  expect(app.shows("text:Searching…")).toBe(false);
  expect(app.shows("text:Zurich")).toBe(false);
});
