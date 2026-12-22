// The Theme Studio's live state: the configuration the inspector edits, the appearance it is shown
// in, the chosen inspector category and preview, and the error of a theme that could not be
// applied. Every commit applies the sparse patch with `selectTheme(defineTheme(...))` and keeps
// the configuration in the app's storage (`config`).
//
// The start-up configuration follows the showcase app (`apps/showcase/lib/theme.ts`): the page is
// hidden until the stored theme is in, so no visitor sees a frame of the build-time theme.
import { defineTheme, selectTheme } from "@shadcn-nsh/theme";
import { setColorScheme, signal, Storage } from "nsh";

import {
  baseSpecOf,
  defaultConfig,
  parseConfig,
  resetSection as clearSection,
  toPatch,
  type ConfigSection,
  type StudioConfig,
} from "./config";

/** Where the app keeps the configuration and the appearance (`nsh.json`'s id prefixes them). */
export const CONFIG_KEY = "config";
export const APPEARANCE_KEY = "appearance";

export type Appearance = "system" | "light" | "dark";

export type Category = "colors" | "shape" | "surfaces" | "motion" | "fonts";
export type PreviewView = "app" | "components" | "surfaces";

export const CATEGORIES: readonly Category[] = ["colors", "shape", "surfaces", "motion", "fonts"];

export const config = signal<StudioConfig>(defaultConfig());
export const appearance = signal<Appearance>("system");
export const error = signal<string | null>(null);
export const category = signal<Category>("colors");
export const preview = signal<PreviewView>("app");

let previousPreview: PreviewView = "app";
let autoSurfaces = false;

/** Applies `next` live; a theme error is kept in `error` instead of crashing the app. */
function applyTheme(next: StudioConfig): boolean {
  try {
    selectTheme(defineTheme(toPatch(next, baseSpecOf(next.base))));
    error.set(null);
    return true;
  } catch (caught) {
    error.set(caught instanceof Error ? caught.message : String(caught));
    return false;
  }
}

function persistConfig(next: StudioConfig) {
  Storage.setItem(CONFIG_KEY, JSON.stringify(next)).catch(() => {});
}

/** Commits a configuration: state, live theme, stored JSON. */
export function updateConfig(next: StudioConfig) {
  config.set(next);
  applyTheme(next);
  persistConfig(next);
}

/** Returns the configuration to its default (`nsh-gallery`, every override inherited). */
export function resetConfig() {
  updateConfig(defaultConfig());
}

/** Clears only one section's overrides, leaving every other section untouched. */
export function resetSection(section: ConfigSection) {
  updateConfig(clearSection(config(), section));
}

/** Clears one continuous seed override. */
export function resetSeed(key: "radius" | "controlHeight" | "duration") {
  const current = config();
  if (!current.seeds) return;
  const seeds = { ...current.seeds };
  delete seeds[key];
  const next: StudioConfig = { ...current };
  if (Object.keys(seeds).length === 0) delete next.seeds;
  else next.seeds = seeds;
  updateConfig(next);
}

/** Chooses an inspector category; Surfaces previews the surface board until the category leaves. */
export function setCategory(next: Category) {
  const previous = category();
  category.set(next);
  if (next === "surfaces") {
    if (previous !== "surfaces" && preview() !== "surfaces") {
      previousPreview = preview();
      preview.set("surfaces");
      autoSurfaces = true;
    }
  } else if (previous === "surfaces" && preview() === "surfaces" && autoSurfaces) {
    preview.set(previousPreview);
    autoSurfaces = false;
  }
}

/** Picks a preview view by hand; the inspector no longer restores the earlier view. */
export function setPreview(next: PreviewView) {
  preview.set(next);
  autoSurfaces = false;
}

/** Shows the app in `next` and keeps the choice. */
export function setAppearance(next: Appearance) {
  appearance.set(next);
  setColorScheme(next);
  Storage.setItem(APPEARANCE_KEY, next).catch(() => {});
}

/** `#app`, the element the player draws an app into. */
type Frame = { style: { visibility: string } };

type Window = {
  document?: { getElementById(id: string): Frame | null };
  requestAnimationFrame?(callback: () => void): number;
};

const view = globalThis as unknown as Window & { parent?: Window };

const page = ((): { frame: Frame; window: Window } | null => {
  for (const window of [view.parent, view]) {
    const frame = window?.document?.getElementById("app");
    if (window && frame) return { frame, window };
  }
  return null;
})();

if (page) page.frame.style.visibility = "hidden";

void start();

async function start() {
  let themed = false;
  try {
    const [storedConfig, storedAppearance] = await Promise.all([
      Storage.getItem(CONFIG_KEY),
      Storage.getItem(APPEARANCE_KEY),
    ]);

    let parsed = defaultConfig();
    if (storedConfig !== null) {
      try {
        parsed = parseConfig(JSON.parse(storedConfig));
      } catch {
        parsed = defaultConfig();
      }
    }

    const chosen: Appearance =
      storedAppearance === "light" || storedAppearance === "dark" ? storedAppearance : "system";

    config.set(parsed);
    appearance.set(chosen);
    setColorScheme(chosen);
    themed = applyTheme(parsed);
  } finally {
    show(themed);
  }
}

/** Shows `#app`, once the theme has been drawn when one was applied: `selectTheme` reaches the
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

function twoFrames() {
  const frames = page?.window.requestAnimationFrame
    ? (callback: () => void) => page.window.requestAnimationFrame!(callback)
    : requestAnimationFrame;
  return new Promise<void>((resolve) => {
    frames(() => frames(() => resolve()));
  });
}
