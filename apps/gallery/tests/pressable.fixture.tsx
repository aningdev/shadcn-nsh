import { mount, signal, Text, View } from "nsh";

import { Pressable } from "../../../packages/ui";

function App() {
  const presses = signal(0);
  return (
    <View>
      {/* A string child names the region for screen readers, as a button's label does. */}
      <Pressable accessibilityLabel="Retry" onPress={() => presses.set(presses() + 1)}>
        Retry
      </Pressable>
      <Pressable accessibilityLabel="Scaled" scale={0.8}>
        Scaled
      </Pressable>
      <Text>{`pressed ${presses()}`}</Text>
      <Text>after</Text>
    </View>
  );
}

mount(App);
