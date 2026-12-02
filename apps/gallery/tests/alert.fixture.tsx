import { mount, View } from "nsh";

import { Alert, AlertDescription, AlertTitle } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 12 }}>
      <Alert testID="notice" accessibilityLabel="Heads up">
        <AlertTitle>Heads up</AlertTitle>
        <AlertDescription>Your session ends in five minutes.</AlertDescription>
      </Alert>
      <Alert testID="failure" variant="destructive" accessibilityLabel="Save failed">
        <AlertTitle>Save failed</AlertTitle>
        <AlertDescription>Try again.</AlertDescription>
      </Alert>
    </View>
  );
}

mount(App);
