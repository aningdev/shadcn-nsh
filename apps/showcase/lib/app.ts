// What this build's `nsh.json` says about links and updates. Both are read from the file the
// build bundled, so a release overlay that adds `"updater"` turns the update UI on without a
// second source of the scheme or the flag.
import app from "../nsh.json";

/** The app's first URL scheme (`nsh.json` `schemes`). Links the app opens use `<scheme>://`. */
export const appScheme: string = app.schemes[0] ?? "";

/** Whether this build names an update source. Absent, checks have nothing to ask. */
export const updatesConfigured = Object.prototype.hasOwnProperty.call(app, "updater");
