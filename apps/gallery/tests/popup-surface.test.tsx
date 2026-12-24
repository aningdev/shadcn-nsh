import { expect, open, test } from "nsh/test";

import { ALL_THEMES } from "../../../packages/theme/themes/index";

const look = (style: {
  backgroundColor?: string | null;
  cornerRadii?: unknown;
  borderWidths?: unknown;
  borderColors?: unknown;
  boxShadow?: unknown;
}) => ({
  backgroundColor: style.backgroundColor ?? null,
  cornerRadii: style.cornerRadii ?? null,
  borderWidths: style.borderWidths ?? null,
  borderColors: style.borderColors ?? null,
  boxShadow: style.boxShadow ?? null,
});

for (const platform of ["macos", "windows"] as const) {
  for (const scheme of ["light", "dark"] as const) {
    test(`${platform} ${scheme}: PopoverPanel draws the PopoverContent panel look in every theme`, async () => {
      const app = await open("./popup-surface.fixture.tsx", {
        platform,
        colorScheme: scheme,
        width: 480,
        height: 400,
      });
      await app.waitFor("text:Own panel");
      for (const theme of ALL_THEMES) {
        await app.press(`id:select-${theme.id}`);
        await app.waitFor("text:Popover content");
        const content = app.viewStyle("id:content-panel");
        const own = app.viewStyle("id:own-panel");
        expect(content).not.toBeNull();
        expect(own).not.toBeNull();
        expect(look(own!)).toEqual(look(content!));
      }
    });
  }
}
