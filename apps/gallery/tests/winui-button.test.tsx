import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

/** WinUI's `ControlFillColorDefault` / `Secondary`: the resting fill and the pointer's, white with
 * the engine's alpha (`#rrggbbaa`, as `viewStyle` reports it). `app.viewStyle` reports a view's
 * fill, so that fill is what the test reads; the elevation edge (`control("button")`'s edge and
 * shadow) and the pressed fill (the test harness cancels a press when it drags or lifts) are
 * drawn but not exposed. */
const WINUI = {
  light: { rest: "#ffffffff", hover: "#f9f9f980" },
  dark: { rest: "#2e2e2eff", hover: "#ffffff15" },
};

for (const scheme of ["light", "dark"] as const) {
  test(`the WinUI standard button rests on the control fill and takes the secondary fill under the pointer, ${scheme}`, async () => {
    const app = await openGallery("./winui-button.fixture.tsx", {
      platform: "windows",
      colorScheme: scheme,
    });
    // The base theme: an outline button is bare until the pointer is over it.
    expect(app.viewStyle("id:outline")?.backgroundColor ?? null).toBeNull();

    await app.press("text:WinUI");
    const want = WINUI[scheme];
    for (const variant of ["secondary", "outline"]) {
      expect(app.viewStyle(`id:${variant}`)?.backgroundColor).toBe(want.rest);
      expect(app.layout(`id:${variant}`)?.height).toBe(32);
    }

    // The pointer lays the secondary fill.
    await app.hover("id:outline");
    expect(app.viewStyle("id:outline")?.backgroundColor).toBe(want.hover);
  });
}
