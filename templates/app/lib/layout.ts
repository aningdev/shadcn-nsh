// Which shell the app shows, from the window it has. One rule for every platform, so a phone, a
// tablet, a desktop window and a browser tab each get the frame that fits them:
//
// - `sidebar`: a sidebar beside the page. A desktop window always (narrow windows fold the
//   sidebar away), and an iPad, an Android tablet or a browser at least `WIDE` points across.
// - `tabs`: one page at a time, with a tab bar at the bottom. A phone, and a narrow browser.
import { computed, platform, windowSize } from "nsh";

// platform: a browser counts as a desktop (`platform.desktop`) at any width; only a desktop app's
// own window keeps the sidebar however narrow it gets.
/** Whether the app has a desktop app's window: macOS, Windows or Linux, not a browser tab. */
const ownWindow = platform.desktop && platform.os !== "web";

/** Points across from which a phone-class platform shows the sidebar instead of the tab bar. */
export const WIDE = 900;

/** Points across under which a desktop window folds its sidebar away. */
export const NARROW_DESKTOP = 700;

/** The shell the app is in: a sidebar beside the page, or tabs along the bottom. */
export type Shell = "sidebar" | "tabs";

/** The shell for the window the app has now; it changes as the window is resized or turned. */
export const shell = computed<Shell>(() =>
  ownWindow || windowSize().width >= WIDE ? "sidebar" : "tabs",
);

/** Whether a desktop window is too narrow for the sidebar to stay open beside the page. */
export const narrowDesktop = computed(() => ownWindow && windowSize().width < NARROW_DESKTOP);
