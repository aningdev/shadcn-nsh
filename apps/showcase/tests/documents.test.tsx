// The Documents and workspaces demos' behavior, one test per demo: each opens from the navigation column
// (a phone pushes it onto its stack) and its main scene works as NSH Gallery's does.
// Timers stay real: the editor's language server and the terminal answer on their own clocks.
import { t } from "nsh/i18n";
import { expect, open, test } from "nsh/test";

import { kept } from "./kept";
import { languageOf } from "./language";

/** A desktop window: the navigation column and the chosen demo beside it. */
const wide = { platform: "macos", width: 1024, height: 700, clock: {} } as const;
/** A phone: the index, demos pushed onto its stack. */
const phone = { platform: "ios", width: 390, height: 760, clock: {} } as const;

test("TextView: Markdown, then the HTML release", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:TextView");
  await app.waitFor("text:Native Shell");
  await app.press("role:tab[HTML]");
  await app.waitFor("text:NSH 0.1.0: native UI from TSX");
});

test("Editor: the language menu opens the Rust sample and its warning", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("dark");
  await app.press("label:Editor");
  await app.waitFor("label:Language");
  await app.press("label:Language");
  await app.press("Rust");
  await app.waitFor("fn main() {");
  expect(app.shows("1 warning")).toBe(true);
});

test("Editor: the find bar counts the matches, and Replace all rewrites them", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Editor");
  await app.waitFor("label:Language");
  await app.press("label:Find and replace");
  const locale = await languageOf(app, (tag) => t("ui.editor.find", { locale: tag }));
  await app.type(`label:${t("ui.editor.find", { locale })}`, "const ");
  // The editor finds the query and hands the bar its count; the bar steps and replaces through it.
  const reports = (words: string) => app.texts().some((line) => line.startsWith(words.trim()));
  const counted = () => reports(t("ui.editor.matches", { count: "", locale }));
  await app.waitUntil(counted);
  expect(counted()).toBe(true);
  await app.type(`label:${t("ui.editor.replace", { locale })}`, "let ");
  await app.press(`label:${t("ui.editor.replaceAll", { locale })}`);
  const replaced = () => reports(t("ui.editor.replaced", { count: "", locale }));
  await app.waitUntil(replaced);
  expect(replaced()).toBe(true);
});

test("RichEditor: Markdown shows the document's source", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:RichEditor");
  await app.waitFor("text:/^Type Markdown as you go/");
  await app.press("role:tab[Markdown]");
  await app.waitFor("text:/^# Release notes/");
});

test("RichEditor: a toolbar block turns the caret's line, and Undo takes it back", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:RichEditor");
  await app.waitFor("text:/^Type Markdown as you go/");
  await app.press("text:/^Type Markdown as you go/");
  await app.press("label:Heading 3");
  await app.press("role:tab[Markdown]");
  await app.waitFor("text:/### Type \\*\\*Markdown\\*\\* as you go/");
  await app.press("role:tab[Edit]");
  await app.press("id:toolbar >> label:Undo");
  await app.press("role:tab[Markdown]");
  await app.waitUntil(() => !app.shows("text:/### Type/"));
  expect(app.shows("text:/# Release notes/")).toBe(true);
});

test("RichEditor: Zoom fills the window and Exit zoom gives it back", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:RichEditor");
  await app.waitFor("text:/^Type Markdown as you go/");
  await app.press("label:Zoom");
  await app.waitFor("label:Exit zoom");
  expect(app.shows("label:Zoom")).toBe(false);
  await app.press("label:Exit zoom");
  await app.waitFor("label:Zoom");
});

test("Terminal: a typed echo prints its text", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("dark");
  await app.press("label:Terminal");
  await app.waitFor("Welcome to the NSH terminal.");
  // Pressed on its prompt: on a real platform the text covers the terminal's own view.
  await app.press("text:nsh:~$");
  for (const key of ["e", "c", "h", "o", "space", "h", "i", "enter"]) await app.keyboard.press(key);
  await app.waitFor("text:hi");
});

test("Dock: hiding Files drops it from the docks that are showing", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:Dock");
  await app.waitFor("text:Center: README.md, main.rs | Preview");
  await app.waitFor("text:Showing docks: Files, Terminal");
  await app.press("label:Toggle files");
  await app.waitFor("text:Showing docks: Terminal");
});

test("Resizable: the console hides and can be shown again", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("dark");
  await app.press("label:Resizable");
  await app.waitFor("text:220 pt wide");
  await app.press("label:Hide the console");
  await app.waitFor("label:Show the console");
  expect(app.shows("text:140 pt tall")).toBe(false);
});

test("the shadcn palette redraws a TextView heading", async () => {
  const app = await open("../App.tsx", wide);
  await app.setColorScheme("light");
  await app.press("label:TextView");
  await app.waitFor("text:Native Shell");
  const ink = app.spanStyle("text:Native Shell").color;
  await app.press("label:Palette");
  await app.press("text:shadcn/ui");
  await app.waitUntil(
    () => kept(app).theme === "shadcn" && app.spanStyle("text:Native Shell").color !== ink,
  );
  expect(app.spanStyle("text:Native Shell").color).not.toBe(ink);
  expect(kept(app).theme).toBe("shadcn");
});

test("a phone lays out TextView and Resizable", async () => {
  const app = await open("../App.tsx", phone);
  await app.setColorScheme("light");
  await app.press("label:TextView");
  await app.waitFor("text:Native Shell");
  await app.press("role:tab[HTML]");
  await app.waitFor("text:NSH 0.1.0: native UI from TSX");
  await app.back();
  await app.press("label:Resizable");
  await app.waitFor("text:130 pt wide");
  await app.press("label:Hide the console");
  await app.waitFor("label:Show the console");
});
