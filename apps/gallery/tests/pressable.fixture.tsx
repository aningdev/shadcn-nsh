import { mount, signal, Text, View } from "nsh";

import { Pressable, Surface } from "../../../packages/ui";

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
      {/* A frame under a pressable lets the press through to the pressable. */}
      <Pressable accessibilityLabel="Well" onPress={() => presses.set(presses() + 1)}>
        <Surface role="inset" testID="well-face">
          <Text>Drawer</Text>
        </Surface>
      </Pressable>
      <Text>{`pressed ${presses()}`}</Text>
      <Text>after</Text>
    </View>
  );
}

mount(App);
