import { mount, signal, Text, View } from "nsh";

import { Button } from "../../../packages/ui/button";
import { Switch } from "../../../packages/ui/switch";

// A minimal manual reproduction: pressing the switch is the pointer path, and the button toggles
// the same signal as the programmatic path. Headless `nsh/test` reports only a view's final style
// (no transform) and layout, so the glide itself is checked by eye (`nsh run` on this fixture).
function App() {
  const on = signal(false);
  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Switch
        testID="motion"
        checked={on()}
        onCheckedChange={(checked) => on.set(checked)}
        accessibilityLabel="Motion"
      />
      <Button testID="toggle" onPress={() => on.set(!on())}>
        Toggle in code
      </Button>
      <Text>{`on=${on()}`}</Text>
    </View>
  );
}

mount(App);
