// What `nsh-system-controls` draws on the platforms without its controls: nothing. The module
// itself shows nothing on macOS, Windows, Linux and the web (its README: "it takes no room and
// shows nothing"), and this repository draws the `system-*` components' fallbacks there, so this
// file stands in for the module where the repo builds them — the docs demos and the gallery —
// without taking on the Rust build the module's install brings.
//
// The apps that install a `system-*` item install the real module (`nshDependencies`), and their
// builds never read this file: only `apps/website/demos/nsh.json` and `apps/gallery/tests/nsh.json`
// alias `nsh-system-controls` here, and `types/system-controls.d.ts` gives it its types.
import type { JSX } from "nsh";

/** Renders nothing: the platform has no such control. */
export function Switch(): JSX.Element | null {
  return null;
}

/** Renders nothing: the platform has no such control. */
export function SegmentedControl(): JSX.Element | null {
  return null;
}

/** Renders nothing: the platform has no such control. */
export function DateTimePicker(): JSX.Element | null {
  return null;
}
