// The window's material follows the theme on the desktops that draw one (macOS's visual effect
// materials; Windows 11's Mica, Mica Alt and Acrylic).
import { effect, platform } from "nsh";
import { currentWindow, isAvailable as hasWindow } from "nsh/desktop";

import { declareWindowBackdrop, windowBackdrop } from "@/lib/ui/theme";

// What `nsh.json` declares: Windows needs a material at window creation to change it later.
declareWindowBackdrop("sidebar");

/** Whether this desktop draws a material behind a window's content; elsewhere a window that asks for
 * one paints its own background. */
export const drawsWindowMaterial = platform.os === "macos" || platform.os === "windows";

/**
 * Keeps the window material in step with the active theme. Call it while the app root renders:
 * `currentWindow` throws outside a render (after an `await`, in a handler).
 */
export function followWindowBackdrop() {
  if (!drawsWindowMaterial || !hasWindow) return;
  const win = currentWindow();
  effect(() => win.set({ backdrop: windowBackdrop() }));
}
