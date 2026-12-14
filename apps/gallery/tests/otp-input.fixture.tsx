import { mount, signal, Text, View } from "nsh";

import { OtpInput } from "../../../packages/ui";

// Two code fields: the default digits-only one, and an alphanumeric one that takes letters and
// upper-cases them. Each prints what it holds, so a test reads the value the field kept.
function App() {
  const digits = signal("");
  const letters = signal("");
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <OtpInput
        testID="digits"
        maxLength={4}
        accessibilityLabel="Digits"
        value={digits()}
        onValueChange={(value) => digits.set(value)}
      />
      <OtpInput
        testID="letters"
        maxLength={4}
        accessibilityLabel="Letters"
        validationType="alphanumeric"
        value={letters()}
        onValueChange={(value) => letters.set(value)}
      />
      <Text>{`digits=${digits()}`}</Text>
      <Text>{`letters=${letters()}`}</Text>
    </View>
  );
}

mount(App);
