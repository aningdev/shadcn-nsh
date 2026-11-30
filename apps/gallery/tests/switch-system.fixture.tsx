import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import { apple } from "../../../packages/theme/themes/apple";
import { Switch } from "../../../packages/ui/switch";

// The Apple theme asks iOS to draw the switch; a labelled one keeps its row around it.
selectTheme(apple);

function App() {
  const wifi = signal(false);
  const calls = signal(0);
  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Switch
        testID="wifi"
        checked={wifi()}
        onChange={({ checked }) => {
          calls.set(calls() + 1);
          wifi.set(checked);
        }}
      >
        Wi-Fi
      </Switch>
      <Switch testID="locked" checked disabled onChange={() => calls.set(calls() + 100)}>
        Locked
      </Switch>
      <Text>{`wifi:${wifi()}|calls:${calls()}`}</Text>
    </View>
  );
}

mount(() => <App />);
