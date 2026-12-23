// Gallery fixture for shortcut-input: it mounts where the suite's platforms draw it.
import { mount, signal, Text, View } from "nsh";

import { Field, FieldError, FieldLabel, Label, ShortcutInput } from "../../../packages/ui";

function App() {
  const recorded = signal("");
  const controlledEvent = signal("");
  const refused = signal("");
  const disabledEvent = signal("");
  const escapeValue = signal("ctrl+t");
  const escapeFocused = signal(false);
  const tabEvent = signal("");
  const bad = signal(false);
  const off = signal(false);
  return (
    <View>
      <ShortcutInput
        testID="plain"
        accessibilityLabel="Plain shortcut"
        onValueChange={(value) => recorded.set(value)}
      />
      <ShortcutInput
        testID="custom"
        accessibilityLabel="Custom placeholder"
        placeholder="Press a shortcut"
      />
      <ShortcutInput
        testID="controlled"
        accessibilityLabel="Controlled shortcut"
        value="ctrl+j"
        onValueChange={(value) => controlledEvent.set(value)}
      />
      <ShortcutInput
        testID="refused"
        accessibilityLabel="Refused shortcut"
        onValueChange={(value, details) => {
          refused.set(value);
          details.cancel();
        }}
      />
      <ShortcutInput
        testID="disabled"
        accessibilityLabel="Disabled shortcut"
        disabled
        defaultValue="ctrl+t"
        onValueChange={(value) => disabledEvent.set(value)}
      />
      <ShortcutInput
        testID="escape"
        accessibilityLabel="Escape shortcut"
        defaultValue={escapeValue()}
        onValueChange={(value) => escapeValue.set(value)}
        onFocus={() => escapeFocused.set(true)}
        onBlur={() => escapeFocused.set(false)}
      />
      <ShortcutInput
        testID="narrow"
        accessibilityLabel="Narrow shortcut"
        placeholder="A placeholder longer than its field"
        style={{ width: 70 }}
      />
      <Label htmlFor="nickname" testID="nickname-label">
        Nickname
      </Label>
      <ShortcutInput id="nickname" testID="nickname-field" />
      <Field invalid={bad()} disabled={off()}>
        <FieldLabel testID="tab-label">New Tab</FieldLabel>
        <ShortcutInput testID="tab" onValueChange={(value) => tabEvent.set(value)} />
        <FieldError errors={bad() ? [{ message: "Already used by Close Tab" }] : undefined} />
      </Field>
      <Text testID="bad-toggle" onPress={() => bad.set(!bad())}>
        Bad
      </Text>
      <Text testID="off-toggle" onPress={() => off.set(!off())}>
        Off
      </Text>
      <Text>{`recorded=${recorded() || "none"}`}</Text>
      <Text>{`controlled-event=${controlledEvent() || "none"}`}</Text>
      <Text>{`refused=${refused() || "none"}`}</Text>
      <Text>{`disabled-event=${disabledEvent() || "none"}`}</Text>
      <Text>{`escape=${escapeValue() || "none"}|${escapeFocused()}`}</Text>
      <Text>{`tab-event=${tabEvent() || "none"}`}</Text>
      <Text>{`bad=${bad()}|${off()}`}</Text>
    </View>
  );
}

mount(App);
