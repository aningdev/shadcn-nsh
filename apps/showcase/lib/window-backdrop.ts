// The window's material follows the theme on the desktops that draw one (macOS's visual effect
// materials; Windows 11's Mica, Mica Alt and Acrylic).
import { effect, platform } from "nsh";
import { currentWindow, isAvailable as hasWindow } from "nsh/desktop";

import { declareWindowBackdrop, windowBackdrop } from "@/lib/ui/theme";

// What `nsh.json` declares: Windows needs a material at window creation to change it later.
declareWindowBackdrop("sidebar");

/**
 * Keeps the window material in step with the active theme. Call it while the app root renders:
 * `currentWindow` throws outside a render (after an `await`, in a handler).
 */
export function followWindowBackdrop() {
  if ((platform.os !== "macos" && platform.os !== "windows") || !hasWindow) return;
  const win = currentWindow();
  effect(() => win.set({ backdrop: windowBackdrop() }));
}
