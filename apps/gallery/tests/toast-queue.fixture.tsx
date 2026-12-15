import { mount, signal, Text, View } from "nsh";

import { Button } from "../../../packages/ui/button";
import {
  createToaster,
  toast,
  Toaster,
  type ToastDismissDetails,
} from "../../../packages/ui/toast";

/** What each toast's `onDismiss` heard, oldest first. */
const events = signal<string[]>([]);
const log = (line: string) => events.set([...events(), line]);
const reasonOf = (details: ToastDismissDetails) =>
  `${details.reason}${details.actionLabel ? `:${details.actionLabel}` : ""}`;

/** A toaster of the app's own: its own queue, at the window's top start. */
const second = createToaster({ side: "start", align: "start", duration: 8000 });
const SecondToaster = second.toaster;

/** Two toasts pushed at once: the second waits, its time starting when it enters. */
function queueTwo() {
  for (const n of [1, 2]) {
    toast(`Queued ${n}`, {
      id: `q${n}`,
      testID: `q${n}`,
      duration: 500,
      onDismiss: (details) => log(`q${n}:${reasonOf(details)}`),
    });
  }
}

function App() {
  return (
    <View style={{ flex: 1, gap: 8, padding: 12 }}>
      <Text testID="events">{`events:${events().join(" | ")}`}</Text>
      <Button onPress={queueTwo}>Queue two</Button>
      <Button
        onPress={() => {
          toast("Time ran out", {
            id: "t",
            testID: "t",
            onDismiss: (details) => log(`t:${reasonOf(details)}`),
          });
        }}
      >
        Goes by time
      </Button>
      <Button
        onPress={() => {
          toast("Closable", {
            id: "c",
            testID: "c",
            duration: Infinity,
            closeButton: {},
            onDismiss: (details) => log(`c:${reasonOf(details)}`),
          });
        }}
      >
        Closed
      </Button>
      <Button
        onPress={() => {
          toast("Deleted", {
            id: "a",
            testID: "a",
            duration: Infinity,
            action: { label: "Undo" },
            onDismiss: (details) => log(`a:${reasonOf(details)}`),
          });
        }}
      >
        Undone
      </Button>
      <Button
        onPress={() => {
          toast("Imperative", {
            id: "i",
            testID: "i",
            duration: Infinity,
            onDismiss: (details) => log(`i:${reasonOf(details)}`),
          });
        }}
      >
        Dismiss one
      </Button>
      <Button
        onPress={() => {
          toast.dismiss("i");
        }}
      >
        Dismiss it
      </Button>
      <Button
        onPress={() => {
          toast("Here", { id: "here", testID: "here", duration: Infinity });
        }}
      >
        Drop here
      </Button>
      <Button
        onPress={() => {
          second.toast("There", { id: "there", testID: "there", duration: Infinity });
        }}
      >
        Drop there
      </Button>
      <Toaster maxVisible={1} duration={500} />
      <SecondToaster />
    </View>
  );
}

mount(App);
