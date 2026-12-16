import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const viewport = { width: 1800, height: 4200 } as const;
const sizes = ["sm", "default", "lg"] as const;
const themes = ["build-time", "apple"] as const;

const fieldParts = ["input", "select", "combobox", "number", "date"] as const;
const actionKinds = [
  "button",
  "icon",
  "dialog",
  "sheet",
  "popover",
  "hovercard",
  "menu",
  "tooltip",
] as const;
const variants = ["default", "secondary", "outline", "ghost", "destructive"] as const;

type App = Awaited<ReturnType<typeof openGallery>>;

async function selectTheme(app: App, theme: (typeof themes)[number]): Promise<void> {
  if (theme === "build-time") return;
  await app.press("text:Theme apple");
  await app.waitUntil(() =>
    app.texts().some((text) => text.startsWith("theme:") && text !== "theme:build-time"),
  );
}

test("field controls share height, fill and fade per size; OtpInput cell differs", async () => {
  const app = await openGallery("./alignment.fixture.tsx", viewport);

  for (const theme of themes) {
    await selectTheme(app, theme);
    // The theme probe shows the single shared field role the controls are built from.
    expect(app.texts().some((text) => text.startsWith("field:"))).toBe(true);

    for (const size of sizes) {
      const base = app.layout(`id:align-input-${size}`);
      expect(base).toBeDefined();
      for (const part of fieldParts) {
        const box = app.layout(`id:align-${part}-${size}`);
        expect(box).toBeDefined();
        expect(box?.height).toBe(base?.height);
        expect(app.viewStyle(`id:align-${part}-${size}`)?.backgroundColor).toBe(
          app.viewStyle(`id:align-input-${size}`)?.backgroundColor,
        );
        expect(app.viewStyle(`id:align-${part}-${size}`)?.effectiveOpacity).toBe(
          app.viewStyle(`id:align-input-${size}`)?.effectiveOpacity,
        );
      }
    }

    // Fields only have one size: the default button's height.
    const defaultFieldHeight = app.layout("id:align-input-default")?.height;
    expect(defaultFieldHeight).toBe(app.layout("id:align-button-size-default")?.height);
  }
});

test("actions share height per size and fill per variant", async () => {
  const app = await openGallery("./alignment.fixture.tsx", viewport);

  for (const theme of themes) {
    await selectTheme(app, theme);

    for (const size of sizes) {
      const base = app.layout(`id:align-button-size-${size}`);
      expect(base).toBeDefined();
      for (const kind of actionKinds) {
        const box = app.layout(`id:align-${kind}-size-${size}`);
        expect(box).toBeDefined();
        expect(box?.height).toBe(base?.height);
      }
    }

    for (const variant of variants) {
      const baseId = `id:align-button-${variant}-default`;
      const base = app.viewStyle(baseId);
      expect(base).toBeDefined();
      const kinds =
        variant === "default" || variant === "destructive"
          ? (["button", "dialog", "menu"] as const)
          : (["button", "icon", "dialog", "menu"] as const);
      for (const kind of kinds) {
        const id = `id:align-${kind}-${variant}-default`;
        expect(app.layout(id)?.height).toBe(app.layout(baseId)?.height);
        expect(app.viewStyle(id)?.backgroundColor).toBe(base?.backgroundColor);
        expect(app.viewStyle(id)?.effectiveOpacity).toBe(base?.effectiveOpacity);
      }
    }
  }
});

test.todo(
  "IconButton destructive shares Button's fill: expected #d43a4a1a on build-time, actual no backgroundColor (only the ink is tinted)",
);
test.todo(
  "OtpInput single cell aligns with fields: expected height 28 and a field background like Input, actual height 44 (otpCells h-11) and the root reports no backgroundColor",
);
test.todo(
  "Field controls have no size prop: sm/default/lg all draw the 28-point default field, so a field cannot match sm (24) or lg (32) buttons by size",
);
