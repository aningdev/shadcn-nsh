// The showcase's theme, chosen in the app and kept in its storage: which palette it draws in
// (`PALETTES` of `apps/website/demos/palettes.ts`, the one list both sides share) and which
// appearance (the system's, or light or dark whatever it shows). Both switch live — `selectTheme`
// for the palette, `setColorScheme` for the appearance — so no reload is ever needed.
//
// The start-up palette follows the docs demos' approach (`apps/website/demos/apply-palette.ts`):
// the choice in this app's storage, applied as the app starts, the page hidden until it is in so
// no visitor sees a frame of the build-time theme — and a page that carries the website's palette
// key (same origin, so the entry the site keeps for the docs demos is this page's localStorage
// too) starts in that palette when the app has none of its own.
import { declareWindowBackdrop, selectTheme, windowBackdrop } from "@shadcn-nsh/theme";
import { effect, platform, setColorScheme, signal } from "nsh";
import { Storage } from "nsh";
import { currentWindow, isAvailable as hasWindow } from "nsh/desktop";

import demos from "@/apps/website/demos/nsh.json";
import { paletteTheme } from "@/apps/website/demos/palette-themes";
import { PALETTES, PALETTE_KEY, type PaletteId } from "@/apps/website/demos/palettes";

/** Where the app keeps the palette (`nsh.json`'s id prefixes it in the engine's entries). */
export const PALETTE_STORAGE = PALETTE_KEY;
/** Where the app keeps the appearance (`"system"`, `"light"` or `"dark"`). */
const APPEARANCE_KEY = "appearance";

/** Where the website keeps the docs demos' palette: `nsh:<the demos' id>:palette`
 * (`apps/website/src/lib/palette.ts` builds the same key). */
const SITE_PALETTE_KEY = `nsh:${demos.id}:${PALETTE_KEY}`;

/** The appearance the app is shown in: the system's, or light or dark whatever the system shows. */
export type Appearance = "system" | "light" | "dark";

/** The appearance chosen (the shell's icon menu, on a desktop or a phone). */
export const appearance = signal<Appearance>("system");

/** Shows the app in `next` and keeps the choice. */
export function setAppearance(next: Appearance) {
  appearance.set(next);
  setColorScheme(next);
  void Storage.setItem(APPEARANCE_KEY, next);
}

/** The palette chosen, as `palettes.ts` names it. */
export const palette = signal<PaletteId>("nsh-gallery");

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

/** Draws the app in `id` while it runs and keeps the choice; `nsh-gallery` needs no theme file. */
export function choosePalette(id: PaletteId) {
  palette.set(id);
  if (id === "nsh-gallery") {
    selectTheme(null);
    void Storage.removeItem(PALETTE_KEY);
    return;
  }
  void paletteTheme(id).then((theme) => {
    // Another choice arrived while this one is loading: it applies its own.
    if (palette() === id) {
      selectTheme(theme);
    }
  });
  void Storage.setItem(PALETTE_KEY, id);
}

/** `#app`, the element the player draws an app into. */
type Frame = { style: { visibility: string } };

/** A window, as far as this module needs one: its document's `#app`, its frames, and the storage
 * the site keeps the palette in. */
type Window = {
  document?: { getElementById(id: string): Frame | null };
  requestAnimationFrame?(callback: () => void): number;
  localStorage?: { getItem(key: string): string | null };
};

/** The app as the browser runs it: the page it is in (the player gives an app a page of its own, an
 * iframe, so the page carrying `#app` is usually the one around it), and the window itself when the
 * app runs in the page's own realm. Nothing on a native target. */
const view = globalThis as unknown as Window & { parent?: Window };

/** The page the app draws into: `#app` and the window that renders it — the window around the
 * app's, else its own. */
const page = ((): { frame: Frame; window: Window } | null => {
  for (const window of [view.parent, view]) {
    const frame = window?.document?.getElementById("app");
    if (window && frame) return { frame, window };
  }
  return null;
})();

/** The website's palette, if the page this app runs in has one chosen; none elsewhere. */
function sitePalette(): string | null {
  try {
    return view.localStorage?.getItem(SITE_PALETTE_KEY) ?? null;
  } catch {
    return null;
  }
}

/** A palette id a palette of ours answers, else null: an id nothing offers is as good as none. */
function paletteOf(stored: string | null): PaletteId | null {
  return PALETTES.find((p) => p.id === stored)?.id ?? null;
}

// The page is hidden before the app's first frame; `start` shows it once the palette is in. A
// native target has no page: nothing is hidden, and the app draws as soon as it mounts.
if (page) page.frame.style.visibility = "hidden";

void start();

/**
 * Applies the palette and the appearance the app starts in, then shows the page. `Storage.getItem`
 * answers a promise, so this runs while the app mounts; hiding `#app` is what keeps the build-time
 * theme off screen until it is in (`apps/website/demos/apply-palette.ts` does the same).
 */
async function start() {
  let themed = false;
  try {
    // The palette the app starts in: its own choice, else the website's, else the build-time theme.
    const own = await Storage.getItem(PALETTE_KEY);
    const start = paletteOf(own) ?? paletteOf(sitePalette()) ?? "nsh-gallery";
    palette.set(start);

    // An appearance kept from an earlier run (`"system"` when the entry is gone or unknown).
    const kept = await Storage.getItem(APPEARANCE_KEY);
    const chosen: Appearance = kept === "light" || kept === "dark" ? kept : "system";
    appearance.set(chosen);
    setColorScheme(chosen);

    if (start !== "nsh-gallery") {
      selectTheme(await paletteTheme(start));
      themed = true;
    }
  } finally {
    show(themed);
  }
}

/** Shows the page, once the theme has been drawn when one was chosen: `selectTheme` reaches the
 * views one render behind it, so two frames of the page that shows them. */
function show(themed: boolean) {
  if (!page) return;
  if (!themed) {
    page.frame.style.visibility = "";
    return;
  }
  void twoFrames().then(() => {
    page.frame.style.visibility = "";
  });
}

/** Resolves after two frames of the page that holds `#app`: the player's realm iframe is
 * `display: none`, and Firefox runs no `requestAnimationFrame` in a frame that is not rendered
 * (#428), so the app's own frames would never come. */
function twoFrames() {
  const frames = page?.window.requestAnimationFrame
    ? (callback: () => void) => page.window.requestAnimationFrame!(callback)
    : requestAnimationFrame;
  return new Promise<void>((resolve) => {
    frames(() => frames(() => resolve()));
  });
}
