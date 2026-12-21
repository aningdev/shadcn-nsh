// NavDrawer: the destinations in a panel that slides in from the start edge over the page. The
// page's menu button opens it; a row, the backdrop, Escape or a drag toward the edge closes it.
import { Archive, House, Inbox } from "lucide";
import { signal, Text, View } from "nsh";

import { Button } from "@/packages/ui/button";
import { NavDrawer } from "@/packages/ui/nav-drawer";
import type { NavDestination } from "@/packages/ui/nav-tabs";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";

const destinations: NavDestination[] = [
  { id: "home", title: "Home", icon: House },
  { id: "inbox", title: "Inbox", icon: Inbox, badge: "3" },
  { id: "archive", title: "Archive", icon: Archive, disabled: true },
];

const shown = signal("home");
const open = signal(false);

function App() {
  return (
    <DemoPage title="NavDrawer">
      <DemoCard>
        <DemoSection title="Example" axis="block">
          <View style={{ height: 360 }}>
            <NavDrawer
              destinations={destinations}
              value={shown()}
              onValueChange={(id) => shown.set(id)}
              open={open()}
              onOpenChange={(next) => open.set(next)}
              footer={<Text style={{ padding: 16 }}>Signed in as Ada</Text>}
            >
              <View style={{ flex: 1, padding: 16, gap: 8, alignItems: "flex-start" }}>
                <Text class="text-foreground">{`Showing ${shown()}`}</Text>
                <Button onPress={() => open.set(true)}>Open the menu</Button>
              </View>
            </NavDrawer>
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
