// Gallery fixture for NavDrawer: the destinations in a drawer over the page, opened by the app's
// own button and closed by a row, Escape, or a drag toward the edge. The last change is printed.
import { Inbox, House } from "lucide";
import { mount, signal, Text, View } from "nsh";

import { Button, NavDrawer, type NavDestination } from "../../../packages/ui";

const destinations: NavDestination[] = [
  { id: "home", title: "Home", icon: House },
  { id: "inbox", title: "Inbox", icon: Inbox, badge: "3" },
];

const value = signal("home");
const open = signal(false);
const last = signal("none");
const lastOpen = signal("none");

function App() {
  return (
    <NavDrawer
      testID="drawer"
      destinations={destinations}
      value={value()}
      onValueChange={(id, details) => {
        last.set(`${id} ${details.reason}`);
        value.set(id);
      }}
      open={open()}
      onOpenChange={(next, details) => {
        lastOpen.set(`${next ? "open" : "closed"} ${details.reason}`);
        open.set(next);
      }}
      footer={<Text>Account</Text>}
    >
      <View style={{ flex: 1, padding: 16, gap: 8 }}>
        <Text>{`page: ${value()}`}</Text>
        <Text>{`last: ${last()}`}</Text>
        <Text>{`open: ${lastOpen()}`}</Text>
        <Button testID="menu" onPress={() => open.set(true)}>
          Menu
        </Button>
      </View>
    </NavDrawer>
  );
}

mount(App);
