// AdaptiveNav: the same destinations and stacks in the frame the window calls for: a sidebar in a
// regular window, tabs or a drawer in a compact one. The buttons pin a frame, as `form` does.
import { Archive, House, Inbox } from "lucide";
import { mount, signal, Text, View } from "nsh";

import { AdaptiveNav, type AdaptiveNavForm } from "@/packages/ui/adaptive-nav";
import { Button } from "@/packages/ui/button";
import { createNavStack, NavPage, NavStack } from "@/packages/ui/nav-stack";
import type { NavDestination } from "@/packages/ui/nav-tabs";

import { DemoCard, DemoPage, DemoSection } from "./kit";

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
const shown = signal("home");
const form = signal<AdaptiveNavForm | undefined>(undefined);

function App() {
  return (
    <DemoPage title="AdaptiveNav">
      <DemoCard>
        <DemoSection title="Example" axis="block">
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            <Button variant="outline" onPress={() => form.set(undefined)}>
              The window's
            </Button>
            <Button variant="outline" onPress={() => form.set("columns")}>
              Sidebar
            </Button>
            <Button variant="outline" onPress={() => form.set("tabs")}>
              Tabs
            </Button>
            <Button variant="outline" onPress={() => form.set("drawer")}>
              Drawer
            </Button>
          </View>
          <View style={{ height: 420 }}>
            <AdaptiveNav
              destinations={destinations}
              value={shown()}
              onValueChange={(id) => shown.set(id)}
              stackOf={stackOf}
              form={form()}
              sidebarTitle="Mail"
            >
              {(destination) => (
                <NavStack state={stackOf(destination.id)}>
                  {(route) => (
                    <NavPage title={destination.title}>
                      <View style={{ padding: 16, gap: 8, alignItems: "flex-start" }}>
                        <Text>{`Page ${route.depth + 1} of ${destination.title}`}</Text>
                        <Button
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
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

mount(App);
