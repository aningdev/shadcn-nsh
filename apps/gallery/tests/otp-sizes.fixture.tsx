import { mount, View } from "nsh";

import { OtpInput } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <OtpInput testID="otp-sm" size="sm" maxLength={2} accessibilityLabel="Small code" />
      <OtpInput testID="otp-md" maxLength={2} accessibilityLabel="md code" />
      <OtpInput testID="otp-lg" size="lg" maxLength={2} accessibilityLabel="Large code" />
    </View>
  );
}

mount(App);
