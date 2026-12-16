import { mount, signal, Text, View } from "nsh";

import { Switch } from "../../../packages/ui/switch";

function App() {
  const checked = signal(false);
  return (
    <View style={{ gap: 12, padding: 24 }}>
      <Switch
        testID="thumb"
        size="sm"
        checked={checked()}
        onCheckedChange={(next) => checked.set(next)}
        thumbContent="✓"
        accessibilityLabel="Marked"
      />
      <Switch
        testID="icon-thumb"
        thumbContent={<View testID="dot" style={{ width: 6, height: 6 }} />}
        accessibilityLabel="Dotted"
      />
      <Text>{`checked=${checked()}`}</Text>
    </View>
  );
}

mount(App);
