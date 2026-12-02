import { mount, signal, Text, View } from "nsh";

import { Label } from "../../../packages/ui/label";
import { Switch } from "../../../packages/ui/switch";

function App() {
  const wifi = signal(false);
  const calls = signal(0);
  const loneState = signal("init");
  const rowState = signal("init");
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
      <Switch testID="small" size="sm" checked accessibilityLabel="Small" />
      <Switch testID="invalid" invalid checked accessibilityLabel="Invalid" />
      <Switch testID="styled" checked accessibilityLabel="Styled" trackStyle={{ opacity: 1 }} />
      <Switch
        id="uncontrolled-lone-id"
        testID="uncontrolled-lone"
        accessibilityLabel="Uncontrolled lone"
        onChange={({ checked }) => loneState.set(String(checked))}
      />
      <Label htmlFor="uncontrolled-lone-id" testID="uncontrolled-lone-label">
        Uncontrolled lone label
      </Label>
      <Switch testID="uncontrolled-row" onChange={({ checked }) => rowState.set(String(checked))}>
        Uncontrolled row
      </Switch>
      <Text>{`wifi:${wifi()}|calls:${calls()}`}</Text>
      <Text>{`uncontrolled:${loneState()}|${rowState()}`}</Text>
    </View>
  );
}

mount(App);
