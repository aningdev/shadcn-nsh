import { Plus } from "lucide";
import { mount, signal, Text, View } from "nsh";

import {
  Dialog,
  DialogContent,
  DialogTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetContent,
  SheetTrigger,
} from "../../../packages/ui";

function App() {
  const controlled = signal(false);
  return (
    <View>
      <Dialog open={controlled()} onOpenChange={(open) => controlled.set(open)}>
        <DialogTrigger>Open controlled</DialogTrigger>
        <DialogContent animation="none">
          <Text>Controlled body</Text>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>Open uncontrolled</DialogTrigger>
        <DialogContent animation="none">
          <Text>Uncontrolled body</Text>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger size="icon" icon={Plus} accessibilityLabel="Open icon" />
        <DialogContent animation="none">
          <Text>Icon body</Text>
        </DialogContent>
      </Dialog>
      <Dialog>
        <DialogTrigger>
          <Text>Open element</Text>
        </DialogTrigger>
        <DialogContent animation="none">
          <Text>Element body</Text>
        </DialogContent>
      </Dialog>
      <Sheet>
        <SheetTrigger>Open sheet</SheetTrigger>
        <SheetContent>
          <Text>Sheet body</Text>
        </SheetContent>
      </Sheet>
      <Popover>
        <PopoverTrigger>Open popover</PopoverTrigger>
        <PopoverContent>
          <Text>Popover body</Text>
        </PopoverContent>
      </Popover>
    </View>
  );
}

mount(App);
