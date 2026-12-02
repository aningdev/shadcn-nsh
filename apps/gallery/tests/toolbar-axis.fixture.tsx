import { keymap, mount, signal, Text, View } from "nsh";

import { Button, Toolbar } from "../../../packages/ui";

function App() {
  const vertical = signal(false);
  const first = signal(0);
  const second = signal(0);
  // A key turns the bar without moving the focus, which a press outside it would.
  keymap.bind("mod+t", () => vertical.set(!vertical()));
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{() => `axis ${vertical() ? "vertical" : "horizontal"}`}</Text>
      <Text>{() => `first ${first()} second ${second()}`}</Text>
      <Toolbar accessibilityLabel="Turning" axis={vertical() ? "vertical" : "horizontal"}>
        <Button accessibilityLabel="First" variant="ghost" onPress={() => first.set(first() + 1)}>
          First
        </Button>
        <Button
          accessibilityLabel="Second"
          variant="ghost"
          onPress={() => second.set(second() + 1)}
        >
          Second
        </Button>
      </Toolbar>
    </View>
  );
}

mount(App);
