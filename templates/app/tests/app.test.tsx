// The app on a phone, in a phone-sized browser and on a desktop: the frame that fits each (tabs, a
// drawer, a sidebar), the inbox's list and detail, and the settings. The app itself is the fixture (`../App.tsx`).
//
// The phone's tab bar is the system's (`nsh/mobile`), which a headless test cannot press: the
// phone test moves between sections from the page, and the browser test presses the tab bar the
// app draws where the system has none.
import { expect, open, test } from "nsh/test";

/** A phone: the system tab bar, a stack per tab. */
const phone = { platform: "ios", locale: "en" } as const;
/** A phone-sized browser: the same tabs, drawn by the app. */
const narrowWeb = { platform: "web", width: 390, height: 844, locale: "en" } as const;
/** A desktop window: the sidebar beside the page. */
const desktop = { platform: "macos", width: 1100, height: 720, locale: "en" } as const;
/** A desktop window too narrow for the sidebar: the sections in a drawer. */
const narrowDesktop = { platform: "macos", width: 480, height: 720, locale: "en" } as const;

test("a phone shows one page and no sidebar, and a message opens on the inbox's stack", async () => {
  const app = await open("../App.tsx", phone);
  await app.waitFor("text:Welcome back");
  expect(app.count("id:nav-home")).toBe(0);
  await app.press("text:Open the inbox");
  await app.press("id:message-1");
  // On iOS the page's actions are UIKit bar buttons, which headless runs don't draw.
  await app.waitFor(
    "text:The review moved to Thursday at 10. Could you look at the empty states before then?",
  );
  await app.back();
  await app.waitFor("id:message-1");
});

test("a phone-sized browser draws the tab bar, and each tab keeps its own stack", async () => {
  const app = await open("../App.tsx", narrowWeb);
  await app.press("id:nav-inbox");
  await app.press("id:message-1");
  await app.waitFor("label:Archive");
  await app.press("id:nav-settings");
  await app.waitFor("id:theme");
  // The inbox kept its page; pressing its tab again goes back to the list.
  await app.press("id:nav-inbox");
  await app.waitFor("label:Archive");
  await app.press("id:nav-inbox");
  await app.waitFor("id:message-1");
});

test("a desktop shows the sidebar, and its rows switch the page", async () => {
  const app = await open("../App.tsx", desktop);
  await app.press("id:nav-inbox");
  await app.waitFor("id:message-1");
  await app.press("id:nav-settings");
  await app.waitFor("id:theme");
  await app.press("id:nav-home");
  await app.waitFor("text:Welcome back");
});

test("a narrow desktop window opens the sections in a drawer from the menu button", async () => {
  const app = await open("../App.tsx", narrowDesktop);
  await app.waitFor("text:Welcome back");
  expect(app.count("id:nav-inbox")).toBe(0);
  await app.press("id:nav-menu");
  await app.press("id:nav-inbox");
  await app.waitFor("id:message-1");
  // The drawer closed on the choice; the menu button opens it again over the inbox.
  await app.waitUntil(() => app.count("id:nav-panel") === 0);
  await app.press("id:nav-menu");
  await app.press("id:nav-settings");
  await app.waitFor("id:theme");
});

test("on a desktop each section keeps its own pages", async () => {
  const app = await open("../App.tsx", desktop);
  await app.press("id:nav-inbox");
  await app.press("id:message-1");
  await app.waitFor("label:Archive");
  await app.press("id:nav-settings");
  await app.waitFor("id:theme");
  await app.press("id:nav-inbox");
  await app.waitFor("label:Archive");
});

test("archiving a message takes it out of the inbox", async () => {
  const app = await open("../App.tsx", desktop);
  await app.press("id:nav-inbox");
  await app.press("id:message-3");
  await app.press("label:Archive");
  await app.waitFor("id:message-1");
  expect(app.count("id:message-3")).toBe(0);
});

test("the language setting switches the app's words", async () => {
  const app = await open("../App.tsx", desktop);
  await app.press("id:nav-settings");
  await app.press("id:language");
  await app.press("text:简体中文");
  await app.waitFor("text:外观");
  await app.waitFor("text:设置");
});

test("the kept theme, appearance and language are applied at start", async () => {
  const preferences = JSON.stringify({ theme: "apple", appearance: "dark", locale: "zh" });
  const app = await open("../App.tsx", { ...desktop, storage: { preferences } });
  await app.waitFor("text:设置");
  await app.press("id:nav-settings");
  await app.waitFor("text:Apple");
});

test("a choice in the settings is kept for the next start", async () => {
  const app = await open("../App.tsx", desktop);
  await app.press("id:nav-settings");
  await app.press("id:appearance");
  await app.press("text:Dark");
  await app.waitUntil(() => app.storage()["preferences"]?.includes('"appearance":"dark"') ?? false);
  expect(JSON.parse(app.storage()["preferences"]!)).toEqual({
    theme: "native",
    appearance: "dark",
    locale: null,
  });
});

test("the root ErrorBoundary shows the app's empty-state fallback and retries", async () => {
  const app = await open("./error-boundary.fixture.tsx", { ...desktop, locale: "en" });
  await app.waitFor("text:Something went wrong");
  expect(app.shows("text:Recovered screen")).toBe(false);
  expect(app.shows("id:app-error")).toBe(true);
  await app.press("id:app-error-retry");
  await app.waitFor("text:Recovered screen");
  expect(app.shows("text:Something went wrong")).toBe(false);
});
