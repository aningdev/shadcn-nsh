import { expect, open, test } from "nsh/test";

test("AlertDialog puts cancel first, reads as the system alert, and reports the chosen action", async () => {
  const app = await open("./baseline-danger.fixture.tsx");
  app.onDialog((dialog) => (dialog.buttons.includes("Keep") ? "Keep" : null));
  await app.press("id:open-alert");
  await app.waitFor("text:action:cancel");

  // The system alert owns its alertdialog role and puts initial focus on the cancel action; the
  // library's part is to pass the cancel action first, which the native dialog snapshot shows.
  expect(app.dialogs().length).toBe(1);
  expect(app.dialogs()[0]).toMatchObject({
    title: "Delete the photo?",
    message: "This cannot be undone.",
    buttons: ["Keep", "Delete"],
    sheet: false,
  });
});

test("a toast with an action undoes the destructive change", async () => {
  const app = await open("./baseline-danger.fixture.tsx", { clock: {} });
  await app.press("id:delete-draft");
  await app.waitFor("text:Draft deleted");
  expect(app.enabled("text:Undo")).toBe(true);

  await app.press("text:Undo");
  await app.waitFor("text:restored:true");
  await app.waitFor("text:Draft deleted", { state: "gone" });
});
