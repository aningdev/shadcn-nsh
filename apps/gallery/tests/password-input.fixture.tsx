// Gallery fixture for password-input: a field whose eye shows and hides its text, a field whose
// shown state the app keeps, custom toggles, and a field not ready.
import { Lock, LockOpen } from "lucide";
import { mount, signal, Text, View } from "nsh";

import { iconImage } from "../../../packages/ui";
import { Button } from "../../../packages/ui/button";
import { PasswordInput, PasswordInputToggle } from "../../../packages/ui/password-input";

function App() {
  const typed = signal("");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([...events(), line]);
  const shown = signal(false);
  const hovered = signal(false);

  return (
    <View style={{ gap: 12, padding: 16 }}>
      <PasswordInput testID="field" onValueChange={(text) => typed.set(text)}>
        <PasswordInputToggle testID="toggle" />
      </PasswordInput>
      <Text testID="typed">{`typed=${typed()}`}</Text>
      <Text testID="events">{`events=${events().join(",")}`}</Text>

      <PasswordInput
        testID="controlled"
        visible={shown()}
        onVisibleChange={(visible, details) => {
          shown.set(visible);
          log(`visible=${visible}:${details.reason}:${details.source ?? "none"}`);
        }}
      >
        <PasswordInputToggle testID="controlled-toggle" />
      </PasswordInput>
      <Button testID="show" onPress={() => shown.set(true)}>
        Show it
      </Button>

      <PasswordInput>
        <PasswordInputToggle testID="custom-show" showIcon={iconImage(LockOpen)} />
      </PasswordInput>
      <PasswordInput>
        <PasswordInputToggle testID="custom-hide" hideIcon={iconImage(Lock)} />
      </PasswordInput>

      <PasswordInput>
        <PasswordInputToggle
          testID="element-toggle"
          onMouseEnter={() => hovered.set(true)}
          onMouseLeave={() => hovered.set(false)}
          showIcon={
            <View
              testID="show-eye"
              style={{ width: 14, height: 14, opacity: hovered() ? 1 : 0.5 }}
            />
          }
          hideIcon={<View testID="hide-eye" style={{ width: 14, height: 14 }} />}
        />
      </PasswordInput>
      <PasswordInput>
        <PasswordInputToggle
          testID="mixed-toggle"
          showIcon={LockOpen}
          hideIcon={<View testID="mixed-eye" style={{ width: 14, height: 14 }} />}
        />
      </PasswordInput>
      <PasswordInput testID="not-ready" disabled defaultValue="hunter2">
        <PasswordInputToggle testID="not-ready-toggle" />
      </PasswordInput>
    </View>
  );
}

mount(App);
