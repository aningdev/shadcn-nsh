// NavColumns: the same destinations as NavTabs, listed in a sidebar, the chosen one's stack beside
// it. Each destination keeps a stack state of its own, so choosing it again shows its pages.
import { Archive, House, Inbox } from "lucide";
import { signal, Text, View } from "nsh";

import { Button } from "@/packages/ui/button";
import { NavColumns } from "@/packages/ui/nav-columns";
import { createNavStack, NavStack } from "@/packages/ui/nav-stack";
import type { NavDestination } from "@/packages/ui/nav-tabs";
import { SplitViewDetail } from "@/packages/ui/split-view";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";

const destinations: NavDestination[] = [
  { id: "home", title: "Home", icon: House },
  { id: "inbox", title: "Inbox", icon: Inbox, badge: "3" },
  { id: "archive", title: "Archive", icon: Archive, disabled: true },
];

type Route = { depth: number };
const stacks = new Map(
  destinations.map((d) => [d.id, createNavStack<Route>([{ depth: 0 }])] as const),
);
const stackOf = (id: string) => stacks.get(id)!;
const shown = signal("home");

function App() {
  return (
    <DemoPage title="NavColumns">
      <DemoCard>
        <DemoSection title="Example" axis="block">
          <View style={{ height: 420 }}>
            <NavColumns
              destinations={destinations}
              value={shown()}
              onValueChange={(id) => shown.set(id)}
              sidebarTitle="Mail"
            >
              {(destination) => (
                <NavStack state={stackOf(destination.id)}>
                  {(route) => (
                    <SplitViewDetail title={destination.title}>
                      <View style={{ padding: 16, gap: 8, alignItems: "flex-start" }}>
                        <Text class="text-foreground">{`Page ${route.depth + 1} of ${destination.title}`}</Text>
                        <Button
                          onPress={() => stackOf(destination.id).push({ depth: route.depth + 1 })}
                        >
                          Open a page
                        </Button>
                      </View>
                    </SplitViewDetail>
                  )}
                </NavStack>
              )}
            </NavColumns>
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
