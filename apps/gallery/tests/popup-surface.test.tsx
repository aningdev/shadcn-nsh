import { expect, open, test } from "nsh/test";

import { fill } from "./kit";

// An anchored overlay is a popup window of its own on the desktops: a panel floated in one
// (`popup`) wears the popover layer's popup material, not the in-window blend that has nothing
// of the window behind it to read there.
for (const theme of ["Apple", "WinUI"] as const) {
  for (const scheme of ["light", "dark"] as const) {
    test(`${theme} on Windows, ${scheme}: a floated panel wears the popup material`, async () => {
      const app = await open("./popup-surface.fixture.tsx", {
        platform: "windows",
        colorScheme: scheme,
        width: 480,
        height: 400,
      });
      await app.press(`text:${theme}`);
      await app.waitFor("text:Floating");
      expect(fill(app, "id:panel-popup")).toBe(fill(app, "id:probe-popup"));
      expect(fill(app, "id:panel-view")).toBe(fill(app, "id:probe-view"));
      expect(fill(app, "id:probe-popup")).not.toBe(fill(app, "id:probe-view"));
    });
  }
}
