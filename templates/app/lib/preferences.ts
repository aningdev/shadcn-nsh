// The choices the settings screen makes — the theme, light or dark, the language — applied while
// the app runs and kept in its storage for the next start. Each one switches live: `selectTheme`,
// `setColorScheme` and `setLocale` redraw what reads them, so nothing reloads.
import { effect, platform, setColorScheme, signal, Storage } from "nsh";
import { currentWindow, isAvailable as hasWindow } from "nsh/desktop";
import { setLocale } from "nsh/i18n";

import { declareWindowBackdrop, selectTheme, windowBackdrop, type AppTheme } from "@/lib/ui/theme";
import apple from "@/themes/apple";
import material from "@/themes/material";
import { nativeTheme } from "@/themes/native";
import nshGallery from "@/themes/nsh-gallery";
import winui from "@/themes/winui";

/** The themes the app offers: the platform's own look, or one look on every platform. */
export const THEMES = ["native", "apple", "material", "winui", "nsh-gallery"] as const;
/** A theme the app offers. */
export type ThemeChoice = (typeof THEMES)[number];

/** Light, dark, or whichever the system shows. */
export const APPEARANCES = ["system", "light", "dark"] as const;
/** An appearance the app offers. */
export type Appearance = (typeof APPEARANCES)[number];

/** The languages the app is written in (`locales/`), or `device`: the device's own. */
export const LANGUAGES = ["device", "en", "zh", "zh-Hant", "ja", "ko", "de", "fr", "es"] as const;
/** A language the app offers. */
export type Language = (typeof LANGUAGES)[number];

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

/** The theme chosen. */
export const theme = signal<ThemeChoice>("native");
/** The appearance chosen. */
export const appearance = signal<Appearance>("system");
/** The language chosen. */
export const language = signal<Language>("device");

/** The theme each choice draws in. */
function themeOf(choice: ThemeChoice): AppTheme {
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

/** Draws the app in `next` and keeps the choice. */
export function chooseTheme(next: ThemeChoice) {
  theme.set(next);
  selectTheme(themeOf(next));
  void Storage.setItem("theme", next);
}

/** Shows the app light, dark or as the system does, and keeps the choice. */
export function chooseAppearance(next: Appearance) {
  appearance.set(next);
  setColorScheme(next);
  void Storage.setItem("appearance", next);
}

/** Shows the app in `next`, or the device's language, and keeps the choice. */
export function chooseLanguage(next: Language) {
  language.set(next);
  setLocale(next === "device" ? null : next);
  void Storage.setItem("language", next);
}

/** `value` when it is one of `options`, else `fallback`: a stored entry the app no longer offers. */
function oneOf<T extends string>(options: readonly T[], value: string | null, fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

/**
 * Applies the platform's theme at once, before the first frame, then the choices kept from an
 * earlier run as storage answers. Call it before `mount`.
 */
export function applyPreferences() {
  selectTheme(nativeTheme());
  void Promise.all([
    Storage.getItem("theme"),
    Storage.getItem("appearance"),
    Storage.getItem("language"),
  ]).then(([kept, look, words]) => {
    const choice = oneOf(THEMES, kept, "native");
    if (choice !== "native") chooseTheme(choice);
    const shown = oneOf(APPEARANCES, look, "system");
    if (shown !== "system") chooseAppearance(shown);
    const tongue = oneOf(LANGUAGES, words, "device");
    if (tongue !== "device") chooseLanguage(tongue);
  });
}
