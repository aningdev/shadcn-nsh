import { mount, View } from "nsh";

import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  Input,
  NumberInput,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Tabs,
  TabsList,
  TabsTrigger,
  Toggle,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 16, gap: 8, width: 360 }}>
      <Input testID="input-sm" size="sm" placeholder="Small" />
      <Input testID="input-md" placeholder="md" />
      <Input testID="input-lg" size="lg" placeholder="Large" />

      <Select placeholder="Small">
        <SelectTrigger testID="select-sm" size="sm" />
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>
      <Select placeholder="md">
        <SelectTrigger testID="select-md" />
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>
      <Select placeholder="Large">
        <SelectTrigger testID="select-lg" size="lg" />
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>

      <Tabs value="a">
        <TabsList testID="tabs-sm" size="sm">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs value="a">
        <TabsList testID="tabs-md">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs value="a">
        <TabsList testID="tabs-lg" size="lg">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
      </Tabs>

      <Button testID="button-sm" size="sm">
        A
      </Button>
      <Button testID="button-md">A</Button>
      <Button testID="button-lg" size="lg">
        A
      </Button>

      <NumberInput
        testID="number-sm"
        size="sm"
        defaultValue={1}
        accessibilityLabel="Small number"
      />
      <NumberInput testID="number-md" defaultValue={1} accessibilityLabel="md number" />
      <NumberInput
        testID="number-lg"
        size="lg"
        defaultValue={1}
        accessibilityLabel="Large number"
      />

      <Toggle testID="toggle-sm" size="sm">
        A
      </Toggle>
      <Toggle testID="toggle-md">A</Toggle>
      <Toggle testID="toggle-lg" size="lg">
        A
      </Toggle>

      <SegmentedControl testID="segmented-sm" size="sm" defaultValue="a">
        <SegmentedControlItem value="a">A</SegmentedControlItem>
        <SegmentedControlItem value="b">B</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl testID="segmented-md" defaultValue="a">
        <SegmentedControlItem value="a">A</SegmentedControlItem>
        <SegmentedControlItem value="b">B</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl testID="segmented-lg" size="lg" defaultValue="a">
        <SegmentedControlItem value="a">A</SegmentedControlItem>
        <SegmentedControlItem value="b">B</SegmentedControlItem>
      </SegmentedControl>

      <Combobox size="sm" placeholder="Small">
        <ComboboxTrigger testID="combobox-sm-toggle" />
        <ComboboxContent testID="combobox-sm">
          <ComboboxItem value="a">A</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <Combobox placeholder="md">
        <ComboboxTrigger testID="combobox-md-toggle" />
        <ComboboxContent testID="combobox-md">
          <ComboboxItem value="a">A</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <Combobox size="lg" placeholder="Large">
        <ComboboxTrigger testID="combobox-lg-toggle" />
        <ComboboxContent testID="combobox-lg">
          <ComboboxItem value="a">A</ComboboxItem>
        </ComboboxContent>
      </Combobox>

      <DatePicker placeholder="Small">
        <DatePickerTrigger testID="date-sm" size="sm" accessibilityLabel="Small date" />
        <DatePickerContent />
      </DatePicker>
      <DatePicker placeholder="md">
        <DatePickerTrigger testID="date-md" accessibilityLabel="md date" />
        <DatePickerContent />
      </DatePicker>
      <DatePicker placeholder="Large">
        <DatePickerTrigger testID="date-lg" size="lg" accessibilityLabel="Large date" />
        <DatePickerContent />
      </DatePicker>
    </View>
  );
}

mount(App);
