// What shares the screen with the software keyboard and with a toast on its way out.
import { mount, View } from "nsh";

import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  toast,
  Toaster,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ flex: 1, padding: 60, gap: 12 }}>
      <Button
        testID="show-toast"
        onPress={() => toast("Saved", { testID: "toast", duration: Infinity })}
      >
        Show toast
      </Button>
      <Dialog>
        <DialogTrigger testID="open-dialog">Open dialog</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reply</DialogTitle>
          </DialogHeader>
          <Button testID="dialog-toast" onPress={() => toast("Sent", { duration: Infinity })}>
            Send
          </Button>
        </DialogContent>
      </Dialog>
      <Toaster />
    </View>
  );
}

mount(App);
