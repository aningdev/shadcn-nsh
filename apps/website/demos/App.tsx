// The docs site's player: one NSH app that hosts the component demos. The hosted page names the
// demo (`scripts/player-options.ts`): `?demo=<id>` at the start, stored in NSH Storage under
// `demo`, and a `demo` event when the docs move to another component. A demo's module is imported
// on demand through the table `catalog.generated.ts` holds, so a page downloads only the app and
// the demos it shows. Without a page that names one (running this file with `nsh run`, or the
// player's bare page) it lists the demos.
//
// Every demo ends in `demo-entry.ts`'s `runDemo(App)`, so imported here it hands its App over
// instead of mounting itself; an id with no demo says so.
import { colors } from "@shadcn-nsh/theme";
import type { Component } from "nsh";
import { host, mount, signal, Storage, Text, View } from "nsh";

import { componentIds, demoLoaders } from "./catalog.generated";
import { loadDemo } from "./demo-entry";

/** The directory list shown when the page names no demo. */
function Index() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: 20, gap: 8 }}>
      <Text style={{ fontSize: 22, fontWeight: "700", color: colors.foreground }}>Demos</Text>
      {componentIds.map((name) => (
        <Text style={{ fontSize: 15, color: colors.mutedForeground }}>{name}.tsx</Text>
      ))}
    </View>
  );
}

/** Says why a demo is not shown. */
function Notice(props: { text: string }) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.background,
        padding: 20,
      }}
    >
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{props.text}</Text>
    </View>
  );
}

/** The demos loaded so far: a module hands its App over only the first time it is imported. */
const loaded = new Map<string, Component>();

async function screenOf(id: string): Promise<Component> {
  const known = loaded.get(id);
  if (known) return known;
  const load = demoLoaders[id];
  if (!load) return () => <Notice text={`No demo named “${id}”`} />;
  try {
    const Screen = await loadDemo(load);
    loaded.set(id, Screen);
    return Screen;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return () => <Notice text={`The demo could not load: ${reason}`} />;
  }
}

function App() {
  // The one screen on show, as a list so that a new demo is a new row: the last one is torn down.
  // Empty until the first demo is ready: the first painted frame must be the demo's own theme, not
  // a loading screen in the player's build-time colors (check:palette).
  const screens = signal<{ id: string; Screen: Component }[]>([]);
  let shown: string | undefined;
  let wanted: string | undefined;
  let opening = false;

  // One import at a time (`loadDemo` takes the App of whichever module runs), and the last demo
  // asked for wins. The demo on show stays until the next one is ready.
  async function open(id: string) {
    wanted = id;
    if (opening) return;
    opening = true;
    while (wanted !== undefined && wanted !== shown) {
      const next: string = wanted;
      const Screen = await screenOf(next);
      if (next !== wanted) continue;
      shown = next;
      screens.set([{ id: next, Screen }]);
    }
    opening = false;
  }

  async function start() {
    let first: string | null = null;
    try {
      first = await Storage.getItem("demo");
    } catch {}
    if (first) await open(first);
    else if (wanted === undefined) screens.set([{ id: "", Screen: Index }]);
  }

  host.on<string>("demo", (id) => void open(id));
  void start();

  return (
    <Each of={screens()} key={(screen) => screen.id}>
      {(screen) => {
        const { Screen } = screen();
        return <Screen />;
      }}
    </Each>
  );
}

mount(App);
