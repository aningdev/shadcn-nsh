import { mount, View } from "nsh";

import { OtpInput } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <OtpInput testID="otp-sm" size="sm" maxLength={2} accessibilityLabel="Small code" />
      <OtpInput testID="otp-default" maxLength={2} accessibilityLabel="Default code" />
      <OtpInput testID="otp-lg" size="lg" maxLength={2} accessibilityLabel="Large code" />
    </View>
  );
}

mount(App);
