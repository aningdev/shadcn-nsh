import { colors } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import {
  Checkbox,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  NumberInput,
  OtpInput,
  RadioGroup,
  RadioGroupItem,
  Switch,
} from "../../../packages/ui";

function App() {
  const mode = signal("plain");
  const checked = signal(false);
  const wifi = signal(false);
  const option = signal("a");
  return (
    <View>
      <Field invalid={mode() === "invalid"} disabled={mode() === "disabled"}>
        <FieldLabel>Name</FieldLabel>
        <FieldDescription>As it appears on the card.</FieldDescription>
        <Input testID="input" defaultValue="Ada" />
        <NumberInput testID="number" accessibilityLabel="Quantity" value={1} min={0} max={9} />
        <OtpInput testID="otp" length={4} accessibilityLabel="Code" />
        <Checkbox testID="check" checked={checked()} onChange={(e) => checked.set(e.checked)}>
          <Text>Agree</Text>
        </Checkbox>
        <Switch testID="switch" checked={wifi()} onChange={(e) => wifi.set(e.checked)}>
          <Text>Wi-Fi</Text>
        </Switch>
        <RadioGroup>
          <RadioGroupItem
            testID="radio-a"
            checked={option() === "a"}
            onChange={() => option.set("a")}
          >
            <Text>Option A</Text>
          </RadioGroupItem>
          <RadioGroupItem
            testID="radio-b"
            checked={option() === "b"}
            onChange={() => option.set("b")}
          >
            <Text>Option B</Text>
          </RadioGroupItem>
        </RadioGroup>
      </Field>
      <Text onPress={() => mode.set("invalid")}>Invalid</Text>
      <Text onPress={() => mode.set("disabled")}>Disabled</Text>
      <Text onPress={() => mode.set("plain")}>Plain</Text>
      <Text>{`danger=${colors.destructive}`}</Text>
      <Text>{`checked=${checked()}`}</Text>
      <Text>{`wifi=${wifi()}`}</Text>
      <Text>{`option=${option()}`}</Text>
    </View>
  );
}

mount(App);
