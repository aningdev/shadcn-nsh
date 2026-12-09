import { surface } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import { Pressable, ThemedSurface } from "../../../packages/ui";

/** Whether the theme gives `role` optics that read the pointer (`uniforms.light`). */
const lens = (role: Parameters<typeof surface>[0]) => {
  const effect = surface(role).effect;
  return effect !== null && "light" in effect.uniforms ? "light" : "none";
};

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
      {/* A frame with no lens wears no pointer handlers: the press under it is the pressable's. */}
      <Pressable accessibilityLabel="Well" onPress={() => presses.set(presses() + 1)}>
        <ThemedSurface role="inset" testID="well-face">
          <Text>Drawer</Text>
        </ThemedSurface>
      </Pressable>
      <Text>{`well-lens ${lens("inset")}`}</Text>
      <Text>{`pressed ${presses()}`}</Text>
      <Text>after</Text>
    </View>
  );
}

mount(App);
