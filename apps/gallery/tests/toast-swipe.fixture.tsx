import { mount, signal, Text, View } from "nsh";

import { Button } from "../../../packages/ui/button";
import { createToaster, type ToastDismissDetails } from "../../../packages/ui/toast";

/** What each toast's `onDismiss` heard, oldest first. */
const events = signal<string[]>([]);
const log = (line: string) => events.set([...events(), line]);
const reasonOf = (details: ToastDismissDetails) => details.reason;

const top = createToaster({ side: "start", align: "start", duration: 8000 });
const TopToaster = top.toaster;
const bottom = createToaster({ side: "end", align: "end", duration: 8000 });
const BottomToaster = bottom.toaster;

function App() {
  return (
    <View style={{ flex: 1, gap: 8, padding: 12 }}>
      <Button
        testID="raise-top"
        onPress={() =>
          top.toast("Top notice", {
            id: "top",
            testID: "top",
            duration: Infinity,
            onDismiss: (details) => log(`top:${reasonOf(details)}`),
          })
        }
      >
        Raise top
      </Button>
      <Button
        testID="raise-bottom"
        onPress={() =>
          bottom.toast("Bottom notice", {
            id: "bottom",
            testID: "bottom",
            duration: Infinity,
            onDismiss: (details) => log(`bottom:${reasonOf(details)}`),
          })
        }
      >
        Raise bottom
      </Button>
      <Text>{`events=${events().join("|")}`}</Text>
      <TopToaster />
      <BottomToaster />
    </View>
  );
}

mount(App);
