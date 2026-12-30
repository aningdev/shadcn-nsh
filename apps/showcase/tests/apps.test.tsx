// The Apps group: the two scenes that are whole apps, opened from the sidebar, a text only they draw
// waited for, and each one's main interaction exercised — a market that ticks and a scripted chat
// that streams. The last tests open them as a phone does, and in the other appearance and palette,
// so a scene that only works on a desktop or only in the light is caught here.
import { expect, open, test } from "nsh/test";

import { kept } from "./kept";

/** A desktop window: the navigation column and the chosen demo beside it. */
const wide = { platform: "macos", width: 1024, height: 700, clock: {} } as const;
/** A phone: the index, demos pushed onto its stack. */
const phone = { platform: "ios", width: 390, height: 844, clock: {} } as const;

type App = Awaited<ReturnType<typeof open>>;

/** Every demo of the group with a text only it draws: the navigation-row name and its first mark. */
const TOURS: [name: string, marker: string][] = [
  ["Stocks", "Composite"],
  ["AI Chat", "How can I help?"],
];

/** Opens a demo by its navigation-row entry and waits for `marker`, a text only that demo draws. */
async function show(app: App, name: string, marker: string) {
  await app.press(`label:${name}`);
  await app.waitFor(`text:${marker}`);
}

test("Stocks: the market ticks, filters, opens breadth and pauses", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "Stocks", "Composite");
  // A tick every 50 ms: half a second later the same screen says something else.
  const before = app.texts().join("|");
  await app.clock!.runFor(600);
  expect(app.texts().join("|")).not.toBe(before);
  // Breadth opens under the strip, with the sectors the issues are in, and closes again.
  await app.press("label:Show breadth");
  await app.waitFor("label:Hide breadth");
  await app.waitFor("text:Technology");
  expect(app.texts()).toContain("Industrials");
  await app.press("label:Hide breadth");
  // The filters re-sort the list: a gainer and a loser are counted, and the active ones are ten.
  await app.press("text:Gainers");
  await app.waitFor("text:Active");
  // Pausing stops the market, and both of its round buttons then offer to resume it (the strip's
  // and the stock's).
  await app.press("label:Pause the market >> nth=0");
  await app.waitFor("label:Resume the market");
});

test("Stocks: a stock opens, and its ticket places an order", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "Stocks", "Composite");
  // The listbox owns the rows and marks the chosen one; its fill is the theme's selected fill.
  expect(app.accessibility("role:listbox[Watchlist]")?.role).toBe("listbox");
  expect(app.accessibility("label:Orbex Freight")?.role).toBe("option");
  expect(app.accessibility("label:Orbex Freight")?.selected).toBe(true);
  expect(app.accessibility("label:Halo Robotics")?.selected).toBe(false);
  const activeFill = app.viewStyle("label:Orbex Freight")?.backgroundColor;
  expect(activeFill).toBeTruthy();
  expect(app.viewStyle("label:Halo Robotics")?.backgroundColor).toBeUndefined();
  // Pressing a watchlist row shows that stock beside the list: its code heads the page now.
  await app.press("label:Halo Robotics");
  await app.waitUntil(() => app.texts().filter((text) => text === "HLRB").length >= 2);
  await app.waitFor("text:Order book");
  expect(app.accessibility("label:Halo Robotics")?.selected).toBe(true);
  expect(app.accessibility("label:Orbex Freight")?.selected).toBe(false);
  // The mouse a real desktop leaves on the pressed row would add the hover fill to the chosen one.
  await app.hover("text:Order book");
  expect(app.viewStyle("label:Halo Robotics")?.backgroundColor).toBe(activeFill);
  expect(app.viewStyle("label:Orbex Freight")?.backgroundColor).toBeUndefined();
  // The keys walk the listbox's rows and choose the one under them.
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.accessibility("label:Halo Robotics")?.selected === false);
  expect(app.accessibility("label:Mintpath Payments")?.selected).toBe(true);
  // The trade bar opens the ticket; a limit order is placed, and the banner says so.
  await app.press("text:Buy");
  await app.waitFor("text:Limit price");
  await app.press("text:Review buy");
  await app.waitFor("text:Place buy order");
  await app.press("text:Place buy order");
  await app.waitFor("text:Buy order placed", { timeout: 8000 });
});

test("AI Chat: a scripted scene streams a tool card and its sources", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "AI Chat", "How can I help?");
  // A desktop conversation row uses the neutral accent fill and normal foreground ink when chosen.
  const unselectedInk = app.spanStyle("label:Open Think it through >> text:Think it through").color;
  await app.press("label:Open Search the web");
  await app.waitFor("text:What changed in the latest release of the Harbor runtime?", {
    timeout: 8000,
  });
  expect(app.viewStyle("label:Open Search the web")?.backgroundColor).toBeTruthy();
  expect(app.spanStyle("label:Open Search the web >> text:Search the web").color).toBe(
    unselectedInk,
  );
  await app.waitFor("text:Web search", { timeout: 12000 });
  // Its sources come with it, and the reply is written under them.
  await app.waitFor("text:Harbor 4.2 release notes", { timeout: 20000 });
  await app.waitFor("text:harbor.dev", { timeout: 20000 });
});

