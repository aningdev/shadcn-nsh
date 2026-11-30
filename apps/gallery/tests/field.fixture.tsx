import { mount, platform, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  Label,
  NumberInput,
  OtpInput,
  TimeField,
  fieldLook,
  fieldSize,
  numberInputClasses,
} from "../../../packages/ui";

function App() {
  const text = signal("");
  const quiet = signal(false);
  const qty = signal(1);
  const code = signal("");
  const done = signal("");
  const bad = signal(false);
  const off = signal(false);
  const start = signal("09:30");
  const input = fieldLook();
  const numberH = numberInputClasses.frame.includes("h-8") ? 32 : 88;
  return (
    <View>
      <Input
        testID="name"
        placeholder="Your name"
        value={text()}
        onChange={(e) => text.set(e.value)}
      />
      <Input testID="quiet" value="Name" readonly={quiet()} />
      <Text testID="ink" style={{ fontSize: 14 }}>
        Ink
      </Text>
      <BaseButton onPress={() => quiet.set(true)}>
        <Text>Quiet</Text>
      </BaseButton>
      <NumberInput
        testID="qty"
        accessibilityLabel="Quantity"
        value={qty()}
        min={0}
        max={9}
        onChange={(e) => {
          if (e.value != null) qty.set(e.value);
        }}
      />
      <OtpInput
        testID="code"
        length={4}
        accessibilityLabel="Code"
        value={code()}
        onChange={(e) => code.set(e.value)}
        onComplete={(e) => done.set(e.value)}
      />
      <Text onPress={() => bad.set(!bad())}>Bad</Text>
      <Text onPress={() => off.set(!off())}>Off</Text>
      <Text>{`bad=${bad()}`}</Text>
      <Text>{`off=${off()}`}</Text>
      <Text>{`start=${start()}`}</Text>
      <Text>{`value=${text()}`}</Text>
      <Text>{`quiet=${quiet()}`}</Text>
      <Text>{`qty=${qty()}`}</Text>
      <Text>{`code=${code()}`}</Text>
      <Text>{`done=${done()}`}</Text>
      <Text>{`desktop=${platform.desktop}`}</Text>
      <Text>{`input=${input.style.minHeight ?? fieldSize.height}`}</Text>
      <Text>{`number=${numberH}`}</Text>
      <Text>{`otp=${platform.desktop ? "36|44|18" : "44|52|20"}`}</Text>
      <Field invalid={bad()}>
        <FieldLabel>Card name</FieldLabel>
        <FieldDescription>As it appears on the card.</FieldDescription>
        <Input testID="named" defaultValue="Ada" />
        <If when={bad()}>
          <FieldError errors={[{ message: "Too short" }]} />
        </If>
      </Field>
      <Field>
        <FieldLabel>Quantity</FieldLabel>
        <NumberInput
          testID="overridden"
          accessibilityLabel="How many"
          value={qty()}
          min={0}
          max={9}
        />
      </Field>
      <Label htmlFor="nickname">Nickname</Label>
      <Input id="nickname" testID="nickname-field" defaultValue="Ada" />
      <Field invalid={bad()} disabled={off()}>
        <FieldLabel testID="assignee-label">Assignee</FieldLabel>
        <Combobox defaultValue="ada">
          <ComboboxContent>
            <ComboboxItem value="ada">Ada</ComboboxItem>
            <ComboboxItem value="grace">Grace Hopper</ComboboxItem>
          </ComboboxContent>
        </Combobox>
      </Field>
      <Field invalid={bad()} disabled={off()}>
        <FieldLabel testID="starts-label">Starts at</FieldLabel>
        <TimeField testID="time" value={start()} onChange={(e) => start.set(e.value)} />
      </Field>
    </View>
  );
}

mount(App);
