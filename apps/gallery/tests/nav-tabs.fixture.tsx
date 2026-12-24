// Gallery fixture for NavTabs: three destinations as data, one disabled, each with content that
// counts its own presses and its mounts, so a test sees each kept while another tab shows.
import { Archive, House, Inbox } from "lucide";
import { mount, signal, Text, View } from "nsh";

import { Button, type NavDestination, NavTabs } from "../../../packages/ui";

const destinations: NavDestination[] = [
  { id: "home", title: "Home", icon: House, symbol: "house", selectedSymbol: "house.fill" },
  { id: "inbox", title: "Inbox", icon: Inbox, symbol: "tray", badge: "3" },
  { id: "archive", title: "Archive", icon: Archive, symbol: "archivebox", disabled: true },
];

const last = signal("none");
const mounts = signal(0);

function Section(props: { title: string }) {
  mounts.set(mounts() + 1);
  const presses = signal(0);
  return (
    <View style={{ flex: 1, padding: 16, gap: 8 }}>
      <Text>{`${props.title} body`}</Text>
      <Button testID={`count-${props.title}`} onPress={() => presses.set(presses() + 1)}>
        {`${props.title} presses: ${presses()}`}
      </Button>
    </View>
  );
}

function App() {
  return (
    <View style={{ flex: 1 }}>
      <Text>{`last: ${last()}`}</Text>
      <Text>{`mounts: ${mounts()}`}</Text>
      <NavTabs
        testID="tabs"
        destinations={destinations}
        onValueChange={(id, details) => last.set(`${id} ${details.reason}`)}
      >
        {(destination) => <Section title={destination.title} />}
      </NavTabs>
    </View>
  );
}

mount(App);
