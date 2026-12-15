// The field family's look is classes, so the app's own `class` (and its state variants) restyle
// each part where it is used, and `style` still wins over both.
import { colors } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import {
  Field,
  FieldError,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupInput,
  NumberInput,
  OtpInput,
  TimeField,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      {/* A field's fill: the look's ground, the app's class over it, `style` over both. */}
      <Input testID="input" defaultValue="Text" />
      <Input testID="input-over" defaultValue="Text" class="bg-destructive" />
      <Input
        testID="input-styled"
        defaultValue="Text"
        class="bg-destructive"
        style={{ backgroundColor: colors.accent }}
      />
      <Input
        testID="input-styled-ref"
        defaultValue="Text"
        style={{ backgroundColor: colors.accent }}
      />
      {/* The theme's primary as a fill, the reference for every state class below. */}
      <Input testID="primary-ref" defaultValue="Text" class="bg-primary" />
      {/* The invalid state: the app's `aria-invalid:` class only while the field is invalid. */}
      <Input testID="invalid" invalid defaultValue="Text" />
      <Input testID="invalid-over" invalid defaultValue="Text" class="aria-invalid:bg-primary" />
      <Input testID="invalid-over-idle" defaultValue="Text" class="aria-invalid:bg-primary" />
      {/* Disabled: the app's `disabled:` class only while the field is disabled. */}
      <Input testID="off" disabled defaultValue="Text" />
      <Input testID="off-over" disabled defaultValue="Text" class="disabled:bg-primary" />
      <Input testID="off-over-on" defaultValue="Text" class="disabled:bg-primary" />
      <Input testID="ghost" variant="ghost" defaultValue="Text" class="bg-destructive" />

      <InputGroup testID="group">
        <InputGroupInput testID="group-input" defaultValue="Text" />
      </InputGroup>
      <InputGroup testID="group-over" class="bg-destructive">
        <InputGroupInput testID="group-over-input" defaultValue="Text" />
      </InputGroup>

      <NumberInput testID="number" defaultValue={42} accessibilityLabel="Quantity" />
      <NumberInput
        testID="number-over"
        defaultValue={43}
        accessibilityLabel="Amount"
        inputClass="bg-destructive"
      />

      <OtpInput testID="otp" maxLength={3} defaultValue="147" />
      <OtpInput testID="otp-over" maxLength={3} defaultValue="269" cellClass="bg-destructive" />

      <TimeField testID="time" defaultValue="09:30" />
      <TimeField testID="time-over" defaultValue="09:30" class="bg-destructive" />

      {/* A field's parts: the label's ink, and an app class over it. */}
      <Field>
        <FieldLabel testID="label">Label</FieldLabel>
        <Input defaultValue="Text" />
        <FieldError errors={[{ message: "Message" }]} />
      </Field>
      <Field>
        <FieldLabel testID="label-over" class="text-destructive">
          Too
        </FieldLabel>
        <Input defaultValue="Text" />
        <FieldError class="text-primary-ink" errors={[{ message: "Something else" }]} />
      </Field>
      <Field invalid>
        <FieldLabel testID="label-invalid">Bad</FieldLabel>
        <Input invalid defaultValue="Text" />
      </Field>
    </View>
  );
}

mount(App);
