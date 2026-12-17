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
        thumbContent={
          <View testID="dot" class="group-checked:bg-destructive" style={{ width: 6, height: 6 }} />
        }
        accessibilityLabel="Dotted"
      />
      <View testID="destructive" class="bg-destructive" style={{ width: 6, height: 6 }} />
      <Text>{`checked=${checked()}`}</Text>
    </View>
  );
}

mount(App);
