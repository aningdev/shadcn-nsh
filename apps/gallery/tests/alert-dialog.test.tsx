import { expect, open, test } from "nsh/test";

test("AlertDialog shows its parts as the system's alert: title, message, buttons in order", async () => {
  const app = await open("./alert-dialog.fixture.tsx");
  // The cancel button is `AlertDialogCancel`: pressing it reports its `id`, `"cancel"`.
  app.onDialog((dialog) => (dialog.buttons.includes("Keep") ? "Keep" : null));
  await app.press("text:Open A");
  await app.waitFor("text:action cancel");
  expect(app.dialogs().length).toBe(1);
  expect(app.dialogs()[0]).toMatchObject({
    title: "Delete the photo?",
    message: "This cannot be undone.",
    buttons: ["Keep", "Delete"],
    sheet: false,
  });
});

test("the chosen button's id reaches onAction", async () => {
  const app = await open("./alert-dialog.fixture.tsx");
  app.onDialog((dialog) => (dialog.buttons.includes("Delete") ? "Delete" : null));
  await app.press("text:Open A");
  await app.waitFor("text:action delete");
});

test("an alert's text field reports its text with the chosen action", async () => {
  const app = await open("./alert-dialog.fixture.tsx");
  app.onDialog((dialog) => (dialog.buttons.includes("Rename") ? "Rename" : null));
  await app.press("text:Open D");
  await app.waitFor("text:action rename");
  expect(app.texts()).toContain("value Untitled");
});

test("an alert the app opens closes with the action chosen, not by a dismissal", async () => {
  const app = await open("./alert-dialog.fixture.tsx");
  app.onDialog((dialog) => (dialog.buttons.includes("Save") ? "Save" : null));
  await app.press("text:Show B");
  await app.waitFor("text:action save");
  // The action settles it, and the root reports the close to the app that opened it.
  await app.waitFor("text:open false");
});

test("a disabled AlertDialog trigger shows no alert", async () => {
  const app = await open("./alert-dialog.fixture.tsx", { clock: {} });
  app.onDialog(() => null);
  await app.press("text:Flip");
  await app.waitUntil(() => !app.enabled("text:Open C"));
  expect(app.enabled("text:Open C")).toBe(false);
  await app.press("text:Open C").catch(() => {});
  await app.clock!.runFor(50);
  expect(app.dialogs().length).toBe(0);
});

test("a resolved async action keeps the root open while pending and closes when it settles", async () => {
  const app = await open("./alert-dialog.fixture.tsx");
  app.onDialog((dialog) => (dialog.buttons.includes("Export") ? "Export" : null));
  await app.press("text:Show E");
  await app.waitFor("text:async pending true");
  await app.waitFor("text:action export");
  // The root stays open while the action's Promise is pending.
  expect(app.texts()).toContain("async pending true");
  await app.press("text:Resolve E");
  await app.waitFor("text:async done false");
});

test("a rejected async action leaves the root open and does not show the alert box again", async () => {
  const app = await open("./alert-dialog.fixture.tsx", { clock: {} });
  let shown = 0;
  app.onDialog((dialog) => {
    shown += 1;
    return dialog.buttons.includes("Export") ? "Export" : null;
  });
  await app.press("text:Show E");
  await app.waitFor("text:async pending true");
  expect(shown).toBe(1);
  await app.press("text:Reject E");
  await app.waitFor("text:async rejected true");
  await app.clock!.runFor(50);
  expect(app.texts()).toContain("async rejected true");
  // The rejected action leaves the root open but does not throw up the box again.
  expect(shown).toBe(1);
  await app.press("text:Close E");
  await app.waitFor("text:async rejected false");
});

test("a trigger hands its view props to the button it draws", async () => {
  const app = await open("./alert-dialog.fixture.tsx");
  app.onDialog((dialog) => (dialog.buttons.includes("Keep") ? "Keep" : null));
  await app.press("id:open-a");
  await app.waitFor("text:action cancel");
});
