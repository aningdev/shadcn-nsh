import { expect, open, test } from "nsh/test";

import { has } from "./kit";

test("a toggle, a checkbox and a radio take a press and report it", async () => {
  const app = await open("./choice.fixture.tsx");
  expect(has(app.texts(), "pressed=false")).toBe(true);
  await app.press("text:Bold");
  await app.press("text:Agree");
  await app.press("text:Option B");
  await app.waitUntil(() => has(app.texts(), "pressed=true"));
  expect(has(app.texts(), "pressed=true")).toBe(true);
  expect(has(app.texts(), "checked=true")).toBe(true);
  expect(has(app.texts(), "option=b")).toBe(true);
});

test("a switch and a toggle in a group take a press and report it", async () => {
  const app = await open("./choice.fixture.tsx");
  await app.press("text:Wi-Fi");
  await app.press("text:Left");
  await app.waitUntil(() => has(app.texts(), "wifi=true"));
  expect(has(app.texts(), "wifi=true")).toBe(true);
  expect(has(app.texts(), "left=true")).toBe(true);
});

test("a group keeps the radio it is given and reports the one pressed", async () => {
  const app = await open("./choice.fixture.tsx");
  expect(app.accessibility("id:radio-a")?.checked).toBe("true");
  expect(app.accessibility("id:radio-b")?.checked).toBe("false");
  await app.press("text:Option B");
  await app.waitUntil(() => has(app.texts(), "option=b"));
  expect(app.accessibility("id:radio-b")?.checked).toBe("true");
  expect(app.accessibility("id:radio-a")?.checked).toBe("false");
});

test("an uncontrolled checkbox keeps the value it was flipped to", async () => {
  const app = await open("./choice.fixture.tsx");
  expect(has(app.texts(), "own=init")).toBe(true);
  await app.press("id:uncontrolled");
  await app.waitUntil(() => has(app.texts(), "own=true"));
  expect(app.accessibility("id:uncontrolled")?.checked).toBe("true");
  await app.press("id:uncontrolled");
  await app.waitUntil(() => has(app.texts(), "own=false"));
  expect(app.accessibility("id:uncontrolled")?.checked).toBe("false");
});

test("a toggle follows a value changed after mount (its label turns from muted to text)", async () => {
  const app = await open("./choice.fixture.tsx");
  const before = app.spanStyle("text:Bold").color;
  await app.press("text:Press it");
  await app.waitUntil(() => app.spanStyle("text:Bold").color !== before);
  expect(app.spanStyle("text:Bold").color).not.toBe(before);
});

test("a checkbox checked after mount reports checked", async () => {
  const app = await open("./choice.fixture.tsx");
  expect(has(app.texts(), "checked=false")).toBe(true);
  await app.press("text:Check it");
  await app.waitUntil(() => has(app.texts(), "checked=true"));
  expect(has(app.texts(), "checked=true")).toBe(true);
});

test("radio label follows a string/element switch", async () => {
  const app = await open("./radio-group-kind.fixture.tsx", { platform: "macos" });
  expect(app.shows("text:String radio")).toBe(true);
  expect(app.accessibility("id:kind-radio")?.name).toBe("String radio");
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Element radio"));
  expect(app.shows("text:String radio")).toBe(false);
  expect(app.accessibility("id:kind-radio")?.name).toBe("Element radio");
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:String radio"));
  expect(app.shows("text:Element radio")).toBe(false);
  expect(app.accessibility("id:kind-radio")?.name).toBe("String radio");
});
