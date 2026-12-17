import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const viewport = { width: 1800, height: 4200 } as const;
const sizes = ["sm", "default", "lg"] as const;
const themes = ["build-time", "apple"] as const;
// A code cell is wider and taller than a field at the same step: `sm` 32×40, `default` 36×44, `lg` 40×48.
const otpCells = {
  sm: { width: 32, height: 40 },
  default: { width: 36, height: 44 },
  lg: { width: 40, height: 48 },
} as const;

const fieldParts = [
  "input",
  "password",
  "group",
  "select",
  "combobox",
  "number",
  "otp",
  "date",
  "time",
  "color",
] as const;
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

test("field controls share height per size and a field's fill and fade; OtpInput's cells differ", async () => {
  const app = await openGallery("./alignment.fixture.tsx", viewport);

  for (const theme of themes) {
    await selectTheme(app, theme);
    // The theme probe shows the single shared field role the controls are built from.
    expect(app.texts().some((text) => text.startsWith("field:"))).toBe(true);

    for (const size of sizes) {
      const base = app.layout(`id:align-input-${size}`);
      expect(base).toBeDefined();
      const button = app.layout(`id:align-button-size-${size}`);
      expect(button).toBeDefined();
      expect(base?.height).toBe(button?.height);

      for (const part of fieldParts) {
        const box = app.layout(`id:align-${part}-${size}`);
        expect(box).toBeDefined();
        if (part === "otp") {
          // A cell follows its own code-cell step rather than the field's height.
          expect(box).toMatchObject(otpCells[size]);
          continue;
        }
        expect(`${part} ${size}: ${box?.height}`).toBe(`${part} ${size}: ${button?.height}`);
        // A password and a combobox are measured on wrappers: their frames are inside (a password
        // group's frame, `nsh/base`'s combobox view), while the group's own probe covers that face.
        if (part === "password" || part === "combobox") continue;
        expect(app.viewStyle(`id:align-${part}-${size}`)?.backgroundColor).toBe(
          app.viewStyle(`id:align-input-${size}`)?.backgroundColor,
        );
        expect(app.viewStyle(`id:align-${part}-${size}`)?.effectiveOpacity).toBe(
          app.viewStyle(`id:align-input-${size}`)?.effectiveOpacity,
        );
      }

      // A file trigger is a Button in the field's step rather than a field's face, so it shares the
      // height alone.
      expect(app.layout(`id:align-file-${size}`)?.height).toBe(button?.height);
    }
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
        variant === "default"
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

test("Pagination's items are the field's height at every step", async () => {
  const app = await openGallery("./alignment.fixture.tsx", viewport);

  for (const theme of themes) {
    await selectTheme(app, theme);
    for (const size of sizes) {
      const field = app.layout(`id:align-input-${size}`);
      expect(app.layout(`id:align-pagination-${size}`)?.height).toBe(field?.height);
      expect(app.layout(`id:align-pagination-outline-${size}`)?.height).toBe(field?.height);
    }
  }
});

test("OtpInput's single cell is the code-cell step, taller than the field at every step", async () => {
  const app = await openGallery("./alignment.fixture.tsx", viewport);

  for (const theme of themes) {
    await selectTheme(app, theme);
    for (const size of sizes) {
      const otp = app.layout(`id:align-otp-${size}`);
      const field = app.layout(`id:align-input-${size}`);
      expect(otp).toMatchObject(otpCells[size]);
      expect(otp?.width).toBeLessThan(otp?.height ?? 0);
      expect(otp?.height).toBeGreaterThan(field?.height ?? 0);
    }
  }
});
