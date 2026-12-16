import { mount, Text, View } from "nsh";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 12, padding: 12 }}>
      <Dialog>
        <DialogTrigger>Open default focus</DialogTrigger>
        <DialogContent testID="default-dialog">
          <DialogHeader>
            <DialogTitle>Default focus</DialogTitle>
          </DialogHeader>
          <Input testID="default-input" accessibilityLabel="Default input" />
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>Open no focus</DialogTrigger>
        <DialogContent autoFocus={false} testID="no-focus-dialog">
          <DialogHeader>
            <DialogTitle>No focus</DialogTitle>
          </DialogHeader>
          <Input testID="no-focus-input" accessibilityLabel="No focus input" />
        </DialogContent>
      </Dialog>
      <Text>done</Text>
    </View>
  );
}

mount(App);
