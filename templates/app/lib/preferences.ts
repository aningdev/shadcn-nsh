// The choices the settings screen makes — the theme, light or dark, the language — as the library's
// preferences store (`lib/ui/preferences`): what the app offers is data, each choice switches live
// and is kept in the app's storage for the next start. The window's material follows the theme.
import { effect, platform } from "nsh";
import { currentWindow, isAvailable as hasWindow } from "nsh/desktop";

import { createPreferences } from "@/lib/ui/preferences";
import { declareWindowBackdrop, windowBackdrop, type AppTheme } from "@/lib/ui/theme";
import apple from "@/themes/apple";
import material from "@/themes/material";
import { nativeTheme } from "@/themes/native";
import nshGallery from "@/themes/nsh-gallery";
import winui from "@/themes/winui";

/**
 * What the settings offer: the platform's own look or one look on every platform, light or dark,
 * and the languages the app is written in (`locales/`), `null` being the device's own.
 */
export const preferences = createPreferences(
  {
    key: "preferences",
    theme: { options: ["native", "apple", "material", "winui", "nsh-gallery"], default: "native" },
    appearance: { default: "system" },
    locale: { options: ["en", "zh", "zh-Hant", "ja", "ko", "de", "fr", "es"], default: null },
  },
  { theme: themeOf },
);

/** A theme the app offers. */
export type ThemeChoice = (typeof preferences.spec.theme.options)[number];

/** The theme each choice draws in. */
function themeOf(choice: string): AppTheme {
  switch (choice) {
    case "apple":
      return apple;
    case "material":
      return material;
    case "winui":
      return winui;
    case "nsh-gallery":
      return nshGallery;
    default:
      return nativeTheme();
  }
}

// The window keeps the material `nsh.json` declares while the active theme asks for one, and the
// theme can change it while the app runs (macOS's visual effect materials; Windows 11's Mica,
// Mica Alt and Acrylic). Windows needs the declaration at window creation.
declareWindowBackdrop("sidebar");

/**
 * Keeps the window material in step with the active theme on the desktops that draw one. Call it
 * while the app root renders: `currentWindow()` throws outside a render (after an `await`, in a
 * handler), so the window would keep the material `nsh.json` declared.
 */
export function followWindowBackdrop() {
  if ((platform.os !== "macos" && platform.os !== "windows") || !hasWindow) return;
  const win = currentWindow();
  effect(() => win.set({ backdrop: windowBackdrop() }));
}
