import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { apple } from "../../../packages/theme/themes/apple";
import { Label } from "../../../packages/ui/label";
import { Switch } from "../../../packages/ui/switch";

// The Apple theme asks iOS to draw the switch; a labelled one keeps its row around it. Every other
// row shows a switch that asks for more than the system control can draw.
selectTheme(apple);

function App() {
  const wifi = signal(false);
  const bluetooth = signal(false);
  const small = signal(true);
  const invalid = signal(true);
  const calls = signal(0);
  const ref = signal("none");
  const laidOut = signal("none");
  const themed = signal(true);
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
      <Switch
        id="bluetooth-switch"
        testID="bluetooth"
        checked={bluetooth()}
        accessibilityLabel="Bluetooth"
        tooltip="Bluetooth switch"
        onChange={({ checked }) => bluetooth.set(checked)}
        ref={(view) => ref.set(view ? "yes" : "no")}
        onLayout={() => laidOut.set("yes")}
      />
      <Label htmlFor="bluetooth-switch" testID="bluetooth-label">
        Bluetooth label
      </Label>
      <Switch
        testID="small"
        size="sm"
        checked={small()}
        accessibilityLabel="Small"
        onChange={({ checked }) => small.set(checked)}
      />
      <Switch
        testID="invalid"
        invalid
        checked={invalid()}
        accessibilityLabel="Invalid"
        onChange={({ checked }) => invalid.set(checked)}
      />
      <Switch testID="styled" checked accessibilityLabel="Styled" trackStyle={{ opacity: 1 }} />
      <Switch testID="slopped" checked accessibilityLabel="Slopped" hitSlop={8} />
      <Switch
        testID="hinted"
        checked
        accessibilityLabel="Hinted"
        accessibilityHint="Turns notifications on"
      />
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
      <BaseButton
        testID="theme"
        onPress={() => {
          themed.set(!themed());
          selectTheme(themed() ? apple : null);
        }}
      >
        <Text>Theme</Text>
      </BaseButton>
      <Text>{`wifi:${wifi()}|bluetooth:${bluetooth()}|calls:${calls()}`}</Text>
      <Text>{`ref:${ref()}|layout:${laidOut()}`}</Text>
      <Text>{`uncontrolled:${loneState()}|${rowState()}`}</Text>
    </View>
  );
}

mount(() => <App />);
