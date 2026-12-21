// The docs site's player: one NSH app that hosts the component demos. The hosted page names the
// demo it shows with `?demo=<id>`, which its head script stores in NSH Storage under `demo`
// (`scripts/player-options.ts`); the demo's module is then imported on demand through the table
// `catalog.generated.ts` holds, so a page downloads only the app and that demo's chunk. Without a
// `demo` key (running this file with `nsh run`, or the player's bare page) it lists the demos.
//
// Every demo ends in `demo-entry.ts`'s `runDemo(App)`, so imported here it hands its App over
// instead of mounting itself; an id with no demo says so.
import { colors } from "@shadcn-nsh/theme";
import type { Component } from "nsh";
import { mount, signal, Storage, Text, View } from "nsh";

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

function App() {
  const state = signal<"starting" | "index" | "loading" | "unavailable" | "ready" | "failed">(
    "starting",
  );
  const requested = signal("");
  const loaded = signal<Component | undefined>(undefined);
  const failure = signal("");
  let started = false;

  async function start() {
    let id: string | null = null;
    try {
      id = await Storage.getItem("demo");
    } catch {}
    if (!id) {
      state.set("index");
      return;
    }
    requested.set(id);
    const load = demoLoaders[id];
    if (!load) {
      state.set("unavailable");
      return;
    }
    state.set("loading");
    try {
      loaded.set(await loadDemo(load));
      state.set("ready");
    } catch (error) {
      failure.set(error instanceof Error ? error.message : String(error));
      state.set("failed");
    }
  }

  if (!started) {
    started = true;
    void start();
  }

  function Loaded() {
    const Screen = loaded()!;
    return <Screen />;
  }

  // Nothing is drawn while the demo module loads: the first painted frame must be the demo's
  // own theme, not a loading screen in the player's build-time colors (check:palette).
  return (
    <>
      <If when={state() === "index"}>
        <Index />
      </If>
      <If when={state() === "ready"}>
        <Loaded />
      </If>
      <If when={state() === "unavailable" || state() === "failed"}>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.background,
            padding: 20,
          }}
        >
          <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
            {state() === "unavailable"
              ? `No demo named “${requested()}”`
              : `The demo could not load: ${failure()}`}
          </Text>
        </View>
      </If>
    </>
  );
}

mount(App);
