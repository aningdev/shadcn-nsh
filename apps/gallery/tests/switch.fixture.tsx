import { mount, signal, Text, View } from "nsh";

import { Button } from "../../../packages/ui/button";
import { Label } from "../../../packages/ui/label";
import { Switch } from "../../../packages/ui/switch";

function App() {
  const wifi = signal(false);
  const calls = signal(0);
  const loneState = signal("init");
  const rowState = signal("init");
  const late = signal<string | undefined>(undefined);
  const refused = signal("none");
  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Switch
        testID="wifi"
        checked={wifi()}
        onCheckedChange={(checked) => {
          calls.set(calls() + 1);
          wifi.set(checked);
        }}
      >
        Wi-Fi
      </Switch>
      <Switch testID="locked" checked disabled onCheckedChange={() => calls.set(calls() + 100)}>
        Locked
      </Switch>
      <Switch testID="small" size="sm" checked accessibilityLabel="Small" />
      <Switch testID="invalid" invalid checked accessibilityLabel="Invalid" />
      <Switch testID="styled" checked accessibilityLabel="Styled" trackStyle={{ opacity: 1 }} />
      <Switch
        id="uncontrolled-lone-id"
        testID="uncontrolled-lone"
        accessibilityLabel="Uncontrolled lone"
        onCheckedChange={(checked) => loneState.set(String(checked))}
      />
      <Label htmlFor="uncontrolled-lone-id" testID="uncontrolled-lone-label">
        Uncontrolled lone label
      </Label>
      <Switch
        testID="uncontrolled-row"
        onCheckedChange={(checked) => rowState.set(String(checked))}
      >
        Uncontrolled row
      </Switch>
      <Switch
        testID="default-on"
        defaultChecked
        accessibilityLabel="On at first"
        onCheckedChange={(checked) => rowState.set(String(checked))}
      />
      <Switch
        testID="refused"
        accessibilityLabel="Refused"
        onCheckedChange={(checked, details) => {
          refused.set(`refused:${checked}:${details.reason}`);
          details.cancel();
        }}
      />
      <Switch testID="late" accessibilityLabel="Late" checked>
        {late()}
      </Switch>
      <Button testID="late-add" onPress={() => late.set("Late label")}>
        Add late label
      </Button>
      <Button testID="late-swap" onPress={() => late.set("Swapped label")}>
        Swap late label
      </Button>
      <Button testID="late-drop" onPress={() => late.set(undefined)}>
        Drop late label
      </Button>
      <Text>{`wifi:${wifi()}|calls:${calls()}`}</Text>
      <Text>{`uncontrolled:${loneState()}|${rowState()}`}</Text>
      <Text>{refused()}</Text>
    </View>
  );
}

mount(App);
