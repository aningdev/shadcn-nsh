import { mount, signal, Text, View } from "nsh";

import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  toast,
  Toaster,
} from "../../../packages/ui";

function App() {
  const events = signal<string[]>([]);
  return (
    <View style={{ flex: 1, padding: 12, gap: 8 }}>
      <Text testID="events">{() => `events:${events().join(",")}`}</Text>
      <Toaster />
      <Dialog>
        <DialogTrigger testID="open-dialog">Open dialog</DialogTrigger>
        <DialogContent animation="none">
          <DialogTitle>Delete draft</DialogTitle>
          <Button
            testID="show-toast"
            onPress={() => {
              toast("Draft deleted", {
                duration: Infinity,
                action: {
                  label: "Undo",
                  onPress: () => events.set([...events(), "undone"]),
                },
              });
            }}
          >
            Show toast
          </Button>
        </DialogContent>
      </Dialog>
    </View>
  );
}

mount(App);
