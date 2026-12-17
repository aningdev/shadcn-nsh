import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

test("macOS window material leaves the sidebar bare in Apple and opaque in shadcn", async () => {
  const app = await openGallery("./window-backdrop.fixture.tsx", { width: 1024, height: 700 });
  await app.waitFor("text:Sidebar body");
  await app.waitFor("text:fill=window");
  expect(app.viewStyle("id:sidebar")?.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:detail")?.backgroundColor).toBeDefined();

  await app.press("id:toggle");
  await app.waitFor("text:theme=shadcn");
  await app.waitUntil(() => app.texts().some((line) => line.startsWith("fill=opaque")));
  expect(app.viewStyle("id:sidebar")?.backgroundColor).toBeDefined();
  expect(app.viewStyle("id:detail")?.backgroundColor).toBeDefined();
});
