import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const themes = [
  { button: "Theme gallery", id: "nsh-gallery", edges: 4 },
  { button: "Theme shadcn", id: "shadcn", edges: 4 },
  // HeroUI's fields are borderless at rest: the ring in their shadow is the edge.
  { button: "Theme heroui", id: "heroui", edges: 0 },
  { button: "Theme apple", id: "apple", edges: 4 },
  { button: "Theme material", id: "material", edges: 4 },
  { button: "Theme winui", id: "winui", edges: 4 },
] as const;

// OtpInput's cells are internal to its host and have no addressable node of their own; its
// variant recipe (`fieldLook` / `otpCellLook`) is covered by the look recipe tests.
const fields = ["select", "number", "time", "password", "date", "color", "combobox"] as const;

const variants = ["default", "soft", "ghost"] as const;

const transparent = (color: string) => color === "transparent" || /^#([0-9a-f]{6})00$/i.test(color);
const drawnEdges = (colors: string[] | null | undefined) =>
  (colors ?? []).filter((color) => !transparent(color));
const passwordIndex: Record<string, { base: number; invalid: number }> = {
  default: { base: 0, invalid: 3 },
  soft: { base: 1, invalid: 4 },
  ghost: { base: 2, invalid: 5 },
};

for (const scheme of ["light", "dark"] as const) {
  test(`every field component keeps the field variants and invalid edge across the themes, ${scheme}`, async () => {
    const app = await openGallery("./field-variants.fixture.tsx", {
      colorScheme: scheme,
      width: 1200,
      height: 1600,
    });
    await app.setViewport(1200, 1600);

    for (const theme of themes) {
      await app.press(`text:${theme.button}`);
      await app.waitUntil(() => app.texts().includes(`theme:${theme.id}`));
      const danger = app.viewStyle("id:danger-probe")?.backgroundColor;
      expect(danger).toBeDefined();

      for (const field of fields) {
        for (const variant of variants) {
          const id = `${field}-${variant}`;
          const style =
            field === "password"
              ? app.viewStyle(`role:group >> nth=${passwordIndex[variant]!.base}`)
              : app.viewStyle(`id:${id}`);
          expect(style).toBeDefined();
          if (variant === "default") {
            expect(drawnEdges(style?.borderColors)).toHaveLength(theme.edges);
          } else if (variant === "soft") {
            expect(style?.backgroundColor).toBeDefined();
            expect(drawnEdges(style?.borderColors)).toEqual([]);
          } else {
            expect(style?.backgroundColor).toBeUndefined();
            expect(drawnEdges(style?.borderColors)).toEqual([]);
          }

          const invalidId = `${id}-invalid`;
          const invalid =
            field === "password"
              ? app.viewStyle(`role:group >> nth=${passwordIndex[variant]!.invalid}`)
              : app.viewStyle(`id:${invalidId}`);
          expect(invalid).toBeDefined();
          const edges = drawnEdges(invalid?.borderColors);
          // A borderless field shows its error by outline, which `viewStyle` does not report; the
          // look recipe tests (`looks.test.ts`) cover it.
          expect(edges).toHaveLength(theme.edges);
          if (theme.edges > 0) expect(new Set(edges)).toEqual(new Set([danger]));
          if (variant === "soft") expect(invalid?.backgroundColor).toBeDefined();
        }
      }
    }
    app.dispose();
  });
}
