import { mount, signal, Text, View } from "nsh";

import { Button } from "../../../packages/ui/button";
import { Input } from "../../../packages/ui/input";
import { Toaster, toast, type ToastDismissDetails } from "../../../packages/ui/toast";

const events = signal<string[]>([]);

function App() {
  return (
    <View style={{ flex: 1, gap: 8, padding: 12 }}>
      <Button
        testID="raise-timed"
        onPress={() =>
          toast("Timed notice", {
            id: "timed",
            testID: "timed",
            duration: 600,
            closeButton: {},
            onDismiss: (details: ToastDismissDetails) => events.set([...events(), details.reason]),
          })
        }
      >
        Raise timed
      </Button>
      <Input testID="outside" />
      <Text>{`events=${events().join("|")}`}</Text>
      <Toaster />
    </View>
  );
}

mount(App);
