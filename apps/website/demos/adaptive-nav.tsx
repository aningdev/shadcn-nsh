// AdaptiveNav: the same destinations and stacks in the frame the window calls for: a sidebar in a
// regular window, tabs or a drawer in a compact one. The inspector pins a frame, as `form` does,
// and logs the destinations chosen.
import { Archive, House, Inbox } from "lucide";
import { signal, Text, View } from "nsh";

import { AdaptiveNav, type AdaptiveNavForm } from "@/packages/ui/adaptive-nav";
import { Button } from "@/packages/ui/button";
import { createNavStack, NavPage, NavStack } from "@/packages/ui/nav-stack";
import type { NavDestination } from "@/packages/ui/nav-tabs";

import { runDemo } from "./demo-entry";
import { DemoPage } from "./kit";
import { sectionSurface } from "./look";
import { Log, Panel, Segmented, Split, ui, wide } from "./stage";

const destinations: NavDestination[] = [
  { id: "home", title: "Home", icon: House, symbol: "house" },
  { id: "inbox", title: "Inbox", icon: Inbox, symbol: "tray", badge: "3" },
  { id: "archive", title: "Archive", icon: Archive, symbol: "archivebox" },
];

type Route = { depth: number };
const stacks = new Map(
  destinations.map((d) => [d.id, createNavStack<Route>([{ depth: 0 }])] as const),
);
const stackOf = (id: string) => stacks.get(id)!;

/** `auto` leaves the frame to the window; the others pin one. */
const forms = ["auto", "columns", "tabs", "drawer"] as const;
type Form = (typeof forms)[number];

function App() {
  const shown = signal("home");
  const form = signal<Form>("auto");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([...events(), line].slice(-8));

  return (
    <DemoPage title="Adaptive nav">
      <Text style={{ color: ui().muted }}>
        The frame follows the window: resize it, or pin a frame in the inspector
      </Text>
      <Split
        grow
        width={1040}
        inspector={
          <>
            <Panel title="form">
              <Segmented options={forms} value={form()} onChange={(next) => form.set(next)} />
            </Panel>
            <Log title="events" lines={events()} minHeight={96} />
          </>
        }
      >
        <View
          style={{
            height: wide() ? 420 : 460,
            width: "100%",
            maxWidth: "100%",
            ...sectionSurface(),
            overflow: "hidden",
          }}
        >
          <AdaptiveNav
            destinations={destinations}
            value={shown()}
            onValueChange={(id, details) => {
              shown.set(id);
              log(`onValueChange: ${id} (${details.reason})`);
            }}
            stackOf={stackOf}
            form={form() === "auto" ? undefined : (form() as AdaptiveNavForm)}
            sidebarTitle="Mail"
          >
            {(destination) => (
              <NavStack state={stackOf(destination.id)}>
                {(route) => (
                  <NavPage
                    title={route.depth === 0 ? destination.title : `Page ${route.depth + 1}`}
                  >
                    <View style={{ padding: 16, gap: 10, alignItems: "flex-start" }}>
                      <Text style={{ color: ui().muted }}>
                        {`${destination.title}, page ${route.depth + 1}. Each destination keeps a stack of its own.`}
                      </Text>
                      <Button
                        variant="outline"
                        onPress={() => stackOf(destination.id).push({ depth: route.depth + 1 })}
                      >
                        Open a page
                      </Button>
                    </View>
                  </NavPage>
                )}
              </NavStack>
            )}
          </AdaptiveNav>
        </View>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
