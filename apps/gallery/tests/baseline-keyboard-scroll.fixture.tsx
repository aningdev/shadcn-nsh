import { keyboardFrame, mount, Scroll, signal, Text, View } from "nsh";

import { Input } from "../../../packages/ui";

const rows = Array.from({ length: 20 }, (_, i) => `Line ${i + 1}`);

function App() {
  const scrolled = signal(0);
  return (
    <View style={{ flex: 1 }}>
      <Text>{() => `kb=${Math.round(keyboardFrame().height)}`}</Text>
      <Text>{`scrolled=${scrolled()}`}</Text>
      <Scroll
        testID="page-scroll"
        accessibilityLabel="Page"
        keyboardDismissMode="on-drag"
        onScroll={(event) => scrolled.set(Math.round(event.offset.y))}
        style={{ height: 200, flexGrow: 0, minHeight: 0 }}
      >
        <View style={{ gap: 4, padding: 12 }}>
          <Input testID="scrolled-input" placeholder="In the scroll" />
          <Each of={rows}>{(line) => <Text>{line()}</Text>}</Each>
        </View>
      </Scroll>
      <View testID="bottom-bar" style={{ height: 40, marginBottom: "env(keyboard-inset-height)" }}>
        <Text>Bottom bar</Text>
      </View>
    </View>
  );
}

mount(App);
