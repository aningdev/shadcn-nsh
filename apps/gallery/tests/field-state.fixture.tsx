import { colors } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import {
  Checkbox,
  type ColorFormat,
  ColorPopover,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupInput,
  Label,
  NumberInput,
  OtpInput,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Toggle,
  ToggleGroup,
} from "../../../packages/ui";

function App() {
  const mode = signal("plain");
  const checked = signal(false);
  const wifi = signal(false);
  const option = signal("a");
  const level = signal(20);
  const fruit = signal<string | null>(null);
  const choice = signal<string | null>(null);
  const bold = signal(false);
  const color = signal("#ff0000ff");
  const format = signal<ColorFormat>("hex");
  return (
    <View>
      <Text onPress={() => mode.set("invalid")}>Invalid</Text>
      <Text onPress={() => mode.set("disabled")}>Disabled</Text>
      <Text onPress={() => mode.set("plain")}>Plain</Text>
      <Text>{`danger=${colors.destructive}`}</Text>
      <Field invalid={mode() === "invalid"} disabled={mode() === "disabled"}>
        <FieldLabel>Name</FieldLabel>
        <FieldDescription>As it appears on the card.</FieldDescription>
        <Input testID="input" defaultValue="Ada" class="aria-invalid:opacity-50" />
        <NumberInput
          testID="number"
          accessibilityLabel="Quantity"
          value={1}
          min={0}
          max={9}
          class="aria-invalid:opacity-25"
        />
        <OtpInput
          testID="otp"
          maxLength={4}
          accessibilityLabel="Code"
          class="aria-invalid:opacity-75"
        />
        {/* The app's own state wins over the field's: this one stays as it says. */}
        <Input
          testID="pinned"
          defaultValue="Fixed"
          accessibilityLabel="Pinned"
          accessibilityState={{ invalid: false }}
          class="aria-invalid:opacity-50"
        />
        <InputGroup>
          <InputGroupInput testID="group-input" class="aria-invalid:opacity-60" />
        </InputGroup>
        <Checkbox
          testID="check"
          checked={checked()}
          onCheckedChange={(e) => checked.set(e === true)}
        >
          <Text>Agree</Text>
        </Checkbox>
        <Switch testID="switch" checked={wifi()} onCheckedChange={(e) => wifi.set(e)}>
          <Text>Wi-Fi</Text>
        </Switch>
        <RadioGroup>
          <RadioGroupItem
            testID="radio-a"
            checked={option() === "a"}
            onCheckedChange={() => option.set("a")}
          >
            <Text>Option A</Text>
          </RadioGroupItem>
          <RadioGroupItem
            testID="radio-b"
            checked={option() === "b"}
            onCheckedChange={() => option.set("b")}
          >
            <Text>Option B</Text>
          </RadioGroupItem>
        </RadioGroup>
        <Slider
          id="slider"
          testID="slider"
          value={level()}
          min={0}
          max={100}
          onValueChange={(event) => {
            if (typeof event === "number") level.set(event);
          }}
        />
        <Select value={fruit()} onChange={(event) => fruit.set(event.value)}>
          <SelectTrigger
            id="select"
            testID="select"
            accessibilityLabel="Fruit"
            class="aria-invalid:opacity-40"
          >
            <SelectValue placeholder="Fruit…" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="pear">Pear</SelectItem>
          </SelectContent>
        </Select>
        <Combobox id="combo" value={choice()} onChange={(event) => choice.set(event.value)}>
          <ComboboxContent testID="combo">
            <ComboboxTrigger testID="combo-toggle" />
            <ComboboxItem value="apple">Apple</ComboboxItem>
            <ComboboxItem value="pear">Pear</ComboboxItem>
          </ComboboxContent>
        </Combobox>
        <ToggleGroup testID="toggles">
          <Toggle testID="toggle-bold" pressed={bold()} onPressedChange={(e) => bold.set(e)}>
            <Text>B</Text>
          </Toggle>
        </ToggleGroup>
        <ColorPopover
          name="Color"
          value={color()}
          format={format()}
          onChange={({ value }) => color.set(value)}
          onFormatChange={({ format: next }) => format.set(next)}
        />
        <If when={mode() === "invalid"}>
          <FieldError errors={[{ message: "Enter a valid name." }]} />
        </If>
      </Field>
      <Text>{`checked=${checked()}`}</Text>
      <Text>{`wifi=${wifi()}`}</Text>
      <Text>{`option=${option()}`}</Text>
      <Text>{`level=${level()}`}</Text>
      <Text>{`fruit=${fruit() ?? "—"}`}</Text>
      <Text>{`choice=${choice() ?? "—"}`}</Text>
      <Text>{`bold=${bold()}`}</Text>
      <Text>{`color=${color()}`}</Text>
      <Label htmlFor="combo" testID="combo-label">
        Combo label
      </Label>
    </View>
  );
}

mount(App);
