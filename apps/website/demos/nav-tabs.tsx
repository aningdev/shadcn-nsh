// NavTabs: an app's sections as data, each with its own stack, and the tab bar at the foot. In a
// browser the bar is drawn in the theme; on iOS and Android it is the system's. Pressing the tab
// shown takes its stack back to its first page.
import { Archive, House, Inbox } from "lucide";
import { signal, Text, View } from "nsh";

import { Button } from "@/packages/ui/button";
import { createNavStack, NavPage, NavStack } from "@/packages/ui/nav-stack";
import { NavTabs, type NavDestination } from "@/packages/ui/nav-tabs";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";

const unread = signal(3);
const destinations = (): NavDestination[] => [
  { id: "home", title: "Home", icon: House, symbol: "house", selectedSymbol: "house.fill" },
  {
    id: "inbox",
    title: "Inbox",
    icon: Inbox,
    symbol: "tray",
    selectedSymbol: "tray.fill",
    ...(unread() > 0 ? { badge: String(unread()) } : {}),
  },
  { id: "archive", title: "Archive", icon: Archive, symbol: "archivebox", disabled: true },
];

type Route = { depth: number };
const stacks = new Map(
  ["home", "inbox", "archive"].map((id) => [id, createNavStack<Route>([{ depth: 0 }])]),
);
const stackOf = (id: string) => stacks.get(id)!;
const shown = signal("home");
const last = signal("none");

function App() {
  return (
    <DemoPage title="NavTabs">
      <DemoCard>
        <DemoSection title="Example" axis="block">
          <View style={{ height: 420, gap: 8 }}>
            <Text class="text-foreground">{`Last: ${last()}`}</Text>
            <NavTabs
              destinations={destinations()}
              value={shown()}
              onValueChange={(id, details) => {
                last.set(`${id} (${details.reason})`);
                if (details.reason === "reselect") stackOf(id).popToRoot();
                else shown.set(id);
              }}
            >
              {(destination) => (
                <NavStack state={stackOf(destination.id)}>
                  {(route) => (
                    <NavPage title={`${destination.title} ${route.depth || ""}`.trim()}>
                      <View style={{ padding: 16, gap: 8, alignItems: "flex-start" }}>
                        <Button
                          onPress={() => stackOf(destination.id).push({ depth: route.depth + 1 })}
                        >
                          Open a page
                        </Button>
                        <Button variant="outline" onPress={() => unread.set(0)}>
                          Mark all read
                        </Button>
                      </View>
                    </NavPage>
                  )}
                </NavStack>
              )}
            </NavTabs>
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
