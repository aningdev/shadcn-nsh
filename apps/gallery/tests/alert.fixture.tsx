import { AlertCircle, CheckCircle2 } from "lucide";
import { mount, View } from "nsh";

import { Alert, AlertDescription, AlertTitle } from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 12 }}>
      <Alert testID="notice" accessibilityLabel="Heads up" icon={CheckCircle2}>
        <AlertTitle testID="notice-title">Heads up</AlertTitle>
        <AlertDescription>Your session ends in five minutes.</AlertDescription>
      </Alert>
      <Alert
        testID="failure"
        variant="destructive"
        accessibilityLabel="Save failed"
        icon={AlertCircle}
      >
        <AlertTitle testID="failure-title">Save failed</AlertTitle>
        <AlertDescription>Try again.</AlertDescription>
      </Alert>
      {/* No icon: the text takes the notice's whole width. */}
      <Alert testID="plain" accessibilityLabel="Offline">
        <AlertTitle testID="plain-title">Offline</AlertTitle>
        <AlertDescription>Changes are kept on this device.</AlertDescription>
      </Alert>
    </View>
  );
}

mount(App);
