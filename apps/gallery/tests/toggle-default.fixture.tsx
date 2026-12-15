import { mount, signal, Text, View } from "nsh";

import { Toggle } from "../../../packages/ui";

function App() {
  const changes = signal<string[]>([]);
  return (
    <View style={{ padding: 20, gap: 12 }}>
      <Toggle
        testID="on"
        defaultPressed
        onPressedChange={(pressed) => changes.set([...changes(), `on:${pressed}`])}
      >
        On
      </Toggle>
      <Toggle
        testID="off"
        defaultPressed={false}
        onPressedChange={(pressed) => changes.set([...changes(), `off:${pressed}`])}
      >
        Off
      </Toggle>
      <Toggle testID="pressed-wins" pressed defaultPressed={false}>
        Pressed wins
      </Toggle>
      <Text>{`changes=${changes().join("|")}`}</Text>
    </View>
  );
}

mount(App);
