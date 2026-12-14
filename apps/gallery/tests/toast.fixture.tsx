import { mount, View } from "nsh";

import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastIcon,
  ToastProgress,
  ToastTitle,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Toast testID="plain">
        <ToastTitle>Pinned</ToastTitle>
        <ToastDescription>Stays</ToastDescription>
      </Toast>
      <Toast testID="full" type="success">
        <ToastIcon />
        <ToastTitle>Uploaded</ToastTitle>
        <ToastDescription>3 of 3 files</ToastDescription>
        <ToastProgress progress={0.5} />
        <ToastAction label="View" onPress={() => {}} />
        <ToastClose onPress={() => {}} />
      </Toast>
      <Toast testID="bare">
        <ToastTitle>No icon</ToastTitle>
        <ToastClose label="Dismiss" onPress={() => {}} />
      </Toast>
    </View>
  );
}

mount(App);
