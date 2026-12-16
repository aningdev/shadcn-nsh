// The state matrix board plus a small probe bench for things the harness cannot read off a
// control (aria-invalid, focus-visible, pending width), mounted together.
import { activeSpec, currentTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import {
  Button,
  Checkbox,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  Field,
  FieldLabel,
  Input,
  NumberInput,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Toggle,
} from "../../../packages/ui";
import { StateBoard } from "../states";

function App() {
  return (
    <View style={{ padding: 16, gap: 12, flexDirection: "column" }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        {/* First focusable: Tab lands here and the probe class shows focus-visible. */}
        <Toggle testID="focus-selected-probe" defaultPressed class="focus-visible:opacity-20">
          Focus probe
        </Toggle>
        <Button testID="pointer-focus-probe" class="focus-visible:opacity-20">
          Pointer probe
        </Button>
        <Button testID="loading-rest">Save changes</Button>
        <Button testID="loading-pending" pending>
          Save changes
        </Button>
      </View>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Field style={{ width: 180 }}>
          <FieldLabel>Probe rest</FieldLabel>
          <Input
            testID="invalid-rest-probe"
            accessibilityLabel="Probe rest"
            defaultValue="Ada"
            class="aria-invalid:opacity-50"
          />
        </Field>
        <Field invalid style={{ width: 180 }}>
          <FieldLabel>Probe error</FieldLabel>
          <Input
            testID="invalid-error-probe"
            accessibilityLabel="Probe error"
            defaultValue="Ada"
            class="aria-invalid:opacity-50"
          />
        </Field>
        <Field invalid disabled style={{ width: 180 }}>
          <FieldLabel>Probe disabled</FieldLabel>
          <Input
            testID="invalid-disabled-probe"
            accessibilityLabel="Probe disabled"
            defaultValue="Ada"
            class="aria-invalid:opacity-50"
          />
        </Field>
        <Field invalid style={{ width: 180 }}>
          <FieldLabel>Probe number</FieldLabel>
          <NumberInput
            testID="number-error-probe"
            accessibilityLabel="Probe number"
            defaultValue={1}
            class="aria-invalid:opacity-50"
          />
        </Field>
        <Field invalid style={{ width: 180 }}>
          <FieldLabel>Probe select</FieldLabel>
          <Select defaultValue="a">
            <SelectTrigger
              testID="select-error-probe"
              accessibilityLabel="Probe select"
              class="aria-invalid:opacity-50"
              style={{ width: 160 }}
            >
              <SelectValue placeholder="Choose" />
            </SelectTrigger>
            <SelectContent listAccessibilityLabel="Probe select options">
              <SelectItem value="a">Alpha</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field invalid style={{ width: 180 }}>
          <FieldLabel>Probe combobox</FieldLabel>
          <Combobox defaultValue="a" placeholder="Choose">
            <ComboboxTrigger accessibilityLabel="Probe combobox" />
            <ComboboxContent
              testID="combobox-error-probe"
              accessibilityLabel="Probe combobox options"
              class="aria-invalid:opacity-50"
              style={{ width: 160 }}
            >
              <ComboboxItem value="a">Alpha</ComboboxItem>
            </ComboboxContent>
          </Combobox>
        </Field>
        <Field invalid style={{ width: 180 }}>
          <FieldLabel>Probe checkbox</FieldLabel>
          <Checkbox testID="checkbox-error-probe" class="aria-invalid:opacity-50">
            Check
          </Checkbox>
        </Field>
        <Field invalid style={{ width: 180 }}>
          <FieldLabel>Probe radio</FieldLabel>
          <RadioGroup value="a">
            <RadioGroupItem testID="radio-error-probe" value="a" class="aria-invalid:opacity-50">
              Radio
            </RadioGroupItem>
          </RadioGroup>
        </Field>
        <Field invalid style={{ width: 180 }}>
          <FieldLabel>Probe switch</FieldLabel>
          <Switch testID="switch-error-probe" class="aria-invalid:opacity-50">
            Switch
          </Switch>
        </Field>
      </View>

      <Text>State board</Text>
      <StateBoard />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button onPress={() => selectTheme(null)}>Theme build-time</Button>
        <Button onPress={() => selectTheme(apple)}>Theme apple</Button>
      </View>
      <Text testID="theme">{`theme:${currentTheme() ?? "build-time"}`}</Text>
      <Text testID="feedback">{`feedback:${activeSpec().feedback.disabled.contentOpacity}`}</Text>
    </View>
  );
}

mount(App);
