// The showcase's theme, chosen in the app and kept in its storage: which palette it draws in
// (`PALETTES` of `apps/website/demos/palettes.ts`, the one list both sides share), where its
// primary comes from (the palette's own, the system accent, or a colour of `ACCENT_COLORS`), and which
// appearance (the system's, or light or dark whatever it shows). All switch live — `selectTheme`
// for the palette and the accent, `setColorScheme` for the appearance — so no reload is ever needed.
//
// The start-up palette follows the docs demos' approach (`apps/website/demos/apply-palette.ts`):
// the choice in this app's storage, applied as the app starts, the page hidden until it is in so
// no visitor sees a frame of the build-time theme — and a page that carries the website's palette
// key (same origin, so the entry the site keeps for the docs demos is this page's localStorage
// too) starts in that palette when the app has none of its own.
import {
  defineTheme,
  declareWindowBackdrop,
  selectTheme,
  windowBackdrop,
  withSystemAccent,
  type AccentSource,
  type AppTheme,
} from "@shadcn-nsh/theme";
import { accentColor, effect, platform, setColorScheme, signal } from "nsh";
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

/** Where the app keeps the accent choice (an `Accent`; none follows the palette). */
const ACCENT_KEY = "accent";

/** The colours offered as the primary, to see every palette's styles under another accent. */
export const ACCENT_COLORS = [
  { id: "blue", label: "Blue", color: "#007aff" }, // color: an accent the user picks
  { id: "purple", label: "Purple", color: "#af52de" }, // color: an accent the user picks
  { id: "pink", label: "Pink", color: "#ff2d55" }, // color: an accent the user picks
  { id: "red", label: "Red", color: "#e5342b" }, // color: an accent the user picks
  { id: "orange", label: "Orange", color: "#ff9500" }, // color: an accent the user picks
  { id: "yellow", label: "Yellow", color: "#ffcc00" }, // color: an accent the user picks
  { id: "green", label: "Green", color: "#28a745" }, // color: an accent the user picks
  { id: "graphite", label: "Graphite", color: "#6e6e73" }, // color: an accent the user picks
] as const;

/** Where the primary comes from: the palette's own, the system accent, or one of `ACCENT_COLORS`. */
export type Accent = AccentSource | (typeof ACCENT_COLORS)[number]["id"];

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

/** The accent chosen in the menu; `null` keeps the palette's own (`AppTheme.spec.accent`). */
const accentChoice = signal<Accent | null>(null);

/** The chosen palette's theme as it ships, once loaded; `null` until then. */
const paletteBase = signal<AppTheme | null>(null);

/** Where the primary comes from now: the menu's choice, else the palette's own. */
export const accent = (): Accent => accentChoice() ?? paletteBase()?.spec.accent ?? "theme";

/**
 * Whether the system accent can show anything: the theme runtime reads the platform's accent only
 * off the web, and NSH reports none on iOS and in the terminal (`packages/theme/runtime/state.ts`).
 */
export const systemAccentShown = () => platform.os !== "web" && accentColor() !== null;

/** `theme` with its primary taken from `source`. */
const sourced = (theme: AppTheme, source: AccentSource) =>
  defineTheme({ id: theme.id, label: theme.label, extends: theme.spec, accent: source });

/** A palette's theme with its primary taken from `from`, made once per theme and accent. */
const retinted = new WeakMap<AppTheme, Partial<Record<Accent, AppTheme>>>();
function withAccent(theme: AppTheme, from: Accent): AppTheme {
  if (theme.spec.accent === from) return theme;
  const made = retinted.get(theme) ?? {};
  const picked = ACCENT_COLORS.find((entry) => entry.id === from);
  // A picked colour goes through the system accent's own derivation (label, readable ink, ring,
  // tint), then stands as the theme's own primary so the platform's accent does not replace it.
  made[from] ??= picked
    ? sourced(withSystemAccent(sourced(theme, "system"), picked.color), "theme")
    : sourced(theme, from as AccentSource);
  retinted.set(theme, made);
  return made[from];
}

/** Draws `id`'s theme under the accent chosen; the build-time theme as it ships is `null`. */
function apply(id: PaletteId, theme: AppTheme) {
  paletteBase.set(theme);
  const effective = withAccent(theme, accent());
  selectTheme(id === "nsh-gallery" && effective === theme ? null : effective);
}

/** Takes the primary from `next` in every palette, and keeps the choice. */
export function chooseAccent(next: Accent) {
  accentChoice.set(next);
  void Storage.setItem(ACCENT_KEY, next);
  const id = palette();
  const theme = paletteBase();
  if (theme) apply(id, theme);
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

/** Draws the app in `id` while it runs and keeps the choice; `nsh-gallery` is the build-time theme,
 * so it keeps no entry. */
export function choosePalette(id: PaletteId) {
  palette.set(id);
  void paletteTheme(id).then((theme) => {
    // Another choice arrived while this one is loading: it applies its own.
    if (palette() === id) apply(id, theme);
  });
  if (id === "nsh-gallery") void Storage.removeItem(PALETTE_KEY);
  else void Storage.setItem(PALETTE_KEY, id);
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

/** An accent this app offers, else null. */
function accentOf(stored: string | null): Accent | null {
  if (stored === "theme" || stored === "system") return stored;
  return ACCENT_COLORS.find((entry) => entry.id === stored)?.id ?? null;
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

    // An accent kept from an earlier run; none follows the palette.
    const keptAccent = await Storage.getItem(ACCENT_KEY);
    accentChoice.set(accentOf(keptAccent));

    const theme = await paletteTheme(start);
    apply(start, theme);
    themed = start !== "nsh-gallery" || accent() !== theme.spec.accent;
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
