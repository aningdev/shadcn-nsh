import { mount, Text, View } from "nsh";

import {
  Input,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 12, padding: 12 }}>
      <Sheet>
        <SheetTrigger>Open sheet focus</SheetTrigger>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>Sheet focus</SheetTitle>
          </SheetHeader>
          <Input testID="sheet-focus-input" accessibilityLabel="Sheet focus input" />
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger>Open sheet no focus</SheetTrigger>
        <SheetContent
          side="bottom"
          autoFocus={false}
          grabber
          grabberContent={<Text>No focus grip</Text>}
        >
          <SheetHeader>
            <SheetTitle>Sheet no focus</SheetTitle>
          </SheetHeader>
          <Input testID="sheet-no-focus-input" accessibilityLabel="Sheet no focus input" />
        </SheetContent>
      </Sheet>
      <Text>done</Text>
    </View>
  );
}

mount(App);
