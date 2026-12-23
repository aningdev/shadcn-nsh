import { expect, open, test } from "nsh/test";

import { find } from "./kit";

test("a Select opens from the keyboard, skips a disabled item, and picks the next", async () => {
  const app = await open("./popup-list.fixture.tsx", { platform: "macos" });
  await app.keyboard.press("tab");
  await app.keyboard.press("down");
  await app.waitFor("text:Banana");
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.texts().includes("value=cherry"));
  expect(app.texts()).toContain("value=cherry");
});

test("a Combobox picks one value, and a multiple Combobox keeps several", async () => {
  const app = await open("./popup-list.fixture.tsx");
  await app.press("id:framework");
  await app.waitFor("text:React");
  await app.press("text:React");
  await app.waitUntil(() => app.texts().includes("combo=react"));
  expect(app.texts()).toContain("combo=react");
  await app.press("id:tags");
  await app.waitFor("text:Blue");
  await app.press("text:Blue");
  await app.press("text:Red");
  const tags = app.texts().find((line) => line.startsWith("tags=")) ?? "";
  expect(tags).toContain("red");
  expect(tags).toContain("blue");
});

test("a ComboboxChip inside the root draws, and a narrow Select opens", async () => {
  const app = await open("./popup-list.fixture.tsx", { platform: "macos" });
  expect(app.texts()).toContain("Side");
  await app.press("label:Narrow fruit");
  await app.waitFor("text:Narrow apple");
});

test("a Combobox draws its values as chips, and a chip's remove drops its value", async () => {
  const app = await open("./popup-list.fixture.tsx");
  // The chip shows the item's title, not its value.
  expect(app.texts()).toContain("Red");
  await app.press("label:Remove Red");
  await app.waitUntil(() => find(app.texts(), "chips=") === "");
  expect(find(app.texts(), "chips=")).toBe("");
  expect(app.texts()).not.toContain("Red");
  // A disabled Combobox dims its chips and their remove button takes no press.
  expect(app.texts()).toContain("Blue");
  await expect(app.press("label:Remove Blue")).rejects.toThrow();
  expect(find(app.texts(), "chips=")).toBe("");
  // The same remove drops a default value from an uncontrolled Combobox.
  expect(app.texts()).toContain("Green");
  await app.press("label:Remove Green");
  await app.waitUntil(() => !app.texts().includes("Green"));
  expect(app.texts()).not.toContain("Green");
});

test("a chip's children replace its title and remove button, and ComboboxChipRemove brings the button back", async () => {
  const app = await open("./popup-list.fixture.tsx", { platform: "macos" });
  // The locked chip holds the app's word alone, with the same room at both ends.
  expect(app.texts()).toContain("You");
  expect(app.shows("label:Remove Ada")).toBe(false);
  const locked = app.layout("id:chip-locked")!;
  const word = app.layout("text:You")!;
  const start = word.x - locked.x;
  const end = locked.x + locked.width - (word.x + word.width);
  expect(Math.abs(start - end)).toBeLessThan(1);
  // The button stands at the chip's end, and is named after the item, not the chip's own words.
  const free = app.layout("id:chip-free")!;
  const button = app.layout("id:chip-free-remove")!;
  expect(Math.abs(free.x + free.width - (button.x + button.width))).toBeLessThanOrEqual(1);
  await app.press("label:Remove Grace");
  await app.waitUntil(() => !app.texts().includes("Hopper"));
  expect(app.texts()).toContain("You");
});

test("a select and a combobox are compact with a pointer and roomier on a touch screen", async () => {
  const desktop = await open("./popup-list.fixture.tsx", { platform: "macos" });
  const touch = await open("./popup-list.fixture.tsx", { platform: "ios" });
  expect(find(desktop.texts(), "desktop=")).toBe("true");
  expect(find(touch.texts(), "desktop=")).toBe("false");
  // Trigger 28×180, row 30. Touch: the middle control height (40), no min width, row 44.
  expect(find(desktop.texts(), "select-size=")).toBe("28|180|30");
  expect(find(touch.texts(), "select-size=")).toBe("40|0|44");
  expect(desktop.layout("id:fruit")?.height).toBe(28);
  expect(desktop.layout("id:fruit")?.width).toBeGreaterThanOrEqual(180);
  expect(touch.layout("id:fruit")?.height).toBe(40);
  expect(find(desktop.texts(), "combo-size=")).toBe("28|30");
  expect(find(touch.texts(), "combo-size=")).toBe("40|44");
  // The title is resolved after the item registers, not stuck on the placeholder.
  expect(desktop.texts().join("\n").includes("Apple pie")).toBe(true);
});

test("a SelectTrigger takes the test id and the name it is given", async () => {
  const app = await open("./popup-list.fixture.tsx");
  expect(app.count("id:fruit")).toBe(1);
  expect(app.count("label:Fruit")).toBe(1);
});

test("a ComboboxTrigger takes the test id and the name it is given", async () => {
  const app = await open("./popup-list.fixture.tsx");
  expect(app.count("id:framework")).toBe(1);
  expect(app.count("label:Show frameworks")).toBe(1);
});

test("a multiple Combobox with chips keeps input focus and node identity across picks", async () => {
  const app = await open("./popup-list.fixture.tsx", { platform: "macos" });
  expect(app.texts()).toContain("multi=|refs=1|q=");
  await app.type("id:multi-input", "e");
  await app.waitFor("text:Emerald");
  await app.press("text:Emerald");
  await app.press("text:Amber");
  await app.waitUntil(() => app.texts().includes("multi=emerald+amber|refs=1|q=e"));
  expect(app.texts()).toContain("multi=emerald+amber|refs=1|q=e");
  await app.keyboard.press("r");
  await app.waitUntil(() => app.texts().includes("multi=emerald+amber|refs=1|q=er"));
  expect(app.texts()).toContain("multi=emerald+amber|refs=1|q=er");
});

test("select trigger children follow a string/element switch", async () => {
  const app = await open("./select-kind.fixture.tsx", { platform: "macos" });
  expect(app.texts()).toContain("String select");
  await app.press("text:Swap");
  await app.waitUntil(() => app.texts().includes("Element select"));
  expect(app.texts()).not.toContain("String select");
  await app.press("text:Swap");
  await app.waitUntil(() => app.texts().includes("String select"));
  expect(app.texts()).not.toContain("Element select");
});

test("a Combobox matches an item's keywords", async () => {
  const app = await open("./popup-list.fixture.tsx");
  await app.press("id:framework");
  await app.waitFor("text:React");
  await app.type("label:Framework", "frontend");
  await app.waitUntil(() => app.shows("text:React") && !app.shows("text:Vue"));
  expect(app.shows("text:Vue")).toBe(false);
});
