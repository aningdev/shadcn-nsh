// Gallery fixture for AdaptiveNav: the same destinations and stacks in the frame the window calls
// for, or the one `?compact=drawer` asks for. Each destination keeps a stack state of its own.
import { House, Inbox } from "lucide";
import { mount, signal, Text, View } from "nsh";

import {
  AdaptiveNav,
  AdaptiveNavContext,
  Button,
  createNavStack,
  type NavDestination,
  NavPage,
  NavStack,
} from "../../../packages/ui";

const destinations: NavDestination[] = [
  { id: "home", title: "Home", icon: House, symbol: "house" },
  { id: "inbox", title: "Inbox", icon: Inbox, symbol: "tray", badge: "3" },
];

type Route = { name: "list" } | { name: "item" };
const stacks = {
  home: createNavStack<Route>([{ name: "list" }]),
  inbox: createNavStack<Route>([{ name: "list" }]),
};
const stackOf = (id: string) => stacks[id as keyof typeof stacks];
const value = signal("home");
const last = signal("none");

/** The frame the page stands in, read from the context `AdaptiveNav` gives. */
function FrameProbe() {
  const form = AdaptiveNavContext();
  return <Text>{`frame: ${form?.() ?? "none"}`}</Text>;
}

function App() {
  return (
    <AdaptiveNav
      testID="nav"
      destinations={destinations}
      value={value()}
      onValueChange={(id, details) => {
        last.set(`${id} ${details.reason}`);
        value.set(id);
      }}
      stackOf={stackOf}
      compact="drawer"
      sidebarTitle="Mail"
    >
      {(destination) => (
        <NavStack state={stackOf(destination.id)}>
          {(route) => (
            <NavPage title={destination.title}>
              <View style={{ padding: 16, gap: 8 }}>
                <Text>{`${destination.title} ${route.name}`}</Text>
                <Text>{`last: ${last()}`}</Text>
                <FrameProbe />
                <Button
                  testID={`open-${destination.id}`}
                  onPress={() => stackOf(destination.id).push({ name: "item" })}
                >
                  Open
                </Button>
              </View>
            </NavPage>
          )}
        </NavStack>
      )}
    </AdaptiveNav>
  );
}

mount(App);
