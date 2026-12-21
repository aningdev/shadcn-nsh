// How a demo starts: alone (`nsh run apps/website/demos/button.tsx`) it mounts itself; in the player
// (`App.tsx`) it hands its App to the player instead, which draws it. Every demo ends with
// `runDemo(App)`, so the same file runs by itself and loads as a chunk of the player's bundle.
import { type Component, mount } from "nsh";

/** Who takes a demo's App instead of the demo mounting itself; unset, `runDemo` mounts it. */
let host: ((App: Component) => void) | undefined;

/** Runs a demo's App: mounted as the page's app, or handed to the host while one is set. */
export function runDemo(App: Component): void {
  if (host) host(App);
  else mount(App);
}

/**
 * Imports a demo for the player, which receives the App the demo registers through `runDemo`
 * instead of the demo mounting itself. `load` is an `import()` of the demo module. The host is
 * put back whatever the import does, so importing a demo outside the player runs it as usual.
 */
export async function loadDemo(load: () => Promise<unknown>): Promise<Component> {
  let registered: Component | undefined;
  const previous = host;
  host = (App) => {
    registered = App;
  };
  try {
    await load();
  } finally {
    host = previous;
  }
  if (!registered) throw new Error("The demo did not hand its App to the player");
  return registered;
}
