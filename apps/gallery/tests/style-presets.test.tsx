import { type App, expect, test } from "nsh/test";

import { STYLE_PRESETS } from "../../../packages/theme/themes";
import { openGallery } from "./kit";

/**
 * Every style preset draws the core controls: a button, an icon button and a field line up, the
 * switch and the checkbox answer a press, and a menu opens and closes. The core themes have their
 * own tests; this one keeps the presets usable (`docs/theme.md`, 核心主题与风格预设).
 */
const height = (app: App, id: string): number => app.layout(`id:${id}`)?.height ?? -1;

for (const platform of ["macos", "ios"] as const) {
  for (const theme of STYLE_PRESETS) {
    test(`${theme.id} draws the core controls on ${platform}`, async () => {
      const app = await openGallery("./style-presets.fixture.tsx", { platform });
      await app.press(`text:Theme ${theme.id}`);

      for (const size of ["sm", "md", "lg"]) {
        expect(height(app, `button-${size}`)).toBeGreaterThan(0);
        expect(height(app, `icon-${size}`)).toBe(height(app, `button-${size}`));
      }
      expect(height(app, "input")).toBe(height(app, "button-md"));

      await app.press("id:switch");
      expect(app.accessibility("id:switch")?.checked).toBe("true");
      await app.press("id:checkbox");
      expect(app.accessibility("id:checkbox")?.checked).toBe("true");

      await app.press("id:menu");
      await app.waitFor("text:Rename");
      await app.press("text:Rename");
      await app.waitUntil(() => app.layout("text:Rename") === null);
    });
  }
}
