// Gallery fixture for state priority: disabled outranks invalid, selected and pressed, and an
// app's `disabled:opacity-…` class still overrides the look's disabled fade.
import { colors, feedback } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import {
  Button,
  Checkbox,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Field,
  FieldLabel,
  Input,
  ItemContent,
  ItemTitle,
  Listbox,
  ListboxItem,
  ListboxItemIndicator,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  Switch,
  Toggle,
} from "../../../packages/ui";

function App() {
  const presses = signal(0);
  const counted = () => presses.set(presses() + 1);
  return (
    <View style={{ padding: 24, gap: 12, flexDirection: "column", alignItems: "flex-start" }}>
      <Text>{`danger=${colors.destructive}`}</Text>
      <Text>{`foreground=${colors.foreground}`}</Text>
      <Text>{`muted=${colors.muted}`}</Text>
      <Text>{`secondary=${colors.secondary}`}</Text>
      <Text>{`accent=${colors.accent}`}</Text>
      <Text>{`disabledInk=${feedback.disabled.ink}`}</Text>
      <Text>{`presses=${presses()}`}</Text>

      <Field invalid>
        <FieldLabel>Invalid label</FieldLabel>
        <Input testID="input-invalid" defaultValue="Ada" accessibilityLabel="Invalid input" />
      </Field>
      <Field invalid disabled>
        <FieldLabel>Invalid disabled label</FieldLabel>
        <Input
          testID="input-invalid-disabled"
          defaultValue="Ada"
          accessibilityLabel="Invalid disabled input"
        />
      </Field>
      <Field disabled>
        <FieldLabel>Disabled label</FieldLabel>
        <Input testID="input-disabled" defaultValue="Ada" accessibilityLabel="Disabled input" />
      </Field>
      <Field invalid disabled>
        <FieldLabel>Overridden disabled label</FieldLabel>
        <Input
          testID="input-invalid-disabled-override"
          defaultValue="Ada"
          accessibilityLabel="Overridden disabled input"
          class="disabled:opacity-20"
        />
      </Field>

      <Button testID="button-enabled" variant="secondary" onPress={counted}>
        Enabled button
      </Button>
      <Button testID="button-disabled" variant="secondary" disabled onPress={counted}>
        Disabled button
      </Button>
      <Button
        testID="button-disabled-override"
        variant="secondary"
        disabled
        class="disabled:opacity-20"
        onPress={counted}
      >
        Overridden button
      </Button>

      <Toggle testID="toggle-on" defaultPressed>
        Toggle on
      </Toggle>
      <Toggle testID="toggle-off">Toggle off</Toggle>
      <Toggle testID="toggle-disabled" defaultPressed disabled>
        Held toggle on
      </Toggle>
      <Toggle testID="toggle-disabled-off" disabled>
        Held toggle off
      </Toggle>
      <Toggle testID="toggle-disabled-override" defaultPressed disabled class="disabled:opacity-20">
        Held toggle override
      </Toggle>

      <Switch testID="switch-off" accessibilityLabel="Switch off" />
      <Switch testID="switch-on" defaultChecked accessibilityLabel="Switch on" />
      <Switch
        testID="switch-invalid-disabled"
        invalid
        disabled
        defaultChecked
        accessibilityLabel="Switch invalid disabled"
      />
      <Switch
        testID="switch-disabled-override"
        disabled
        defaultChecked
        class="disabled:opacity-20"
        accessibilityLabel="Switch disabled override"
      />
      <Field invalid>
        <Checkbox variant="tile" testID="tile-invalid" accessibilityLabel="Tile invalid">
          <Text>Invalid tile</Text>
        </Checkbox>
      </Field>

      <Select disabled>
        <SelectTrigger testID="select-disabled" accessibilityLabel="Select disabled" />
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>
      <Select disabled>
        <SelectTrigger
          testID="select-disabled-override"
          class="disabled:opacity-20"
          accessibilityLabel="Select disabled override"
        />
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>

      <Collapsible>
        <CollapsibleTrigger testID="row-enabled">Enabled row</CollapsibleTrigger>
        <CollapsibleContent>
          <Text>Enabled row body</Text>
        </CollapsibleContent>
      </Collapsible>
      <Collapsible>
        <CollapsibleTrigger testID="row-disabled" disabled>
          Disabled row
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Text>Disabled row body</Text>
        </CollapsibleContent>
      </Collapsible>

      <Listbox testID="list-on" accessibilityLabel="List on" defaultValue="a">
        <ListboxItem testID="list-item-on" value="a">
          <ItemContent>
            <ItemTitle>On A</ItemTitle>
          </ItemContent>
          <ListboxItemIndicator testID="list-check-on" />
        </ListboxItem>
        <ListboxItem testID="list-item-off" value="b">
          <ItemContent>
            <ItemTitle>On B</ItemTitle>
          </ItemContent>
          <ListboxItemIndicator testID="list-check-off" />
        </ListboxItem>
      </Listbox>
      <Listbox testID="list-disabled" accessibilityLabel="List disabled" defaultValue="a" disabled>
        <ListboxItem testID="list-item-disabled" value="a">
          <ItemContent>
            <ItemTitle>List disabled A</ItemTitle>
          </ItemContent>
          <ListboxItemIndicator testID="list-check-disabled" />
        </ListboxItem>
        <ListboxItem testID="list-item-disabled-off" value="b">
          <ItemContent>
            <ItemTitle>List disabled B</ItemTitle>
          </ItemContent>
          <ListboxItemIndicator testID="list-check-disabled-off" />
        </ListboxItem>
      </Listbox>
      <Listbox
        testID="list-disabled-override"
        accessibilityLabel="List disabled override"
        defaultValue="a"
        disabled
      >
        <ListboxItem testID="list-item-disabled-override" value="a" class="disabled:opacity-20">
          <ItemContent>
            <ItemTitle>Override A</ItemTitle>
          </ItemContent>
        </ListboxItem>
      </Listbox>

      <SegmentedControl testID="seg-on" accessibilityLabel="Segment on" defaultValue="a">
        <SegmentedControlItem testID="seg-a" value="a">
          Segment One
        </SegmentedControlItem>
        <SegmentedControlItem testID="seg-b" value="b">
          Segment Two
        </SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl
        testID="seg-disabled"
        accessibilityLabel="Segment disabled"
        defaultValue="a"
        disabled
      >
        <SegmentedControlItem testID="seg-disabled-a" value="a">
          Dim One
        </SegmentedControlItem>
        <SegmentedControlItem testID="seg-disabled-b" value="b">
          Dim Two
        </SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl
        testID="seg-override"
        accessibilityLabel="Segment override"
        defaultValue="a"
        disabled
      >
        <SegmentedControlItem testID="seg-override-a" value="a" class="disabled:opacity-20">
          Override One
        </SegmentedControlItem>
      </SegmentedControl>
    </View>
  );
}

mount(App);
