import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetTitle,
  SheetTrigger,
} from "../../../packages/ui";

function App() {
  const changes = signal(0);
  const off = signal(false);
  const detentNow = signal("unset");
  return (
    <View>
      <Text>changes {() => changes()}</Text>
      <BaseButton onPress={() => off.set(true)}>
        <Text>Flip</Text>
      </BaseButton>
      <Sheet onOpenChange={() => changes.set(changes() + 1)}>
        <SheetTrigger>Open A</SheetTrigger>
        <SheetContent side="bottom">
          <SheetTitle>Sharing</SheetTitle>
          <Text>Body A</Text>
          <SheetClose>Close A</SheetClose>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger>
          <Text>Open B</Text>
        </SheetTrigger>
        <SheetContent side="right">
          <SheetTitle accessibilityLevel={3}>Filters</SheetTitle>
          <Text>Body B</Text>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger>Open Grabber</SheetTrigger>
        <SheetContent
          accessibilityLabel="Resize me"
          detents={["medium", "large"]}
          grabberAccessibilityLabel="Resize"
          onDetentChange={({ detent }) =>
            detentNow.set(typeof detent === "string" ? detent : "custom")
          }
        >
          <Text testID="detent">{() => `detent ${detentNow()}`}</Text>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger>Open Footer</SheetTrigger>
        <SheetContent detents={["medium", "large"]} accessibilityLabel="Comments">
          <Text>Comments body</Text>
          <SheetFooter>
            <SheetClose>Send</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger disabled={off()}>Open C</SheetTrigger>
        <SheetContent>
          <Text>Body C</Text>
        </SheetContent>
      </Sheet>
    </View>
  );
}

mount(App);
