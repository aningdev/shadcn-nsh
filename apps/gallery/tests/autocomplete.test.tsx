import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos" as const };

test("Autocomplete: renders on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./autocomplete.fixture.tsx", { platform });
    expect(app.accessibility("id:auto-input")).toBeDefined();
  }
});

test("Autocomplete: typing shows ranked matches; choosing fills the text; free text is kept", async () => {
  const app = await open("./autocomplete.fixture.tsx", desktop);
  await app.type("id:auto-input", "ap");
  await app.waitUntil(() => app.shows("text:Apple"));
  expect(app.shows("text:Apricot")).toBe(true);
  expect(app.shows("text:Banana")).toBe(false);
  expect(app.shows("text:Café")).toBe(false);
  // Diacritics are ignored.
  await app.clear("id:auto-input");
  await app.type("id:auto-input", "cafe");
  await app.waitUntil(() => app.shows("text:Café"));

  await app.clear("id:auto-input");
  await app.type("id:auto-input", "ap");
  await app.waitUntil(() => app.shows("text:Apple"));
  await app.press("text:Apricot");
  await app.waitUntil(() => app.texts().includes("chosen=Apricot"));
  expect(app.texts()).toContain("value=Apricot");
  expect(app.value("id:auto-input")).toBe("Apricot");
  expect(app.shows("text:Apple")).toBe(false);

  // Free text is the value too; no match shows the empty state as a live status.
  await app.clear("id:auto-input");
  await app.type("id:auto-input", "zzz");
  await app.waitUntil(() => app.texts().includes("value=zzz"));
  await app.waitFor("text:No fruit matches");
  expect(app.accessibility("id:auto-empty")?.role).toBe("alert");
  // Closing the list keeps the text.
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("text:No fruit matches"));
  expect(app.value("id:auto-input")).toBe("zzz");
  expect(app.texts()).toContain("value=zzz");
});

test("Autocomplete: keyboard choosing fills the text", async () => {
  const app = await open("./autocomplete.fixture.tsx", desktop);
  await app.type("id:auto-input", "ban");
  await app.waitUntil(() => app.shows("text:Banana"));
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.texts().includes("chosen=Banana"));
  expect(app.value("id:auto-input")).toBe("Banana");
});

test("Autocomplete: an async source announces loading, empty and error, and fills on choice", async () => {
  const app = await open("./autocomplete.fixture.tsx", desktop);
  await app.type("id:async-input", "apple");
  await app.waitFor("text:Loading suggestions");
  expect(app.accessibility("id:async-status")?.role).toBe("alert");
  await app.waitFor("text:Async Apple");
  await app.press("text:Async Apple");
  await app.waitUntil(() => app.texts().includes("async=Async Apple"));
  expect(app.value("id:async-input")).toBe("Async Apple");

  await app.clear("id:async-input");
  await app.type("id:async-input", "none");
  await app.waitFor("text:No results");

  await app.clear("id:async-input");
  await app.type("id:async-input", "bad");
  await app.waitFor("text:Suggestions failed");
  expect(app.accessibility("id:async-status")?.role).toBe("alert");
});

test("Autocomplete: a stale async response is ignored", async () => {
  const app = await open("./autocomplete.fixture.tsx", desktop);
  await app.type("id:async-input", "a");
  await app.waitUntil(() => app.texts().includes("calls=a,"));
  // Let the debounce fire the slow request for "a", then move on to "ab".
  await new Promise((resolve) => setTimeout(resolve, 40));
  await app.clear("id:async-input");
  await app.type("id:async-input", "ab");
  await app.waitFor("text:Fresh AB");
  await new Promise((resolve) => setTimeout(resolve, 260));
  expect(app.shows("text:Stale A")).toBe(false);
  expect(app.shows("text:Fresh AB")).toBe(true);
});
