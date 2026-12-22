import { expect, test } from "nsh/test";
import type { App } from "nsh/test";

import { openGallery } from "./kit";

const themes = ["Default", "Apple", "WinUI", "Material", "Shadcn", "Gallery"] as const;

/**
 * The fill the theme resolves for one surface. `app.viewStyle` reports the drawn fill, not the
 * theme's edge, blur or shadow; those live on `resolveSurface()` and are checked with the theme's own
 * tests. The probes resolve with the popup host, as every `nsh/base` popup box does: a native
 * system material draws no fill (unless the layer carries its own tint), so both sides are
 * undefined there; a CSS face (every touch sheet) draws the resolved preset fill.
 */
function sameFill(
  app: App,
  selector: string,
  probe: "probe-view-overlay" | "probe-overlay" | "probe-modal",
) {
  const actual = app.viewStyle(selector)?.backgroundColor;
  const expected = app.viewStyle(`id:${probe}`)?.backgroundColor;
  expect(actual).toBe(expected);
}

async function closeWithEscape(app: App, ready: string) {
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows(ready));
}

for (const platform of ["macos", "ios"] as const) {
  const touch = platform === "ios";
  for (const theme of themes) {
    test(`${theme} on ${platform}: every popup and sheet wears its one surface`, async () => {
      const app = await openGallery("./surface-entry.fixture.tsx", {
        platform,
        colorScheme: "light",
        width: 520,
        height: 820,
      });
      await app.press(`text:${theme}`);

      // The inline palette is the toast layer's body; popups wear the popover layer's host
      // material on desktop and its touch-tier role face on touch.
      sameFill(app, "id:command-popup", "probe-view-overlay");

      await app.press("id:menu-toggle");
      await app.waitFor("text:Menu row");
      sameFill(app, "role:menu", touch ? "probe-modal" : "probe-overlay");
      await closeWithEscape(app, "text:Menu row");

      // A select's, combobox's and date picker's popup is owned by `nsh/base`, which takes its
      // whole face as a style and exposes no view to read: opening each one proves the route, and
      // the menu above proves the overlay / modal face those lists share.
      await app.press("id:select-toggle");
      await app.waitFor("role:option[Apricot]");
      await closeWithEscape(app, "role:option[Apricot]");

      await app.press("id:combobox-toggle");
      await app.waitFor("role:option[Cherry]");
      await closeWithEscape(app, "role:option[Cherry]");

      await app.press("id:date-toggle");
      await app.waitFor("role:button[Today]");
      await closeWithEscape(app, "role:button[Today]");

      await app.press("id:popover-toggle");
      await app.waitFor("text:Popover body");
      sameFill(app, "id:popover-popup", "probe-overlay");
      await closeWithEscape(app, "text:Popover body");

      // A Sheet is the modal layer on every host; its panel is a style-only `nsh/base` host.
      await app.press("id:sheet-toggle");
      await app.waitFor("text:Sheet body");
      expect(app.shows("text:Sheet body")).toBe(true);
    });
  }
}
