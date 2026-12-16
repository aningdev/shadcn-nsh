import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../../../packages/ui/dialog";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap outside</Text>
      </BaseButton>
      <Dialog>
        <DialogTrigger>{swapped() ? <Text>Open element</Text> : "Open string"}</DialogTrigger>
        <DialogContent animation="none">
          <DialogTitle>{swapped() ? <Text>Title element</Text> : "Title string"}</DialogTitle>
          <DialogDescription>
            {swapped() ? <Text>Description element</Text> : "Description string"}
          </DialogDescription>
          <BaseButton onPress={() => swapped.set(!swapped())}>
            <Text>Swap inside</Text>
          </BaseButton>
          <DialogClose>Close</DialogClose>
        </DialogContent>
      </Dialog>
    </View>
  );
}

mount(App);
