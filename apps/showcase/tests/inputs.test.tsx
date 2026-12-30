// Every Inputs demo draws and answers: each is opened from the sidebar, its first card's title is
// waited for, and its main interaction is exercised once — so a demo that throws or a control
// that stopped reporting fails here rather than in a screenshot. The
// last two tests open the same demos as a phone does, and in the other appearance and palette.
import { t } from "nsh/i18n";
import { expect, open, test } from "nsh/test";

import { kept } from "./kept";
import { languageOf } from "./language";

/** A desktop window: the navigation column and the chosen demo beside it. */
const wide = { platform: "macos", width: 1024, height: 700, clock: {} } as const;
/** A phone: the index, demos pushed onto its stack. */
// A 320-point phone: the narrowest the demos' pages claim to fit.
const phone = { platform: "ios", width: 320, height: 640, clock: {} } as const;

type App = Awaited<ReturnType<typeof open>>;

/** Every demo of the group with a text only it draws: the navigation-row name and the page's first mark. */
const TOURS: [name: string, marker: string][] = [
  ["Input", "Account"],
  ["NumberInput", "Number input"],
  ["ShortcutInput", "Tab shortcuts"],
  ["OtpInput", "Verify"],
  ["Checkbox", "Filter"],
  ["Radio", "Plans"],
  ["Slider", "Levels"],
  ["Select", "Sort by"],
  ["Combobox", "Topics"],
  ["DatePicker", "Deadline"],
  ["ColorPicker", "Fill"],
  ["EmojiPicker", "Message composer"],
];

/** Opens a demo by its navigation-row entry and waits for `marker`, a text only that demo draws. */
async function show(app: App, name: string, marker: string) {
  await app.press(`label:${name}`);
  await app.waitFor(`text:${marker}`);
}

/** Opens a demo, scrolls to its Sizes card, and checks each value's label appears `each` times. */
async function checkSizes(app: App, name: string, marker: string, each: number) {
  await show(app, name, marker);
  await app.scroll("id:page", 8000);
  await app.waitFor("id:sizes");
  const texts = app.texts();
  for (const size of ["sm", "md", "lg"]) {
    expect(texts.filter((text) => text === size)).toHaveLength(each);
  }
}

test("Input: typing checks the field as it goes", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "Input", "Account");
  await app.type("label:Name", "Ada");
  await app.type("label:E-mail", "ada@");
  await app.waitFor("text:That address needs an @ and a domain");
});

test("NumberInput: a locked quantity takes no steps", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "NumberInput", "Number input");
  await app.press("text:Lock seats");
  await app.waitFor("text:Seats: locked");
  expect(app.texts()).toContain("Unlock seats");
});

test("ShortcutInput: a recorded shortcut fires, and a conflict names the other command", async () => {
  // Without a target, only the simulated Linux sends a focused view its key presses.
  const app = await open("../App.tsx", { ...wide, platform: "linux" });
  await app.setColorScheme("light");
  await show(app, "ShortcutInput", "Tab shortcuts");
  await app.press("label:New tab");
  await app.keyboard.press("mod+j");
  // The keys as the platform writes them: a real Mac shows its own symbols.
  const recorded = () => app.texts().find((text) => text === "Ctrl+J" || text === "⌘J");
  await app.waitUntil(() => recorded() !== undefined);
  const keys = recorded()!;
  await app.keyboard.press("escape");
  await app.keyboard.press("mod+j");
  await app.waitFor("text:Pressed: New tab 1, Close tab 0, Find in page 0");

  await app.press("label:Close tab");
  await app.keyboard.press("mod+j");
  await app.waitFor(`text:${keys} is also New tab`);
  await app.waitFor(`text:${keys} is also Close tab`);
  await app.keyboard.press("backspace");
  await app.waitUntil(() => !app.texts().some((text) => text.includes("is also")));
});

test("ShortcutInput: every size is shown once", async () => {
  const app = await open("../App.tsx", { ...wide, height: 1200 });
  await app.setColorScheme("light");
  await show(app, "ShortcutInput", "Tab shortcuts");
  await app.waitFor("id:sizes");
  const texts = app.texts();
  for (const size of ["sm", "md", "lg"]) {
    expect(texts.filter((text) => text === size)).toHaveLength(1);
  }
});

test("OtpInput: six digits verify the code", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "OtpInput", "Verify");
  await app.type("label:Verification code, 6 digits", "246810");
  await app.waitFor("text:Verified");
});

test("Checkbox: “Select all” takes the whole filter", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "Checkbox", "Filter");
  await app.press("text:Select all");
  await app.waitFor("text:4 of 4 shown");
  expect(app.texts()).toContain("Showing 1,650 items");
});

test("Radio: a plan is chosen and priced", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "Radio", "Plans");
  await app.press("text:Team");
  await app.waitFor("text:$12 / mo");
  await app.setViewport(1024, 2400);
  await app.waitFor("text:Sizes");
  const texts = app.texts();
  expect(texts).toContain("sm");
  expect(texts).toContain("md");
  expect(texts).toContain("lg");
  await app.press("text:lg");
  await app.waitFor("text:Size: lg");
});

test("Slider: the mute button takes the volume away", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "Slider", "Levels");
  await app.press("text:Mute");
  await app.waitFor("text:Volume: muted");
  expect(app.texts()).toContain("Unmute");
  await app.setViewport(1024, 2400);
  await app.waitFor("text:Sizes");
  const texts = app.texts();
  expect(texts).toContain("sm");
  expect(texts).toContain("md");
  expect(texts).toContain("lg");
});

