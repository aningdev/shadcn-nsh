// Gallery fixture for NavColumns: the destinations in a sidebar, the chosen one's stack beside it.
// Each destination keeps a stack state of its own, so a destination chosen again shows its pages.
import { House, Inbox } from "lucide";
import { mount, signal, Text, View } from "nsh";

import {
  Button,
  createNavStack,
  NavColumns,
  type NavDestination,
  NavStack,
  SplitViewDetail,
} from "../../../packages/ui";

const destinations: NavDestination[] = [
  { id: "home", title: "Home", icon: House },
  { id: "inbox", title: "Inbox", icon: Inbox, badge: "3" },
];

type Route = { name: "list" } | { name: "item" };
const stacks = {
  home: createNavStack<Route>([{ name: "list" }]),
  inbox: createNavStack<Route>([{ name: "list" }]),
};
const value = signal("home");
const last = signal("none");

function App() {
  return (
    <View style={{ flex: 1 }}>
      <Text>{`last: ${last()}`}</Text>
      <NavColumns
        testID="columns"
        destinations={destinations}
        value={value()}
        onValueChange={(id, details) => {
          last.set(`${id} ${details.reason}`);
          value.set(id);
        }}
        sidebarTitle="Mail"
      >
        {(destination) => {
          const nav = stacks[destination.id as keyof typeof stacks];
          return (
            <NavStack state={nav}>
              {(route) => (
                <SplitViewDetail title={destination.title}>
                  <View style={{ padding: 16, gap: 8 }}>
                    <Text>{`${destination.title} ${route.name}`}</Text>
                    <Button
                      testID={`open-${destination.id}`}
                      onPress={() => nav.push({ name: "item" })}
                    >
                      Open
                    </Button>
                  </View>
                </SplitViewDetail>
              )}
            </NavStack>
          );
        }}
      </NavColumns>
    </View>
  );
}

mount(App);
