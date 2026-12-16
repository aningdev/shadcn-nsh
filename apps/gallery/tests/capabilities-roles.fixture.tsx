import { mount, View } from "nsh";

import { Status, Toast, ToastTitle } from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Status testID="status-on" label="Online" tone="success" />
      <Toast testID="toast-status">
        <ToastTitle>Saved</ToastTitle>
      </Toast>
      <Toast testID="toast-error" type="error">
        <ToastTitle>Failed</ToastTitle>
      </Toast>
    </View>
  );
}

mount(App);
