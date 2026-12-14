// Gallery fixture for system-switch: the fallback is what these platforms draw, and it keeps the
// library `Switch`'s contract — `checked` in, `onCheckedChange(checked, details)` out.
import { mount, signal, Text, View } from "nsh";

import { SystemSwitch } from "../../../packages/ui/system-switch";

function App() {
  const wifi = signal(true);
  const bluetooth = signal(false);
  const log = signal("none");

  return (
    <View>
      <SystemSwitch
        testID="system-switch"
        accessibilityLabel="Wi-Fi"
        checked={wifi()}
        onCheckedChange={(checked) => {
          wifi.set(checked);
          log.set(`wifi:${checked}`);
        }}
      />
      <SystemSwitch
        testID="system-switch-alone"
        accessibilityLabel="Bluetooth"
        checked={bluetooth()}
        onCheckedChange={(checked) => {
          bluetooth.set(checked);
          log.set(`bluetooth:${checked}`);
        }}
      />
      <SystemSwitch testID="system-switch-disabled" accessibilityLabel="Locked" checked disabled />
      <SystemSwitch
        testID="system-switch-default"
        accessibilityLabel="Location"
        defaultChecked
        onCheckedChange={(checked) => log.set(`location:${checked}`)}
      />
      <Text testID="system-switch-log">{log()}</Text>
      <Text testID="system-switch-state">{`wifi:${wifi()} bluetooth:${bluetooth()}`}</Text>
    </View>
  );
}

mount(App);
