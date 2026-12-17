import { expect, open, test } from "nsh/test";

test("a toast sits above an open dialog and its action works", async () => {
  const app = await open("./toast-dialog.fixture.tsx", {
    platform: "macos",
    width: 480,
    height: 800,
  });
  await app.press("id:open-dialog");
  await app.waitFor("text:Delete draft");
  await app.press("id:show-toast");
  await app.waitFor("text:Draft deleted");
  expect(app.shows("text:Undo")).toBe(true);
  await app.press("text:Undo");
  await app.waitUntil(() => app.shows("text:events:undone"));
  await app.waitFor("text:Draft deleted", { state: "gone" });
});
