import { mount, View } from "nsh";

import { Kbd, KbdGroup } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 10 }}>
      <KbdGroup testID="shortcut">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      <Kbd testID="escape" accessibilityLabel="Escape">
        Esc
      </Kbd>
    </View>
  );
}

mount(App);
