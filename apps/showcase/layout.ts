// The shell's layout, one rule for the shell and the scenes that size to it: when the window takes
// the desktop layout, and how wide the demo pane beside the sidebar is (measured, so a hidden
// sidebar or a resize is read as it is).
import { computed, platform, signal, windowSize } from "nsh";

/** The sidebar's width, as the official gallery has it. */
export const SIDEBAR = 232;

/** Whether the window takes the desktop layout: a sidebar of demos and the chosen one beside it.
 * Desktops and the web from 700 pt wide, other platforms from 900 — the phone layout below. */
export const desktop = computed(() => windowSize().width >= (platform.desktop ? 700 : 900));

const measured = signal(0);

/** The demo pane reports its width here as it lays out. */
export const setPaneWidth = (width: number) => measured.set(width);

/** The width a demo draws into: the measured pane on a desktop, the window on a phone. Read it
 * where it decides a layout, so a resize redraws. */
export const paneWidth = () => (desktop() && measured() > 0 ? measured() : windowSize().width);