test("Select: a sort order is chosen from the list", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "Select", "Sort by");
  await app.press("text:Newest first");
  await app.press("text:Oldest first");
  await app.waitFor("text:Oldest first");
});

test("Select: the Variants card shows each variant, and its triggers stay controlled", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "Select", "Sort by");
  await app.scroll("id:page", 8000);
  await app.waitFor("id:variants");
  const texts = app.texts();
  for (const variant of ["default", "soft", "ghost"]) {
    expect(texts.filter((text) => text === variant)).toHaveLength(1);
  }
  await app.press("label:Sort order soft resting");
  await app.press("text:Kind");
  await app.waitFor("text:Sort (soft): Kind");
});

test("Combobox: a chosen topic comes off, another goes on", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "Combobox", "Topics");
  // The card starts with Layout and iOS chosen (as upstream's does).
  // The arrow opens the list: a press on the field's input is for the caret, so
  // on macOS the field editor takes that click and the list stays closed.
  await app.press("id:topics-toggle");
  await app.waitFor("role:option[Layout]");
  await app.press("role:option[Layout]");
  await app.waitFor("text:Topics: iOS");
  await app.press("role:option[Animation]");
  await app.waitFor("text:Topics: iOS, Animation");
});

test("DatePicker: a preset fills the deadline", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "DatePicker", "Deadline");
  await app.press("id:deadline");
  await app.press("text:Tomorrow");
  await app.waitFor("text:Due tomorrow");
  // The same demo's time slots: a free time becomes the booking.
  const freeSlot = app.enabled("role:radio[09:30]") ? "role:radio[09:30]" : "role:radio[09:00]";
  await app.press(freeSlot);
  await app.press("id:book-slot");
  await app.waitUntil(() => app.texts().some((text) => text.startsWith("Booked:")));
  expect(app.texts().some((text) => text.startsWith("Booked:"))).toBe(true);
});

test("ColorPicker: the area hands over a color", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "ColorPicker", "Fill");
  expect(app.texts()).toContain("#6366f1");
  // A press on the area takes its point's color: the field's own note reports it.
  const area = (locale: string) => t("ui.colorPicker.area", { name: "Fill color", locale });
  await app.press(`label:${area(await languageOf(app, area))}`);
  await app.waitUntil(() => app.texts().some((text) => text.startsWith("Fill color: #")));
  expect(app.texts().some((text) => text.startsWith("Fill color: #"))).toBe(true);
  expect(app.texts()).not.toContain("#6366f1");
});

test("EmojiPicker: a recent emoji lands in the message", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "EmojiPicker", "Message composer");
  await app.press("label:Emoji");
  await app.waitFor("id:emoji-panel");
  await app.press("id:emoji-panel >> text:🎉");
  await app.waitFor("text:Recent: 🎉 👍 😂 ❤️ 🙏 🔥");
  expect(app.layout("label:React 👀")).not.toBeNull();
});

test("EmojiPicker: the quick reactions bar fits the card on a 390-point phone", async () => {
  const app = await open("../App.tsx", { platform: "ios", width: 390, height: 844, clock: {} });
  await app.setColorScheme("light");
  await show(app, "EmojiPicker", "Message composer");
  await app.waitUntil(() => (app.layout("id:emoji-quick-reactions")?.width ?? 0) > 0);
  const card = app.layout("id:emoji-reactions-card")!;
  const chips = app.layout("id:emoji-reaction-chips")!;
  const bar = app.layout("id:emoji-quick-reactions")!;
  expect(bar.x).toBe(chips.x + 42);
  expect(bar.x + bar.width).toBeLessThanOrEqual(card.x + card.width);
});

test("Input: the Sizes card shows each field at every step", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await checkSizes(app, "Input", "Account", 4);
});

test("Input: the Variants card shows each variant, and its fields stay controlled", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "Input", "Account");
  await app.scroll("id:page", 6000);
  await app.waitFor("id:variants");
  const texts = app.texts();
  for (const variant of ["default", "soft", "ghost"]) {
    expect(texts.filter((text) => text === variant)).toHaveLength(1);
  }
  await app.type("label:Input soft", "Typed softly");
  expect(app.value("label:Input soft")).toBe("Typed softly");
});

test("NumberInput: the Sizes card shows each step", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await checkSizes(app, "NumberInput", "Number input", 1);
});

test("OtpInput: the Sizes card shows each step", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await checkSizes(app, "OtpInput", "Verify", 1);
});

test("Select: the Sizes card shows each trigger step", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await checkSizes(app, "Select", "Sort by", 1);
});

test("Combobox: the Sizes card shows each step", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await checkSizes(app, "Combobox", "Topics", 1);
});

test("DatePicker: the Sizes card shows the trigger and time field steps", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await checkSizes(app, "DatePicker", "Deadline", 2);
});

test("ColorPicker: the Sizes card shows each step", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await checkSizes(app, "ColorPicker", "Fill", 1);
});

test("a phone pushes the Inputs demos onto its stack", async () => {
  const app = await open("../App.tsx", phone);
  await app.setColorScheme("light");
  for (const [name, marker] of TOURS) {
    await show(app, name, marker);
    await app.back();
    await app.waitFor("text:ACTIONS");
  }
});

test("every Inputs demo draws in the dark and the shadcn palette", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("dark");
  await app.press("label:Palette");
  await app.press("text:shadcn/ui");
  await app.waitUntil(() => kept(app).theme === "shadcn");
  for (const [name, marker] of TOURS) {
    await app.press(`label:${name}`);
    await app.waitFor(`text:${marker}`);
  }
});
