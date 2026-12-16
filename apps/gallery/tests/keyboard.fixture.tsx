import { mount, View } from "nsh";

import {
  Field,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupTextarea,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ flex: 1, justifyContent: "space-between" }}>
      <View style={{ padding: 16, alignItems: "flex-start" }}>
        <Sheet>
          <SheetTrigger testID="open-sheet">Open sheet</SheetTrigger>
          <SheetContent side="bottom">
            <SheetHeader>
              <SheetTitle>Message</SheetTitle>
            </SheetHeader>
            <View style={{ height: 80 }} />
            <Input testID="sheet-input" placeholder="Subject" />
            <InputGroup>
              <InputGroupTextarea testID="sheet-textarea" placeholder="Message" />
            </InputGroup>
          </SheetContent>
        </Sheet>
      </View>

      <View
        testID="form"
        style={{
          padding: 16,
          gap: 12,
          marginBottom: "env(keyboard-inset-height)",
        }}
      >
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input testID="form-input" placeholder="Your name" />
        </Field>
        <InputGroup>
          <InputGroupTextarea testID="form-textarea" placeholder="Notes" />
        </InputGroup>
      </View>
    </View>
  );
}

mount(App);
