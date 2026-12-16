import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetTitle,
  SheetTrigger,
} from "../../../packages/ui";

function App() {
  const changes = signal(0);
  const last = signal("");
  const off = signal(false);
  const detentNow = signal("unset");
  const textKind = signal<"element" | "string">("element");
  return (
    <View>
      <Text>changes {() => changes()}</Text>
      <Text>{`last=${last()}`}</Text>
      <BaseButton onPress={() => off.set(true)}>
        <Text>Flip</Text>
      </BaseButton>
      <Sheet
        onOpenChange={(open, details) => {
          changes.set(changes() + 1);
          last.set(`${open} ${details.reason} ${details.source ?? "none"}`);
        }}
      >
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
        <SheetContent side="right" style={{ paddingTop: 0 }}>
          <View testID="panel-top" style={{ height: 1 }} />
          <SheetTitle accessibilityLevel={3}>Filters</SheetTitle>
          <Text>Body B</Text>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger>
          <Text>Open Left</Text>
        </SheetTrigger>
        <SheetContent side="left" style={{ paddingTop: 0 }}>
          <View testID="panel-top" style={{ height: 1 }} />
          <SheetTitle>Settings</SheetTitle>
          <Text>Body left</Text>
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
        <SheetTrigger>Open Reactive</SheetTrigger>
        <SheetContent accessibilityLabel="Reactive sheet">
          <SheetTitle>
            {textKind() === "element" ? <Text>Title element</Text> : "Title string"}
          </SheetTitle>
          <SheetDescription>
            {textKind() === "element" ? <Text>Description element</Text> : "Description string"}
          </SheetDescription>
          <Text>Body reactive</Text>
          <BaseButton
            testID="swap-sheet-text"
            onPress={() => textKind.set(textKind() === "element" ? "string" : "element")}
          >
            <Text>Swap Sheet Text</Text>
          </BaseButton>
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
