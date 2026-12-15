import { mount, signal, Text, View } from "nsh";

import { Input } from "../../../packages/ui";

// The two fields a variant draws: a ghost one with no fill and no edge at rest, and the default
// field with both. The look they take is asserted where it lives (`lib/looks.test.ts`); the
// rendered fills are what this page proves.
function App() {
  const text = signal("");
  const last = signal("");
  return (
    <View>
      <Input variant="ghost" accessibilityLabel="Ghost field" />
      <Input accessibilityLabel="Plain field" />
      <Input
        testID="reason-field"
        accessibilityLabel="Reason field"
        value={text()}
        onValueChange={(value, details) => {
          text.set(value);
          last.set(`${details.reason} ${details.source ?? "none"}`);
        }}
      />
      <Text>{`last=${last()}`}</Text>
    </View>
  );
}

mount(App);
