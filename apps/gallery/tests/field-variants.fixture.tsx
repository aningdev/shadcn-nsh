// Every field component in its default, soft and ghost variants, plus the invalid forms the
// component accepts, with every theme a press away and the resolved danger colour as a probe.
import { colors, currentTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import heroui from "../../../packages/theme/themes/heroui/index";
import material from "../../../packages/theme/themes/material/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import winui from "../../../packages/theme/themes/winui/index";
import {
  Button,
  ColorPopover,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  Field,
  NumberInput,
  OtpInput,
  PasswordInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  TimeField,
} from "../../../packages/ui";

type Theme = Parameters<typeof selectTheme>[0];

function ThemeButton(props: { name: string; theme: Theme }) {
  return (
    <Button variant="outline" size="sm" onPress={() => selectTheme(props.theme)}>
      {`Theme ${props.name}`}
    </Button>
  );
}

function App() {
  return (
    <View style={{ padding: 16, gap: 10, width: 900 }}>
      <View style={{ flexDirection: "row", gap: 4 }}>
        <ThemeButton name="build-time" theme={null} />
        <ThemeButton name="gallery" theme={nshGallery} />
        <ThemeButton name="shadcn" theme={shadcn} />
        <ThemeButton name="heroui" theme={heroui} />
        <ThemeButton name="apple" theme={apple} />
        <ThemeButton name="material" theme={material} />
        <ThemeButton name="winui" theme={winui} />
      </View>
      <Text testID="theme">{() => `theme:${currentTheme() ?? "build-time"}`}</Text>
      <View
        testID="danger-probe"
        style={{ width: 12, height: 12, backgroundColor: colors.destructive }}
      />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "flex-start" }}>
        {/* Select */}
        <Select value="apple">
          <SelectTrigger
            testID="select-default"
            variant="default"
            accessibilityLabel="Fruit"
            style={{ width: 180 }}
          />
          <SelectContent listAccessibilityLabel="Fruit">
            <SelectItem value="apple">Apple</SelectItem>
          </SelectContent>
        </Select>
        <Select value="apple">
          <SelectTrigger
            testID="select-soft"
            variant="soft"
            accessibilityLabel="Fruit"
            style={{ width: 180 }}
          />
          <SelectContent listAccessibilityLabel="Fruit">
            <SelectItem value="apple">Apple</SelectItem>
          </SelectContent>
        </Select>
        <Select value="apple">
          <SelectTrigger
            testID="select-ghost"
            variant="ghost"
            accessibilityLabel="Fruit"
            style={{ width: 180 }}
          />
          <SelectContent listAccessibilityLabel="Fruit">
            <SelectItem value="apple">Apple</SelectItem>
          </SelectContent>
        </Select>
        <Select value="apple">
          <SelectTrigger
            testID="select-default-invalid"
            variant="default"
            invalid
            accessibilityLabel="Fruit"
            style={{ width: 180 }}
          />
          <SelectContent listAccessibilityLabel="Fruit">
            <SelectItem value="apple">Apple</SelectItem>
          </SelectContent>
        </Select>
        <Select value="apple">
          <SelectTrigger
            testID="select-soft-invalid"
            variant="soft"
            invalid
            accessibilityLabel="Fruit"
            style={{ width: 180 }}
          />
          <SelectContent listAccessibilityLabel="Fruit">
            <SelectItem value="apple">Apple</SelectItem>
          </SelectContent>
        </Select>
        <Select value="apple">
          <SelectTrigger
            testID="select-ghost-invalid"
            variant="ghost"
            invalid
            accessibilityLabel="Fruit"
            style={{ width: 180 }}
          />
          <SelectContent listAccessibilityLabel="Fruit">
            <SelectItem value="apple">Apple</SelectItem>
          </SelectContent>
        </Select>
        {/* NumberInput */}
        <NumberInput
          testID="number-default"
          variant="default"
          defaultValue={2}
          accessibilityLabel="Count"
          style={{ width: 180 }}
        />
        <NumberInput
          testID="number-soft"
          variant="soft"
          defaultValue={2}
          accessibilityLabel="Count"
          style={{ width: 180 }}
        />
        <NumberInput
          testID="number-ghost"
          variant="ghost"
          defaultValue={2}
          accessibilityLabel="Count"
          style={{ width: 180 }}
        />
        <NumberInput
          testID="number-default-invalid"
          variant="default"
          invalid
          defaultValue={2}
          accessibilityLabel="Count"
          style={{ width: 180 }}
        />
        <NumberInput
          testID="number-soft-invalid"
          variant="soft"
          invalid
          defaultValue={2}
          accessibilityLabel="Count"
          style={{ width: 180 }}
        />
        <NumberInput
          testID="number-ghost-invalid"
          variant="ghost"
          invalid
          defaultValue={2}
          accessibilityLabel="Count"
          style={{ width: 180 }}
        />
        {/* OtpInput */}
        <OtpInput
          testID="otp-default"
          variant="default"
          maxLength={4}
          defaultValue="1234"
          accessibilityLabel="Code"
        />
        <OtpInput
          testID="otp-soft"
          variant="soft"
          maxLength={4}
          defaultValue="1234"
          accessibilityLabel="Code"
        />
        <OtpInput
          testID="otp-ghost"
          variant="ghost"
          maxLength={4}
          defaultValue="1234"
          accessibilityLabel="Code"
        />
        <OtpInput
          testID="otp-default-invalid"
          variant="default"
          invalid
          maxLength={4}
          defaultValue="1234"
          accessibilityLabel="Code"
        />
        <OtpInput
          testID="otp-soft-invalid"
          variant="soft"
          invalid
          maxLength={4}
          defaultValue="1234"
          accessibilityLabel="Code"
        />
        <OtpInput
          testID="otp-ghost-invalid"
          variant="ghost"
          invalid
          maxLength={4}
          defaultValue="1234"
          accessibilityLabel="Code"
        />
        {/* TimeField */}
        <TimeField
          testID="time-default"
          variant="default"
          defaultValue="09:30"
          accessibilityLabel="Start time"
          style={{ width: 180 }}
        />
        <TimeField
          testID="time-soft"
          variant="soft"
          defaultValue="09:30"
          accessibilityLabel="Start time"
          style={{ width: 180 }}
        />
        <TimeField
          testID="time-ghost"
          variant="ghost"
          defaultValue="09:30"
          accessibilityLabel="Start time"
          style={{ width: 180 }}
        />
        <TimeField
          testID="time-default-invalid"
          variant="default"
          invalid
          defaultValue="09:30"
          accessibilityLabel="Start time"
          style={{ width: 180 }}
        />
        <TimeField
          testID="time-soft-invalid"
          variant="soft"
          invalid
          defaultValue="09:30"
          accessibilityLabel="Start time"
          style={{ width: 180 }}
        />
        <TimeField
          testID="time-ghost-invalid"
          variant="ghost"
          invalid
          defaultValue="09:30"
          accessibilityLabel="Start time"
          style={{ width: 180 }}
        />
        {/* PasswordInput */}
        <PasswordInput
          testID="password-default"
          variant="default"
          defaultValue="secret"
          accessibilityLabel="Password"
          style={{ width: 180 }}
        />
        <PasswordInput
          testID="password-soft"
          variant="soft"
          defaultValue="secret"
          accessibilityLabel="Password"
          style={{ width: 180 }}
        />
        <PasswordInput
          testID="password-ghost"
          variant="ghost"
          defaultValue="secret"
          accessibilityLabel="Password"
          style={{ width: 180 }}
        />
        <PasswordInput
          testID="password-default-invalid"
          variant="default"
          invalid
          defaultValue="secret"
          accessibilityLabel="Password"
          style={{ width: 180 }}
        />
        <PasswordInput
          testID="password-soft-invalid"
          variant="soft"
          invalid
          defaultValue="secret"
          accessibilityLabel="Password"
          style={{ width: 180 }}
        />
        <PasswordInput
          testID="password-ghost-invalid"
          variant="ghost"
          invalid
          defaultValue="secret"
          accessibilityLabel="Password"
          style={{ width: 180 }}
        />
        {/* DatePicker */}
        <DatePicker defaultValue="2026-01-15">
          <DatePickerTrigger
            testID="date-default"
            variant="default"
            accessibilityLabel="Due date"
            style={{ width: 180 }}
          />
          <DatePickerContent />
        </DatePicker>
        <DatePicker defaultValue="2026-01-15">
          <DatePickerTrigger
            testID="date-soft"
            variant="soft"
            accessibilityLabel="Due date"
            style={{ width: 180 }}
          />
          <DatePickerContent />
        </DatePicker>
        <DatePicker defaultValue="2026-01-15">
          <DatePickerTrigger
            testID="date-ghost"
            variant="ghost"
            accessibilityLabel="Due date"
            style={{ width: 180 }}
          />
          <DatePickerContent />
        </DatePicker>
        <DatePicker defaultValue="2026-01-15">
          <DatePickerTrigger
            testID="date-default-invalid"
            variant="default"
            invalid
            accessibilityLabel="Due date"
            style={{ width: 180 }}
          />
          <DatePickerContent />
        </DatePicker>
        <DatePicker defaultValue="2026-01-15">
          <DatePickerTrigger
            testID="date-soft-invalid"
            variant="soft"
            invalid
            accessibilityLabel="Due date"
            style={{ width: 180 }}
          />
          <DatePickerContent />
        </DatePicker>
        <DatePicker defaultValue="2026-01-15">
          <DatePickerTrigger
            testID="date-ghost-invalid"
            variant="ghost"
            invalid
            accessibilityLabel="Due date"
            style={{ width: 180 }}
          />
          <DatePickerContent />
        </DatePicker>
        {/* ColorPopover */}
        <ColorPopover
          name="Accent"
          testID="color-default"
          variant="default"
          style={{ width: 180 }}
        />
        <ColorPopover name="Accent" testID="color-soft" variant="soft" style={{ width: 180 }} />
        <ColorPopover name="Accent" testID="color-ghost" variant="ghost" style={{ width: 180 }} />
        <Field invalid>
          <ColorPopover
            name="Accent"
            testID="color-default-invalid"
            variant="default"
            style={{ width: 180 }}
          />
        </Field>
        <Field invalid>
          <ColorPopover
            name="Accent"
            testID="color-soft-invalid"
            variant="soft"
            style={{ width: 180 }}
          />
        </Field>
        <Field invalid>
          <ColorPopover
            name="Accent"
            testID="color-ghost-invalid"
            variant="ghost"
            style={{ width: 180 }}
          />
        </Field>
        {/* Combobox */}
        <Combobox variant="default">
          <ComboboxContent testID="combobox-default" accessibilityLabel="Assignee">
            <ComboboxItem value="ada">Ada</ComboboxItem>
          </ComboboxContent>
        </Combobox>
        <Combobox variant="soft">
          <ComboboxContent testID="combobox-soft" accessibilityLabel="Assignee">
            <ComboboxItem value="ada">Ada</ComboboxItem>
          </ComboboxContent>
        </Combobox>
        <Combobox variant="ghost">
          <ComboboxContent testID="combobox-ghost" accessibilityLabel="Assignee">
            <ComboboxItem value="ada">Ada</ComboboxItem>
          </ComboboxContent>
        </Combobox>
        <Field invalid>
          <Combobox variant="default">
            <ComboboxContent testID="combobox-default-invalid" accessibilityLabel="Assignee">
              <ComboboxItem value="ada">Ada</ComboboxItem>
            </ComboboxContent>
          </Combobox>
        </Field>
        <Field invalid>
          <Combobox variant="soft">
            <ComboboxContent testID="combobox-soft-invalid" accessibilityLabel="Assignee">
              <ComboboxItem value="ada">Ada</ComboboxItem>
            </ComboboxContent>
          </Combobox>
        </Field>
        <Field invalid>
          <Combobox variant="ghost">
            <ComboboxContent testID="combobox-ghost-invalid" accessibilityLabel="Assignee">
              <ComboboxItem value="ada">Ada</ComboboxItem>
            </ComboboxContent>
          </Combobox>
        </Field>
      </View>
    </View>
  );
}

mount(App);