test("AI Chat: typing in the composer sends a message", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "AI Chat", "How can I help?");
  await app.type("text:Message Swift", "Hello from composer");
  await app.press("label:Send");
  await app.waitFor("text:Hello from composer", { timeout: 8000 });
});

test("AI Chat: the composer grows with a long message", async () => {
  const app = await open("../App.tsx", wide);
  await show(app, "AI Chat", "How can I help?");
  const height = () => app.layout("id:composer")?.height ?? 0;
  const empty = height();
  expect(empty).toBeGreaterThan(0);
  const long = "A message long enough to need several lines of the composer. ".repeat(5).trim();
  await app.type("id:composer", long);
  await app.waitUntil(() => height() > empty);
  expect(app.value("id:composer")).toBe(long);
});

test("AI Chat: a reasoning line counts, then reads what it took and opens onto its text", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "AI Chat", "How can I help?");
  await app.press("label:Think it through");
  // The line counts while the model thinks. The test moves the clock itself, a little at a time: on
  // a real platform a wait can look only after the short count is over.
  const thinking = () => app.texts().some((text) => text.startsWith("Thinking…"));
  for (let step = 0; step < 20 && !thinking(); step++) await app.clock!.runFor(100);
  expect(thinking()).toBe(true);
  const reads = () => app.texts().some((text) => text.includes("Call the ball"));
  // Once the reply is done the line reads what it took, closed; a press opens it and a press closes it.
  await app.waitFor("label:Regenerate", { timeout: 40000 });
  expect(app.texts().some((text) => text.startsWith("Thought for"))).toBe(true);
  // The reply's actions: Regenerate is a plain icon button, the ratings are toggles of the theme.
  expect(app.accessibility("label:Regenerate")?.role).toBe("button");
  expect(app.accessibility("label:Regenerate")?.pressed).toBeFalsy();
  expect(app.accessibility("label:Good reply")?.pressed).toBe("false");
  await app.press("label:Good reply");
  await app.waitUntil(() => app.accessibility("label:Good reply")?.pressed === "true");
  expect(app.accessibility("label:Good reply")?.pressed).toBe("true");
  expect(app.accessibility("label:Bad reply")?.pressed).toBe("false");
  await app.press("label:Good reply");
  await app.waitUntil(() => app.accessibility("label:Good reply")?.pressed === "false");
  const wasOpen = reads();
  await app.press("label:Reasoning");
  await app.waitUntil(() => reads() === !wasOpen);
  expect(reads()).toBe(!wasOpen);
  await app.press("label:Reasoning");
  await app.waitUntil(() => reads() === wasOpen);
  expect(reads()).toBe(wasOpen);
});

test("AI Chat: a code tool shows its code and, once done, the output in a footer", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "AI Chat", "How can I help?");
  await app.press("text:Run some code >> nth=1");
  await app.waitFor("text:Run code", { timeout: 12000 });
  await app.waitFor("text:Output", { timeout: 20000 });
  await app.waitFor("text:1229", { timeout: 20000 });
});

test("AI Chat: going offline says so, and a long conversation loads at once", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await show(app, "AI Chat", "How can I help?");
  // The connection drops: the banner holds the message until it returns.
  await app.press("label:Suggest Go offline");
  await app.waitFor("text:You're offline", { timeout: 8000 });
  await app.waitFor("text:Back online", { timeout: 12000 });
  // Weeks of messages arrive in one go, each day under its own date, and the view keeps its place
  // at the newest one — the list serves the turns in view, which is far more than the two above.
  await app.press("label:Open Load a long conversation");
  await app.waitUntil(() => app.texts().length > 100, { timeout: 12000 });
});

test("a phone pushes both apps onto its stack", async () => {
  const app = await open("../App.tsx", phone);
  await app.setColorScheme("light");
  await show(app, "Stocks", "Composite");
  // A stock opens over the watchlist, and its first row leads back to it.
  await app.press("label:Halo Robotics");
  await app.waitFor("label:Back to the watchlist");
  await app.waitFor("text:Watchlist");
  await app.press("label:Back to the watchlist");
  await app.waitFor("text:Composite");
  await app.back();
  await app.waitFor("text:APPS");
  // The chat pushes too, and its composer sends.
  await show(app, "AI Chat", "How can I help?");
  await app.press("label:Search the web");
  await app.waitFor("text:Web search", { timeout: 12000 });
});

test("every App draws in the dark and the shadcn palette", async () => {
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
